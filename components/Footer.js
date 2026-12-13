import Link from "next/link";
import { TOPICS } from "@/lib/topics";

const LINKS = [
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
  { href: "/digest", label: "Monthly roundups" },
  { href: "/privacy", label: "Privacy & cookies" },
  { href: "/terms", label: "Terms" },
];

export default function Footer() {
  return (
    <footer className="site-foot">
      <Link className="btn submit" href="/submit">
        ✍️ Submit your own question
      </Link>
      <nav className="fnav" aria-label="Topics">
        {TOPICS.map((t) => (
          <Link key={t.id} href={`/${t.id}`}>
            {t.short}
          </Link>
        ))}
      </nav>
      <nav className="fnav" aria-label="Site">
        {LINKS.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
      </nav>
      <small>© 2026 Aapko Kya Lagta Hai · आपको क्या लगता है? · Photos from Unsplash &amp; Pexels, credited on each debate.</small>
    </footer>
  );
}
