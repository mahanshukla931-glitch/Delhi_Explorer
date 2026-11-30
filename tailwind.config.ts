import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        instagram: ["'InstagramScript'", "'Grand Hotel'", "cursive", "sans-serif"],
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
      /* ── Custom spacing & sizes missing from Tailwind v3 defaults ── */
      spacing: {
        "4.5": "1.125rem",
      },
      /* ── Custom box shadows (Tailwind v4 names, polyfilled for v3) ── */
      boxShadow: {
        "2xs": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
        xs: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
      },
      /* ── Custom drop-shadows ── */
      dropShadow: {
        "2xs": "0 1px 1px rgb(0 0 0 / 0.08)",
      },
      /* ── Custom blur values ── */
      blur: {
        xs: "2px",
      },
      /* ── Custom scale values ── */
      scale: {
        "98": "0.98",
      },
      /* ── Custom keyframes & animations ── */
      keyframes: {
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        ping: {
          "75%, 100%": { transform: "scale(2)", opacity: "0" },
        },
      },
      animation: {
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [],
};
export default config;
