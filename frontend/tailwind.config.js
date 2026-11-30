/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        royal: {
          black: "#101010",
          charcoal: "#1c1c1c",
          red: "#c62828",
          cream: "#f5f2ed"
        }
      },
      boxShadow: {
        soft: "0 18px 50px rgba(0,0,0,0.08)"
      }
    }
  },
  plugins: []
};
