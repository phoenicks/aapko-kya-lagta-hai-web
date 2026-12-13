/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: "var(--surface-1)",
        page: "var(--page)",
        ink: {
          primary: "var(--text-primary)",
          secondary: "var(--text-secondary)",
          muted: "var(--text-muted)",
        },
        up: "var(--up-color)",
        down: "var(--down-color)",
        chip: "var(--chip-bg)",
        grid: "var(--gridline)",
      },
      fontFamily: {
        sans: ["var(--font-head)", "var(--font-hindi)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "22px",
        sheet: "22px 22px 0 0",
      },
      boxShadow: {
        card: "5px 5px 0 #1b1330",
      },
    },
  },
  plugins: [],
};
