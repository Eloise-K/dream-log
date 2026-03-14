import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#F4A261",
        secondary: "#E9C46A",
        accent: "#2A9D8F",
        cream: "#FFF8F0",
        navy: "#264653",
        "card-bg": "#FFFFFF",
      },
      fontFamily: {
        sans: ["var(--font-noto-sans-kr)", "var(--font-quicksand)", "sans-serif"],
        display: ["var(--font-quicksand)", "var(--font-noto-sans-kr)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
