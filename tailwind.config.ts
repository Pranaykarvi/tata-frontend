import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        void: "var(--bg-void)",
        panel: "var(--bg-panel)",
        elevated: "var(--bg-elevated)",
        "border-subtle": "var(--border-subtle)",
        "border-strong": "var(--border-strong)",
        "text-primary": "var(--text-primary)",
        "text-secondary": "var(--text-secondary)",
        "text-muted": "var(--text-muted)",
        "route-a": "var(--route-a)",
        "route-b": "var(--route-b)",
        "route-c": "var(--route-c)",
        healthy: "var(--state-healthy)",
        degraded: "var(--state-degraded)",
        hazard: "var(--state-hazard)",
        confirmed: "var(--state-confirmed)",
        accent: "var(--accent)",
        "accent-bright": "var(--accent-bright)",
        "fleet-anon": "var(--fleet-anon)",
      },
      fontFamily: {
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
