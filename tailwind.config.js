/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          blue: "#2563eb",
          ink: "#0f172a",
          page: "#f8fafc"
        }
      },
      boxShadow: {
        soft: "0 18px 48px rgba(15, 23, 42, 0.08)"
      },
      borderRadius: {
        card: "8px"
      }
    }
  },
  plugins: []
};
