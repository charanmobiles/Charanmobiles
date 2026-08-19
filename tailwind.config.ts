import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          white: "#FFFFFF",
          "blue-tint": "#F5F9FF",
          blue: "#1769E0",
          "blue-deep": "#0B3D91",
          lime: "#B8F34A",
          ink: "#102033",
          muted: "#64748B",
          border: "#E5EAF2",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16, 32, 51, 0.04), 0 8px 24px -12px rgba(23, 105, 224, 0.18)",
        glow: "0 0 40px -10px rgba(184, 243, 74, 0.45)",
      },
      keyframes: {
        floatY: {
          "0%, 100%": { transform: "translateY(0px) rotate(-2deg)" },
          "50%": { transform: "translateY(-14px) rotate(1deg)" },
        },
        floatYReverse: {
          "0%, 100%": { transform: "translateY(0px) rotate(2deg)" },
          "50%": { transform: "translateY(-10px) rotate(-1deg)" },
        },
        slowSpin: {
          "0%": { transform: "rotate(-6deg)" },
          "50%": { transform: "rotate(6deg)" },
          "100%": { transform: "rotate(-6deg)" },
        },
        fadeUp: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        glowPulse: {
          "0%, 100%": { opacity: "0.35" },
          "50%": { opacity: "0.7" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-400px 0" },
          "100%": { backgroundPosition: "400px 0" },
        },
      },
      animation: {
        floatY: "floatY 6s ease-in-out infinite",
        floatYReverse: "floatYReverse 7s ease-in-out infinite",
        slowSpin: "slowSpin 10s ease-in-out infinite",
        fadeUp: "fadeUp 0.6s ease-out both",
        glowPulse: "glowPulse 4s ease-in-out infinite",
        shimmer: "shimmer 1.4s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
