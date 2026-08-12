import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#e5f4ff",
        surface: "#06111f",
        brand: {
          DEFAULT: "#38bdf8",
          dark: "#0284c7",
        },
        midnight: "#081426",
        panel: "#0b1b32",
        "panel-soft": "#10233d",
        cyan: "#22d3ee",
        violet: "#8b5cf6",
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
} satisfies Config;
