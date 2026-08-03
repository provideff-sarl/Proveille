import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Charte Provideff / PRO'VEILLE
        navy: {
          DEFAULT: "#1A1F2E",
          50: "#f4f5f7",
          100: "#e3e5ea",
          600: "#2c3346",
          700: "#232838",
          800: "#1f2433",
          900: "#1A1F2E",
        },
        brand: {
          green: "#8EC73A",
          greenDark: "#6ba428",
          orange: "#E8791E",
          orangeDark: "#c9640f",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
