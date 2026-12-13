import pg from "pg";

// Direct PostgreSQL access (replaces Supabase). Server-only: DATABASE_URL
// must never reach the browser bundle, so never import this from a
// "use client" component.
//
// `db` mimics the small slice of the supabase-js query builder this app
// already used (from/select/eq/order/limit/single/insert/update/upsert/
// delete/rpc, plus count/head), so the call sites read the same as before:
//
//   const { data, error } = await db.from("posts").select("id, slug")
//     .eq("status", "active").order("created_at", { ascending: false }).limit(10);
//
// Every value goes in as a bound parameter; table and column names are
// checked against IDENT below, so nothing user-supplied is ever spliced
// into SQL text.

// Return timestamps exactly as Supabase/PostgREST did (ISO 8601 strings,
// microseconds kept) instead of JS Dates. Pagination cursors are built from
// created_at and compared back against the column, so the full precision
// has to survive the round trip.
function isoTimestamp(value) {
  return value.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00");
}
pg.types.setTypeParser(1184, isoTimestamp); // timestamptz
pg.types.setTypeParser(1114, (v) => v.replace(" ", "T")); // timestamp
pg.types.setTypeParser(20, (v) => Number(v)); // int8 (count(*))

// One pool per server process. Next.js dev reloads modules on every edit,
// so the pool is parked on globalThis to avoid leaking connections.
function getPool() {
  if (!globalThis.__aklhPgPool) {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is not set. Add it to the server environment.");
    }
    globalThis.__aklhPgPool = new pg.Pool({
      connectionString: process.env.DATABASE_URL,
      max: 10,
      idleTimeoutMillis: 30_000,
      options: "-c timezone=UTC",
    });
  }
  return globalThis.__aklhPgPool;
}

export async function query(text, params = []) {
  return getPool().query(text, params);
}

const IDENT = /^[a-z_][a-z0-9_]*$/;

function ident(name) {
  if (!IDENT.test(name)) throw new Error(`Invalid identifier: ${name}`);
  return `"${name}"`;
}

function columnList(cols) {
  const trimmed = (cols || "*").trim();
  if (trimmed === "*") return "*";
  return trimmed
    .split(",")
    .map((c) => ident(c.trim()))
    .join(", ");
}

const OPS = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=" };

class QueryBuilder {
  constructor(table) {
    this.table = ident(table);
    this.op = "select";
    this.columns = "*";
    this.returning = null;
    this.where = []; // SQL fragments, already parameterised
    this.params = [];
    this.orders = [];
    this.limitN = null;
    this.countOnly = false;
    this.wantCount = false;
    this.singleMode = null; // "single" | "maybe"
    this.payload = null;
    this.conflictCol = null;
  }

  param(value) {
    this.params.push(value);
    return `$${this.params.length}`;
  }

  select(cols = "*", opts = {}) {
    if (this.op === "select") {
      this.columns = columnList(cols);
      if (opts.count) this.wantCount = true;
      if (opts.head) this.countOnly = true;
    } else {
      this.returning = columnList(cols);
    }
    return this;
  }

  insert(values) {
    this.op = "insert";
    this.payload = values;
    return this;
  }

  upsert(values, { onConflict } = {}) {
    this.op = "upsert";
    this.payload = values;
    this.conflictCol = ident(onConflict || "id");
    return this;
  }

  update(values) {
    this.op = "update";
    this.payload = values;
    return this;
  }

  delete() {
    this.op = "delete";
    return this;
  }

  cmp(column, op, value) {
    this.where.push(`${ident(column)} ${OPS[op]} ${this.param(value)}`);
    return this;
  }
  eq(c, v) { return this.cmp(c, "eq", v); }
  neq(c, v) { return this.cmp(c, "neq", v); }
  gt(c, v) { return this.cmp(c, "gt", v); }
  gte(c, v) { return this.cmp(c, "gte", v); }
  lt(c, v) { return this.cmp(c, "lt", v); }
  lte(c, v) { return this.cmp(c, "lte", v); }

  // PostgREST-style or(): "a.lt.1,and(a.eq.1,b.lt.2)". Only the operators
  // above are supported, which is all this app ever used.
  or(expr) {
    this.where.push(`(${this.parseLogic(expr, " OR ")})`);
    return this;
  }

