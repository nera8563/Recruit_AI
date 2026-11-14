/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // theme tokens: values live in src/index.css (light + dark)
        "bg": "rgb(var(--c-bg) / <alpha-value>)",
        "canvas": "rgb(var(--c-canvas) / <alpha-value>)",
        "surface": "rgb(var(--c-surface) / <alpha-value>)",
        "surface-2": "rgb(var(--c-surface-2) / <alpha-value>)",
        "surface-3": "rgb(var(--c-surface-3) / <alpha-value>)",
        "line": "rgb(var(--c-line) / <alpha-value>)",
        "line-2": "rgb(var(--c-line-2) / <alpha-value>)",
        "fg": "rgb(var(--c-fg) / <alpha-value>)",
        "muted": "rgb(var(--c-muted) / <alpha-value>)",
        "accent": "rgb(var(--c-accent) / <alpha-value>)",
        "brand": "rgb(var(--c-brand) / <alpha-value>)",
        "on-brand": "rgb(var(--c-on-brand) / <alpha-value>)",
        "hero-from": "rgb(var(--c-hero-from) / <alpha-value>)",
        "hero-to": "rgb(var(--c-hero-to) / <alpha-value>)",
        "card-from": "rgb(var(--c-card-from) / <alpha-value>)",
        "card-to": "rgb(var(--c-card-to) / <alpha-value>)",
        "rim-from": "rgb(var(--c-rim-from) / <alpha-value>)",
        "rim-to": "rgb(var(--c-rim-to) / <alpha-value>)",
        success: {
          100: "#49de50",
          200: "#42c748",
        },
        destructive: {
          100: "#f75353",
          200: "#c44141",
        },
        primary: {
          100: "#dddfff",
          200: "#cac5fe",
        },
        light: {
          100: "#d6e0ff",
          400: "#6870a6",
          600: "#4f557d",
          800: "#24273a",
        },
        dark: {
          100: "#020408",
          200: "#27282f",
          300: "#242633",
        },
      },
      fontFamily: {
        inter: ["Inter", "sans-serif"],
        "mona-sans": ["Mona Sans", "sans-serif"],
      },
    },
  },
  plugins: [],
};
