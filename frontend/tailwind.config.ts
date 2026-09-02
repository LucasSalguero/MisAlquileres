import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#efffff",
          100: "#dfffff",
          500: "#B2FFFF",
          600: "#287878",
          700: "#82dada",
          900: "#1d5c5c",
        },
      },
    },
  },
  plugins: [],
};

export default config;