  parseLogic(expr, joiner) {
    const parts = [];
    let depth = 0;
    let start = 0;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (ch === "(") depth++;
      else if (ch === ")") depth--;
      else if (ch === "," && depth === 0) {
        parts.push(expr.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(expr.slice(start));

    return parts
      .map((part) => {
        const p = part.trim();
        const nested = p.match(/^(and|or)\((.*)\)$/);
        if (nested) {
          return `(${this.parseLogic(nested[2], nested[1] === "and" ? " AND " : " OR ")})`;
        }
        const first = p.indexOf(".");
        const second = p.indexOf(".", first + 1);
        if (first === -1 || second === -1) throw new Error(`Bad filter: ${p}`);
        const col = p.slice(0, first);
        const op = p.slice(first + 1, second);
        const value = p.slice(second + 1);
        if (!OPS[op]) throw new Error(`Unsupported filter operator: ${op}`);
        return `${ident(col)} ${OPS[op]} ${this.param(value)}`;
      })
      .join(joiner);
  }

  order(column, { ascending = true } = {}) {
    this.orders.push(`${ident(column)} ${ascending ? "ASC" : "DESC"}`);
    return this;
  }

  limit(n) {
    this.limitN = Number(n);
    return this;
  }

  single() {
    this.singleMode = "single";
    return this;
  }

  maybeSingle() {
    this.singleMode = "maybe";
    return this;
  }

  whereSql() {
    return this.where.length ? ` WHERE ${this.where.join(" AND ")}` : "";
  }

  rowsFromPayload() {
    const rows = Array.isArray(this.payload) ? this.payload : [this.payload];
    const cols = Object.keys(rows[0] || {});
    if (!cols.length) throw new Error("Nothing to write");
    const values = rows
      .map((row) => `(${cols.map((c) => this.param(row[c] === undefined ? null : row[c])).join(", ")})`)
      .join(", ");
    return { cols, values };
  }

  build() {
    const ret = this.returning ? ` RETURNING ${this.returning}` : "";

    if (this.op === "select") {
      const where = this.whereSql();
      if (this.countOnly) return { text: `SELECT count(*) AS count FROM ${this.table}${where}`, kind: "count" };
      let text = `SELECT ${this.columns} FROM ${this.table}${where}`;
      if (this.orders.length) text += ` ORDER BY ${this.orders.join(", ")}`;
      if (this.limitN != null) text += ` LIMIT ${this.param(this.limitN)}`;
      return { text, kind: "rows" };
    }

    if (this.op === "insert" || this.op === "upsert") {
      const { cols, values } = this.rowsFromPayload();
      let text = `INSERT INTO ${this.table} (${cols.map(ident).join(", ")}) VALUES ${values}`;
      if (this.op === "upsert") {
        const sets = cols
          .filter((c) => `"${c}"` !== this.conflictCol)
          .map((c) => `${ident(c)} = EXCLUDED.${ident(c)}`);
        text += sets.length
          ? ` ON CONFLICT (${this.conflictCol}) DO UPDATE SET ${sets.join(", ")}`
          : ` ON CONFLICT (${this.conflictCol}) DO NOTHING`;
      }
      return { text: text + ret, kind: "rows" };
    }

    if (this.op === "update") {
      const cols = Object.keys(this.payload || {});
      if (!cols.length) throw new Error("Nothing to update");
      const sets = cols.map((c) => `${ident(c)} = ${this.param(this.payload[c])}`);
      return { text: `UPDATE ${this.table} SET ${sets.join(", ")}${this.whereSql()}${ret}`, kind: "rows" };
    }

    if (this.op === "delete") {
      if (!this.where.length) throw new Error("Refusing DELETE without a filter");
      return { text: `DELETE FROM ${this.table}${this.whereSql()}${ret}`, kind: "rows" };
    }

    throw new Error(`Unknown operation ${this.op}`);
  }

  async run() {
    try {
      const { text, kind } = this.build();
      const res = await query(text, this.params);

      if (kind === "count") return { data: null, count: res.rows[0].count, error: null };

      const isWrite = this.op !== "select";
      let data = isWrite && !this.returning ? null : res.rows;
      const count = this.wantCount ? res.rowCount : null;

      if (this.singleMode) {
        if (res.rows.length === 1) data = res.rows[0];
        else if (res.rows.length === 0 && this.singleMode === "maybe") data = null;
        else {
          return {
            data: null,
            count,
            error: { message: `Expected a single row, got ${res.rows.length}` },
          };
        }
      }
      return { data, count, error: null };
    } catch (err) {
      console.error("[db]", err.message);
      return { data: null, count: null, error: { message: err.message } };
    }
  }

  then(resolve, reject) {
    return this.run().then(resolve, reject);
  }
}

export const db = {
  from(table) {
    return new QueryBuilder(table);
  },

  // Calls a SQL function with named arguments, like supabase.rpc().
  async rpc(fn, args = {}) {
    try {
      const names = Object.keys(args);
      const params = names.map((n) => args[n]);
      const list = names.map((n, i) => `${ident(n)} => $${i + 1}`).join(", ");
      const res = await query(`SELECT * FROM ${ident(fn)}(${list})`, params);
      return { data: res.rows, error: null };
    } catch (err) {
      console.error("[db]", err.message);
      return { data: null, error: { message: err.message } };
    }
  },

  // Plain SQL for the few queries the builder doesn't cover (joins).
  async sql(text, params = []) {
    try {
      const res = await query(text, params);
      return { data: res.rows, error: null };
    } catch (err) {
      console.error("[db]", err.message);
      return { data: null, error: { message: err.message } };
    }
  },
};
