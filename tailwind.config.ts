import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
	animation: {
        spin: 'spin 6s linear infinite',
        float: 'float 8s ease-in-out infinite',
        floatReverse: 'float 10s ease-in-out infinite reverse',
        pulse: 'pulse 4s ease-in-out infinite',
        shine: 'shine 2s infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0) translateX(0)' },
          '50%': { transform: 'translateY(-20px) translateX(10px)' },
        },
        shine: {
          '0%': { transform: 'translateX(-100%) skewX(-15deg)' },
          '100%': { transform: 'translateX(100%) skewX(-15deg)' },
        },
      },
    extend: {
      keyframes: {
        autoscroll: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
      },
      animation: {
        autoscroll: "autoscroll 30s linear infinite",
      },
    
    
      colors: {
        mainColor: "#2093d1",
        background: "#ffffff",
        foreground: "#232323",
        primary: {
          DEFAULT: "#2093d1",
          foreground: "#ffffff",
        },
        secondary: {
          DEFAULT: "#6B7280",
          foreground: "#2093d1",
        },
        success: "#10B981",
        main: "#131b2b",
        darkblue: "#0a192f",
        graypearl: "#F7F8F9",
        card: {
          DEFAULT: "#ffffff",
          foreground: "#232323",
        },
        popover: {
          DEFAULT: "#ffffff",
          foreground: "#232323",
        },
        muted: {
          DEFAULT: "#e5e7eb",
          foreground: "#6C6D71",
        },
        accent: {
          DEFAULT: "#e5e7eb",
          foreground: "#2093d1",
        },
        destructive: {
          DEFAULT: "#ff0000",
          foreground: "#ffffff",
        },
        border: "#e5e7eb",
        input: "#e5e7eb",
        ring: "#2093d1",
        chart: {
          "1": "#f26142",
          "2": "#2093d1",
          "3": "#6C6D71",
          "4": "#F25828",
          "5": "#D1451F",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  // plugins: [require("tailwindcss-animate")],
};
export default config;
