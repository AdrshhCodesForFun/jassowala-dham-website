/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#0A0602",
        earth: "#1A0F05",
        ember: "#2D1506",
        crimson: "#8B0000",
        vermillion: "#CC2200",
        gold: "#C9933A",
        "gold-light": "#F0C060",
        "gold-glow": "#FFD700",
        ash: "#D4C5A9",
        lotus: "#F5EFE6",
        "text-muted": "#A89070",
      },
      fontFamily: {
        heading: ["'Cinzel Decorative'", "serif"],
        body: ["'Cormorant Garamond'", "serif"],
        accent: ["'IM Fell English SC'", "serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(30px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "spin-slow": {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "fade-up": "fade-up 1.2s ease-out",
        "spin-slow": "spin-slow 60s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};