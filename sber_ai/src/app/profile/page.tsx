"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, LogOut, Palette } from "lucide-react";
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

export default function ProfilePage() {
  const supabase = useSupabase();
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [themes, setThemes] = useState<ThemeItem[]>([]);
  const [selectedThemeId, setSelectedThemeId] = useState<string | null>(null);
  const selectedThemeKey = useMemo(() => {
    const row = themes.find((t) => t.id === selectedThemeId);
    return row?.preview_token ?? null;
  }, [selectedThemeId, themes]);

  useEffect(() => {
    (async () => {
      if (!supabase) {
        setEmail("demo@local");
        setThemes(THEMES.map((t) => ({ id: t.key, name: t.name, preview_token: t.key })));
        const stored = localStorage.getItem("sber_theme_key_v1") || "classic-dark";
        setSelectedThemeId(stored);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.replace("/auth");
        return;
      }
      setEmail(user.email ?? "");

      try {
        const profile = await getOrCreateProfile(supabase, user.id);
        if (!profile.theme_id) {
          router.replace("/onboarding/theme");
          return;
        }

        const list = await listThemes(supabase);
        setThemes(list);
        setSelectedThemeId(profile.theme_id);
      } catch (e) {
        toast("error", e instanceof Error ? e.message : "Не удалось загрузить профиль");
      }
    })();
  }, [router, supabase]);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-3xl font-black tracking-tight">Профиль</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Аккаунт и настройки</div>
          </div>
          <Link href="/messages" className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200">
            Назад к сообщениям
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="text-sm font-black uppercase tracking-widest text-zinc-400">Аккаунт</div>
            <div className="mt-4">
              <div className="text-sm font-bold">Email</div>
              <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-300">{email}</div>
            </div>
            <button
              onClick={async () => {
                if (!supabase) {
                  toast("success", "Демо-режим: выход не требуется");
                  router.replace("/mentor");
                  return;
                }
                const { error } = await supabase.auth.signOut();
                if (error) toast("error", error.message);
                else router.replace("/auth");
              }}
              className="mt-6 md-button bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-200"
            >
              <LogOut className="w-4 h-4" />
              Выйти
            </button>
          </div>

          <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-black uppercase tracking-widest text-zinc-400">Настройки</div>
                <div className="text-lg font-black mt-2">Тема оформления</div>
                <div className="text-sm text-zinc-500 dark:text-zinc-400">Меняется только здесь</div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-sber-green/10 border border-sber-green/20 flex items-center justify-center">
                <Palette className="w-6 h-6 text-sber-green" />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {themes.map((t) => {
                const local = getThemeByKey(t.preview_token);
                const selected = t.id === selectedThemeId;
                return (
                  <button
                    key={t.id}
                    onClick={() => setSelectedThemeId(t.id)}
                    className={
                      selected
                        ? "text-left rounded-2xl p-4 border-2 border-sber-green"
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
                      className="mt-3 h-14 rounded-xl border"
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

            <button
              disabled={!selectedThemeId}
              onClick={async () => {
                if (!selectedThemeId) return;

                if (!supabase) {
                  const local = getThemeByKey(selectedThemeId);
                  setThemeKeyToStorage(selectedThemeId);
                  applyThemeToDom(local);
                  toast("success", "Тема сохранена");
                  return;
                }

                const {
                  data: { user },
                } = await supabase.auth.getUser();
                if (!user) return;

                try {
                  const { error } = await supabase
                    .from("profiles")
                    .update({ theme_id: selectedThemeId })
                    .eq("user_id", user.id);
                  if (error) throw error;
                  if (selectedThemeKey) {
                    const local = getThemeByKey(selectedThemeKey);
                    setThemeKeyToStorage(selectedThemeKey);
                    applyThemeToDom(local);
                  }
                  toast("success", "Настройки сохранены");
                } catch (e) {
                  toast("error", e instanceof Error ? e.message : "Не удалось сохранить тему");
                }
              }}
              className={
                selectedThemeId
                  ? "mt-6 w-full md-button sber-gradient-bg text-white justify-center"
                  : "mt-6 w-full md-button bg-zinc-200 text-zinc-500 justify-center cursor-not-allowed"
              }
            >
              Сохранить тему
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
