/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#f3f6f3",
        ink: "#15433A",
        gold: {
          50: "#fff9e6",
          100: "#ffefb3",
          200: "#ffe47a",
          300: "#ffd94a",
          400: "#FFCD1E",
          500: "#e6b50a",
          600: "#c99a00",
        },
        brand: {
          50: "#f1f7f2",
          100: "#dcece0",
          200: "#b8d6bc",
          300: "#94c098",
          400: "#76A57A",
          500: "#5e8c62",
          600: "#4a734e",
          700: "#15433A",
          800: "#123830",
          900: "#0e2c26",
        },
        plum: {
          50: "#fff9e6",
          100: "#ffefb3",
          200: "#ffe47a",
          300: "#ffd94a",
          400: "#FFCD1E",
          500: "#e6b50a",
          600: "#c99a00",
        },
      },
      fontFamily: {
        display: ["Sora", "ui-sans-serif", "system-ui"],
        sans: ["Inter", "ui-sans-serif", "system-ui"],
      },
      boxShadow: {
        soft: "0 18px 50px -28px rgba(21, 67, 58, 0.28)",
        lift: "0 30px 70px -32px rgba(21, 67, 58, 0.42)",
        ring: "0 0 0 1px rgba(255,255,255,0.6) inset",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { transform: "scale(0.85)", opacity: "0.7" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(10px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "pop-in": {
          "0%": { opacity: "0", transform: "scale(0.96)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.6s ease-out infinite",
        float: "float 5s ease-in-out infinite",
        "fade-up": "fade-up 0.45s ease-out both",
        "pop-in": "pop-in 0.25s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};
