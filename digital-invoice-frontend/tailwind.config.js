/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ledger: {
          bg: "#F5F6FB",       // soft navy-tinted white page background
          surface: "#FFFFFF",  // card surface
          ink: "#12134C",      // brand navy text
          line: "#E1E3F3",     // soft navy-tinted border
          accent: "#12134C",   // brand navy — primary
          accentDark: "#0B0C30",
          accent2: "#E11D48",  // rose — danger/secondary
          accent3: "#059669",  // emerald — success
          accent4: "#D97706",  // amber — warning/pending
          accent5: "#0891B2",  // cyan — info
        },
      },
      backgroundImage: {
        "ledger-hero": "linear-gradient(135deg, #12134C 0%, #0B0C30 50%, #1F2572 100%)",
        "ledger-card": "linear-gradient(135deg, #12134C 0%, #0891B2 100%)",
      },
      fontFamily: {
        serif: ["Georgia", "Cambria", "Times New Roman", "serif"],
        mono: ["Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};