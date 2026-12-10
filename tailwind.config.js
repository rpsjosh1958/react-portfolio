module.exports = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  theme: {
    screens: {
      mob: "375px",
      st: "760px", // homepage stadium: phone layout below this
      tablet: "768px",
      laptop: "1024px",
      desktop: "1280px",
      laptopl: "1440px",
    },
    extend: {
      fontFamily: {
        hanson: ["var(--font-hanson)", "var(--font-archivo)", "sans-serif"],
        archivo: ["var(--font-archivo)", "system-ui", "sans-serif"],
        jbmono: ["var(--font-jbmono)", "ui-monospace", "monospace"],
        caveat: ["var(--font-caveat)", "cursive"],
      },
      colors: { st: require("./styles/tokens") },
    },
  },
  plugins: [],
};
