/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefcf7",
          100: "#d6f7ea",
          500: "#0f9d6c",
          600: "#0b8058",
          700: "#0a6949",
        },
        accent: {
          50: "#fff6eb",
          100: "#ffead1",
          500: "#f58a24",
          600: "#de6f0d",
        },
        expense: "#ef4444",
        income: "#16a34a",
      },
      boxShadow: {
        soft: "0 24px 80px -32px rgba(15, 23, 42, 0.35)",
      },
      fontFamily: {
        sans: ['"Aptos"', '"Segoe UI Variable Display"', '"Trebuchet MS"', "sans-serif"],
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(circle at top left, rgba(15,157,108,0.18), transparent 28%), radial-gradient(circle at top right, rgba(245,138,36,0.16), transparent 30%), linear-gradient(180deg, rgba(255,255,255,0.98) 0%, rgba(242,246,251,0.98) 100%)",
        "mesh-dark":
          "radial-gradient(circle at top left, rgba(20,184,166,0.20), transparent 25%), radial-gradient(circle at top right, rgba(249,115,22,0.18), transparent 30%), linear-gradient(180deg, rgba(10,16,28,0.98) 0%, rgba(15,23,42,0.98) 100%)",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        float: "float 6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
