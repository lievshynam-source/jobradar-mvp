import type { Config } from "tailwindcss";

export default {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#17211b",
        moss: "#306447",
        cream: "#f6f5ef",
      },
      boxShadow: {
        soft: "0 18px 55px rgba(23, 33, 27, 0.08)",
      },
    },
  },
  plugins: [],
} satisfies Config;
