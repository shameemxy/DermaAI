import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./lib/verdict.ts"],
  theme: {
    extend: {
      colors: {
        cream: "#FAF6EF", // highlights, focused inputs, text on dark
        sand: "#F2E9DC", // primary cards and panels
        beige: "#E9DFD1", // page canvas
        clay: "#E5D7C5", // secondary panels, quotes, inputs at rest
        taupe: "#D6C4AE", // hairlines, tracks
        mocha: "#B99B7D", // muted accents, text on espresso
        chocolate: "#6F4E37", // secondary text, hover fills
        espresso: "#33261D", // text, primary buttons
        // For ingredient verdicts only, never decoration.
        sage: { DEFAULT: "#55614A", tint: "#DFE1CF" },
        terracotta: { DEFAULT: "#9A4B36", tint: "#F1DCCF" },
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: { panel: "34px", sheet: "32px", card: "24px", tile: "20px", control: "18px" },
      boxShadow: { lift: "0 8px 20px -6px rgb(51 38 29 / 0.18)" },
      transitionTimingFunction: { out: "cubic-bezier(0.2, 0.7, 0.2, 1)" },
    },
  },
  plugins: [],
};

export default config;
