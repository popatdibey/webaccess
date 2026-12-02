/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        webaccess: {
          dark: "#1e1b4b",
          light: "#f3e8ff",
          primary: "#8b5cf6",
          primaryHover: "#7c3aed",
          accent: "#f472b6",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
        "3xl": "2rem",
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(139, 92, 246, 0.25)",
        glow: "0 0 20px rgba(139, 92, 246, 0.35)",
      },
    },
  },
  plugins: [],
};
