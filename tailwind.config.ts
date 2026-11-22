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
        background: "var(--background)",
        foreground: "var(--foreground)",
        brand: {
          blue: "#1c9cf0",
          hover: "#1a8cd8",
          red: "#f4212e",
          dark: "#000000",
          card: "#121417",
          cardHover: "#181a1f",
          border: "#24272c",
          muted: "#71767b",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "'Segoe UI'",
          "Roboto",
          "system-ui",
          "sans-serif",
        ],
      },
      boxShadow: {
        neo: "3px 3px 0px 0px #24272c",
        "neo-blue": "3px 3px 0px 0px #1c9cf0",
        "neo-red": "3px 3px 0px 0px #f4212e",
        glow: "0 0 25px -5px rgba(28, 156, 240, 0.35)",
      },
    },
  },
  plugins: [],
};

export default config;
