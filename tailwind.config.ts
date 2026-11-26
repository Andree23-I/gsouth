import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "var(--bg-canvas)",
        foreground: "var(--fg-primary)",
        brand: {
          blue: "var(--accent)",
          hover: "var(--accent-hover)",
          red: "var(--state-danger)",
          dark: "var(--bg-inset)",
          card: "var(--bg-surface)",
          cardHover: "var(--bg-raised)",
          border: "var(--border-subtle)",
          muted: "var(--fg-muted)",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        neo: "none",
        "neo-blue": "none",
        "neo-red": "none",
        elevated: "0 12px 30px rgba(0, 0, 0, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
