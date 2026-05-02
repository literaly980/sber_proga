export type ThemeMode = "light" | "dark";

export type ThemeTokens = {
  background: string;
  foreground: string;
  accent: string;
  accent2: string;
  card: string;
  cardBorder: string;
};

export type AppTheme = {
  key: string;
  name: string;
  mode: ThemeMode;
  tokens: ThemeTokens;
};

export const THEME_STORAGE_KEY = "sber_theme_key_v1";

export const THEMES: AppTheme[] = [
  {
    key: "classic-light",
    name: "Classic Light",
    mode: "light",
    tokens: {
      background: "#ffffff",
      foreground: "#111827",
      accent: "#21A038",
      accent2: "#00A9E0",
      card: "rgba(255,255,255,0.78)",
      cardBorder: "rgba(17,24,39,0.10)",
    },
  },
  {
    key: "classic-dark",
    name: "Classic Dark",
    mode: "dark",
    tokens: {
      background: "#05070f",
      foreground: "#e5e7eb",
      accent: "#21A038",
      accent2: "#38bdf8",
      card: "rgba(10,10,10,0.52)",
      cardBorder: "rgba(148,163,184,0.18)",
    },
  },
  {
    key: "ocean-blue",
    name: "Ocean Blue",
    mode: "dark",
    tokens: {
      background: "#050b1b",
      foreground: "#eaf0ff",
      accent: "#2563eb",
      accent2: "#38bdf8",
      card: "rgba(8,16,36,0.58)",
      cardBorder: "rgba(59,130,246,0.18)",
    },
  },
  {
    key: "midnight-purple",
    name: "Midnight Purple",
    mode: "dark",
    tokens: {
      background: "#070513",
      foreground: "#f5f3ff",
      accent: "#8b5cf6",
      accent2: "#22c55e",
      card: "rgba(12,10,28,0.58)",
      cardBorder: "rgba(139,92,246,0.20)",
    },
  },
  {
    key: "graphite",
    name: "Graphite",
    mode: "dark",
    tokens: {
      background: "#070a0f",
      foreground: "#e5e7eb",
      accent: "#22c55e",
      accent2: "#a3e635",
      card: "rgba(10,13,20,0.62)",
      cardBorder: "rgba(148,163,184,0.14)",
    },
  },
  {
    key: "sunrise",
    name: "Sunrise",
    mode: "light",
    tokens: {
      background: "#fff7ed",
      foreground: "#1f2937",
      accent: "#f97316",
      accent2: "#ec4899",
      card: "rgba(255,255,255,0.74)",
      cardBorder: "rgba(249,115,22,0.18)",
    },
  },
  {
    key: "mint",
    name: "Mint",
    mode: "light",
    tokens: {
      background: "#ecfeff",
      foreground: "#0f172a",
      accent: "#14b8a6",
      accent2: "#22c55e",
      card: "rgba(255,255,255,0.76)",
      cardBorder: "rgba(20,184,166,0.18)",
    },
  },
  {
    key: "rose",
    name: "Rose",
    mode: "light",
    tokens: {
      background: "#fff1f2",
      foreground: "#111827",
      accent: "#e11d48",
      accent2: "#a855f7",
      card: "rgba(255,255,255,0.78)",
      cardBorder: "rgba(225,29,72,0.16)",
    },
  },
  {
    key: "sand",
    name: "Sand",
    mode: "light",
    tokens: {
      background: "#faf7f2",
      foreground: "#1f2937",
      accent: "#0ea5e9",
      accent2: "#22c55e",
      card: "rgba(255,255,255,0.76)",
      cardBorder: "rgba(15,23,42,0.10)",
    },
  },
  {
    key: "high-contrast-dark",
    name: "High Contrast Dark",
    mode: "dark",
    tokens: {
      background: "#000000",
      foreground: "#ffffff",
      accent: "#22c55e",
      accent2: "#60a5fa",
      card: "rgba(0,0,0,0.75)",
      cardBorder: "rgba(255,255,255,0.22)",
    },
  },
  {
    key: "high-contrast-light",
    name: "High Contrast Light",
    mode: "light",
    tokens: {
      background: "#ffffff",
      foreground: "#000000",
      accent: "#111827",
      accent2: "#2563eb",
      card: "#ffffff",
      cardBorder: "rgba(17,24,39,0.24)",
    },
  },
  {
    key: "terminal-green",
    name: "Terminal Green",
    mode: "dark",
    tokens: {
      background: "#030712",
      foreground: "#d1fae5",
      accent: "#22c55e",
      accent2: "#10b981",
      card: "rgba(2,6,23,0.70)",
      cardBorder: "rgba(34,197,94,0.20)",
    },
  },
];

export function getThemeByKey(key: string | null | undefined) {
  if (!key) return THEMES[1];
  return THEMES.find((t) => t.key === key) ?? THEMES[1];
}

export function getThemeKeyFromStorage() {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setThemeKeyToStorage(key: string) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, key);
  } catch {
    
  }
}

export function applyThemeToDom(theme: AppTheme) {
  const root = document.documentElement;
  root.dataset.theme = theme.key;
  if (theme.mode === "dark") root.classList.add("dark");
  else root.classList.remove("dark");

  root.style.setProperty("--background", theme.tokens.background);
  root.style.setProperty("--foreground", theme.tokens.foreground);
  root.style.setProperty("--sber-green", theme.tokens.accent);
  root.style.setProperty("--sber-blue", theme.tokens.accent2);
  root.style.setProperty(
    "--sber-gradient",
    `linear-gradient(135deg, ${theme.tokens.accent} 0%, ${theme.tokens.accent2} 100%)`
  );
  root.style.setProperty("--sber-glass-bg", theme.tokens.card);
  root.style.setProperty("--sber-glass-border", theme.tokens.cardBorder);
}

