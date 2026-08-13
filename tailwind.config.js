/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#F2EEE4",
        ink: "#22271F",
        rio: {
          DEFAULT: "#1C4D57",
          deep: "#123640",
          light: "#3E7986",
        },
        argila: {
          DEFAULT: "#B87B3F",
          light: "#D9A468",
          dark: "#8C5A28",
        },
        sertao: "#6B7A5E",
        line: "#D8D1BF",
      },
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["'IBM Plex Sans'", "system-ui", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
