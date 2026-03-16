/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
  ],
  // Disable preflight to avoid breaking existing inline-styled pages
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      colors: {
        editor: {
          bg: "#1a1a2e",
          sidebar: "#16213e",
          panel: "#0f3460",
          accent: "#e94560",
          surface: "#1e1e2e",
          border: "#2a2a3e",
        },
      },
      boxShadow: {
        editor: "0 4px 24px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};
