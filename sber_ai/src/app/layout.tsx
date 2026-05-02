import type { Metadata, Viewport } from "next";
import "./globals.css";
import { ToastHost } from "@/components/ToastHost";
import { THEMES, THEME_STORAGE_KEY } from "@/lib/themes";

export const metadata: Metadata = {
  title: "Сбер Наставник — персональный ИИ-наставник",
  description: "Образовательная платформа Сбер Наставник: ИИ-наставник, симуляторы, программы обучения и сообщество.",
  keywords: ["AI", "образование", "Сбер", "наставник", "нейронные сети", "обучение"],
  authors: [{ name: "Сбер Наставник Team" }],
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeMap = Object.fromEntries(
    THEMES.map((t) => [t.key, { mode: t.mode, tokens: t.tokens }])
  );

  return (
    <html lang="ru" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script
          dangerouslySetInnerHTML={{
            __html:
              `(function(){try{var m=${JSON.stringify(themeMap)};var k=localStorage.getItem(${JSON.stringify(
                THEME_STORAGE_KEY
              )})||'classic-dark';var t=m[k]||m['classic-dark'];var r=document.documentElement;r.dataset.theme=k;if(t&&t.mode==='dark'){r.classList.add('dark')}else{r.classList.remove('dark')}if(t&&t.tokens){r.style.setProperty('--background',t.tokens.background);r.style.setProperty('--foreground',t.tokens.foreground);r.style.setProperty('--sber-green',t.tokens.accent);r.style.setProperty('--sber-blue',t.tokens.accent2);r.style.setProperty('--sber-gradient','linear-gradient(135deg, '+t.tokens.accent+' 0%, '+t.tokens.accent2+' 100%)');r.style.setProperty('--sber-glass-bg',t.tokens.card);r.style.setProperty('--sber-glass-border',t.tokens.cardBorder)}}catch(e){}})();`,
          }}
        />
        {children}
        <ToastHost />
      </body>
    </html>
  );
}
