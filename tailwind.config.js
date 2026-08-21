/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx}", "./components/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFFFFF",
        ink: "#1A1A1A",
        rio: {
          DEFAULT: "#FF6A13",
          deep: "#D9560A",
          light: "#FF8A42",
        },
        argila: {
          DEFAULT: "#1A1A1A",
          light: "#3D3D3D",
          dark: "#000000",
        },
        sertao: "#FF6A13",
        line: "#E5E5E5",
      },
      fontFamily: {
        display: ["Archivo", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
        body: ["Inter", "Helvetica Neue", "Helvetica", "Arial", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
