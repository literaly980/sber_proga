"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useSupabase } from "@/hooks/useSupabase";
import { getOrCreateProfile } from "@/lib/profile";
import { listThemes } from "@/lib/themes-db";
import { THEMES, applyThemeToDom, getThemeByKey, setThemeKeyToStorage } from "@/lib/themes";
import { toast } from "@/lib/toast";

type ThemeItem = {
  id: string;
  name: string;
  preview_token: string;
};

export default function ThemeOnboardingPage() {
  const supabase = useSupabase();
  const router = useRouter();
  const [themes, setThemes] = useState<ThemeItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const selectedTheme = useMemo(() => {
    const row = themes.find((t) => t.id === selectedId);
    return row ? getThemeByKey(row.preview_token) : null;
  }, [selectedId, themes]);

  useEffect(() => {
    (async () => {
      if (!supabase) {
        const list = THEMES.map((t) => ({ id: t.key, name: t.name, preview_token: t.key }));
        setThemes(list);
        setSelectedId(list[0]?.id ?? null);
        setLoading(false);
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/auth");
        return;
      }

      try {
        const profile = await getOrCreateProfile(supabase, user.id);
        if (profile.theme_id) {
          router.replace("/messages");
          return;
        }

        const list = await listThemes(supabase);
        setThemes(list);
        setSelectedId(list[0]?.id ?? null);
      } catch (e) {
        toast("error", e instanceof Error ? e.message : "Ошибка загрузки тем");
      } finally {
        setLoading(false);
      }
    })();
  }, [router, supabase]);

  return (
    <div className="min-h-screen px-4 py-10 bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-end justify-between gap-6 mb-8">
          <div>
            <div className="text-3xl font-black tracking-tight">Выбор темы</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Это обязательный шаг при первом запуске</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_420px] gap-6">
          <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6">
            {loading ? (
              <div className="h-40 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {themes.map((t) => {
                  const local = getThemeByKey(t.preview_token);
                  const selected = t.id === selectedId;
                  return (
                    <button
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      className={
                        selected
                          ? "text-left rounded-2xl p-4 border-2 border-sber-green shadow-sm"
                          : "text-left rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 hover:border-sber-green/50"
                      }
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="font-bold text-sm">{t.name}</div>
                        {selected ? (
                          <div className="w-6 h-6 rounded-full bg-sber-green text-white flex items-center justify-center">
                            <Check className="w-4 h-4" />
                          </div>
                        ) : null}
                      </div>
                      <div
                        className="mt-3 h-16 rounded-xl border"
                        style={{
                          background: local.tokens.background,
                          borderColor: local.tokens.cardBorder,
                        }}
                      >
                        <div className="h-full p-3 flex items-center justify-between">
                          <div className="text-xs font-bold" style={{ color: local.tokens.foreground }}>
                            Aa
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 rounded" style={{ background: local.tokens.accent }} />
                            <div className="w-4 h-4 rounded" style={{ background: local.tokens.accent2 }} />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="text-sm font-black uppercase tracking-widest text-zinc-400">Превью</div>
            <div className="mt-4 rounded-3xl border overflow-hidden" style={{ borderColor: selectedTheme?.tokens.cardBorder ?? "rgba(148,163,184,0.18)" }}>
              <div
                className="p-6"
                style={{
                  background: selectedTheme?.tokens.background ?? "#05070f",
                  color: selectedTheme?.tokens.foreground ?? "#e5e7eb",
                }}
              >
                <div className="text-lg font-black">Сбер Наставник</div>
                <div className="text-sm opacity-80 mt-1">Тема применяется мгновенно ко всему интерфейсу</div>
                <div
                  className="mt-4 inline-flex items-center px-4 py-2 rounded-xl text-sm font-bold"
                  style={{
                    background: selectedTheme?.tokens.accent ?? "#21A038",
                    color: "#ffffff",
                  }}
                >
                  Кнопка
                </div>
              </div>
            </div>

            <button
              disabled={!selectedId}
              onClick={async () => {
                if (!selectedId) return;

                if (!supabase) {
                  const themeKey = selectedId;
                  const local = getThemeByKey(themeKey);
                  setThemeKeyToStorage(themeKey);
                  applyThemeToDom(local);
                  toast("success", "Тема сохранена");
                  router.replace("/messages");
                  return;
                }

                const {
                  data: { user },
                } = await supabase.auth.getUser();
                if (!user) return;

                try {
                  await getOrCreateProfile(supabase, user.id);
                  const { error } = await supabase
                    .from("profiles")
                    .update({ theme_id: selectedId })
                    .eq("user_id", user.id);
                  if (error) throw error;

                  const row = themes.find((t) => t.id === selectedId);
                  const themeKey = row?.preview_token ?? "classic-dark";
                  const local = getThemeByKey(themeKey);
                  setThemeKeyToStorage(themeKey);
                  applyThemeToDom(local);

                  toast("success", "Тема сохранена");
                  router.replace("/messages");
                } catch (e) {
                  toast("error", e instanceof Error ? e.message : "Не удалось сохранить тему");
                }
              }}
              className={
                selectedId
                  ? "mt-6 w-full md-button sber-gradient-bg text-white justify-center"
                  : "mt-6 w-full md-button bg-zinc-200 text-zinc-500 justify-center cursor-not-allowed"
              }
            >
              Применить и продолжить
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
