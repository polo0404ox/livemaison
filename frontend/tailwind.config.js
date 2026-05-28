/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        mystic: {
          900: "#0b0613",
          800: "#140a25",
          700: "#20103a",
          500: "#5e2ca5",
          300: "#b388ff",
          200: "#d6b9ff"
        },
        gold: "#f5c542"
      },
      boxShadow: {
        aura: "0 0 40px rgba(179,136,255,.35)",
        glow: "0 0 24px rgba(245,197,66,.45)"
      }
    }
  },
  plugins: []
};
