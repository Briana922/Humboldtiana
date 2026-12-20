import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    container: { center: true, padding: { DEFAULT: "1rem", md: "1.5rem", lg: "2rem" }, screens: { "2xl": "1320px" } },
    extend: {
      colors: {
        ink: { DEFAULT: "#111314", soft: "#2a2d2f", muted: "#5a5f63", faint: "#8b9094" },
        paper: { DEFAULT: "#f8f5ee", warm: "#f1ede2", deep: "#e7e1d1" },
        line: { DEFAULT: "#e3e3de", strong: "#c6c6bf" },
        forest: { 50: "#eef4ef", 100: "#d6e5d9", 200: "#adcbb4", 300: "#7fab8a", 400: "#558a63", 500: "#3a6f48", 600: "#2c5a39", 700: "#22482e", 800: "#1a3824", 900: "#12281a" },
        earth: { 100: "#efe6da", 200: "#dccab2", 300: "#c3a882", 400: "#a6845a", 500: "#87683f", 600: "#6b5131", 700: "#4f3c25" },
        gold: { DEFAULT: "#a8863a", soft: "#c9ad6a", faint: "#efe5c8" },
      },
      fontFamily: {
        serif: ['"Source Serif 4 Variable"', "Georgia", "Cambria", "serif"],
        sans: ['"IBM Plex Sans"', "system-ui", "-apple-system", "Segoe UI", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      maxWidth: { prose: "70ch" },
      boxShadow: { card: "none" },
    },
  },
  plugins: [typography],
};

export default config;
