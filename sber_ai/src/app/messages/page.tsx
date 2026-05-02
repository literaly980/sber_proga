"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Filter, Search } from "lucide-react";
import { useSupabase } from "@/hooks/useSupabase";
import { getOrCreateProfile } from "@/lib/profile";
import { getThemeById } from "@/lib/themes-db";
import { applyThemeToDom, getThemeByKey, setThemeKeyToStorage } from "@/lib/themes";
import { toast } from "@/lib/toast";
import { clearDemoMessages, filterDemoMessages, getDemoMessages } from "@/lib/demo-messages";

type MessageRow = {
  id: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

const PAGE_SIZE = 20;

export default function MessagesPage() {
  const supabase = useSupabase();
  const router = useRouter();
  const searchParams = useSearchParams();
  const listRef = useRef<HTMLDivElement | null>(null);

  const isDemo = !supabase;

  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [count, setCount] = useState(0);

  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const q = searchParams.get("q") || "";
  const unread = searchParams.get("unread") === "1";
  const from = searchParams.get("from") || "";
  const to = searchParams.get("to") || "";

  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  const setParam = useCallback(
    (patch: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(patch).forEach(([k, v]) => {
        if (!v) next.delete(k);
        else next.set(k, v);
      });
      router.replace(`/messages?${next.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    (async () => {
      if (!supabase) {
        try {
          const key = localStorage.getItem("sber_theme_key_v1") || "classic-dark";
          applyThemeToDom(getThemeByKey(key));
        } catch {
          
        }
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
        if (!profile.theme_id) {
          router.replace("/onboarding/theme");
          return;
        }
        const theme = await getThemeById(supabase, profile.theme_id);
        const local = getThemeByKey(theme.preview_token);
        setThemeKeyToStorage(theme.preview_token);
        applyThemeToDom(local);
      } catch {
        
      }
    })();
  }, [router, supabase]);

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    try {
      if (!supabase) {
        const all = getDemoMessages();
        const filtered = filterDemoMessages(all, { q, unread, from, to }).sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        const fromIdx = (page - 1) * PAGE_SIZE;
        const toIdx = fromIdx + PAGE_SIZE;
        setMessages(filtered.slice(fromIdx, toIdx) as MessageRow[]);
        setCount(filtered.length);
        listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      let query = supabase
        .from("messages")
        .select("id,body,is_read,created_at", { count: "exact" })
        .eq("user_id", user.id);

      if (q.trim().length > 0) {
        query = query.ilike("body", `%${q.trim()}%`);
      }
      if (unread) query = query.eq("is_read", false);
      if (from) query = query.gte("created_at", new Date(from).toISOString());
      if (to) query = query.lte("created_at", new Date(to).toISOString());

      const fromIdx = (page - 1) * PAGE_SIZE;
      const toIdx = fromIdx + PAGE_SIZE - 1;

      const { data, error, count: c } = await query
        .order("created_at", { ascending: false })
        .range(fromIdx, toIdx);

      if (error) throw error;
      setMessages((data ?? []) as MessageRow[]);
      setCount(c ?? 0);
      listRef.current?.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e) {
      toast("error", e instanceof Error ? e.message : "Ошибка загрузки сообщений");
    } finally {
      setLoading(false);
    }
  }, [from, page, q, supabase, to, unread]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const canPrev = page > 1;
  const canNext = page < totalPages;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <div className="text-3xl font-black tracking-tight">Сообщения</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">Поиск, фильтры, пагинация и быстрый переход</div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/profile" className="md-button bg-zinc-900 text-white dark:bg-white dark:text-zinc-900">
              Профиль
            </Link>
            {isDemo ? (
              <button
                onClick={() => {
                  clearDemoMessages();
                  toast("success", "Демо-сообщения сброшены");
                  fetchMessages();
                }}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                Сбросить демо
              </button>
            ) : (
              <button
                onClick={async () => {
                  const { error } = await supabase.auth.signOut();
                  if (error) toast("error", error.message);
                  else router.replace("/auth");
                }}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                Выйти
              </button>
            )}
          </div>
        </div>

        <div className="glass-card rounded-3xl border border-zinc-200 dark:border-zinc-800 p-4">
          <div className="flex flex-col lg:flex-row lg:items-end gap-3">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={q}
                onChange={(e) => setParam({ q: e.target.value || null, page: "1" })}
                placeholder="Поиск по сообщениям"
                className="w-full rounded-xl bg-zinc-100 dark:bg-zinc-800 px-10 py-3 text-sm outline-none focus:ring-2 focus:ring-sber-green/30"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setParam({ unread: unread ? null : "1", page: "1" })}
                className={
                  unread
                    ? "md-button bg-sber-green/10 text-sber-green"
                    : "md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                }
              >
                <Filter className="w-4 h-4" />
                Непрочитанные
              </button>
              <input
                type="date"
                value={from}
                onChange={(e) => setParam({ from: e.target.value || null, page: "1" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              />
              <input
                type="date"
                value={to}
                onChange={(e) => setParam({ to: e.target.value || null, page: "1" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              />
              <button
                onClick={() => setParam({ q: null, unread: null, from: null, to: null, page: "1" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                Сбросить
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs font-black uppercase tracking-widest text-zinc-400">
              {count} сообщений · стр. {page} из {totalPages}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setParam({ page: "1" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                <ArrowUp className="w-4 h-4" />
                В начало
              </button>
              <button
                onClick={() => setParam({ page: String(totalPages) })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                <ArrowDown className="w-4 h-4" />
                В конец
              </button>
              <button
                onClick={() => listRef.current?.scrollTo({ top: 0, behavior: "smooth" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                <ArrowUp className="w-4 h-4" />
                Наверх
              </button>
              <button
                onClick={() => listRef.current?.scrollTo({ top: 10_000, behavior: "smooth" })}
                className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
              >
                <ArrowDown className="w-4 h-4" />
                Вниз
              </button>
            </div>
          </div>
        </div>

        <div
          ref={listRef}
          className="mt-6 rounded-3xl border border-zinc-200 dark:border-zinc-800 overflow-hidden bg-white/70 dark:bg-zinc-950/30"
          style={{ height: 560, overflow: "auto" }}
        >
          {loading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="h-14 rounded-2xl bg-zinc-100 dark:bg-zinc-800 animate-pulse" />
              ))}
            </div>
          ) : messages.length === 0 ? (
            <div className="p-10 text-center">
              <div className="text-lg font-black">Ничего не найдено</div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400 mt-2">Попробуй изменить поиск или фильтры</div>
              <button
                onClick={async () => {
                  const {
                    data: { user },
                  } = await supabase.auth.getUser();
                  if (!user) return;
                  const now = Date.now();
                  const rows = Array.from({ length: 60 }).map((_, i) => ({
                    user_id: user.id,
                    body: `Демо-сообщение #${i + 1}. Запрос="${q || "-"}"`,
                    is_read: i % 4 === 0,
                    created_at: new Date(now - i * 60_000).toISOString(),
                  }));
                  const { error } = await supabase.from("messages").insert(rows);
                  if (error) toast("error", error.message);
                  else {
                    toast("success", "Созданы демо-сообщения");
                    fetchMessages();
                  }
                }}
                className="mt-6 md-button sber-gradient-bg text-white justify-center"
              >
                Создать демо-сообщения
              </button>
            </div>
          ) : (
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {messages.map((m) => (
                <div key={m.id} className="p-5 hover:bg-zinc-50 dark:hover:bg-zinc-900/40">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-bold truncate">{m.body}</div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
                        {new Date(m.created_at).toLocaleString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={
                          m.is_read
                            ? "text-[10px] font-black uppercase tracking-widest text-zinc-400"
                            : "text-[10px] font-black uppercase tracking-widest text-sber-green"
                        }
                      >
                        {m.is_read ? "прочитано" : "непрочитано"}
                      </span>
                      <button
                        onClick={async () => {
                          const { error } = await supabase
                            .from("messages")
                            .update({ is_read: !m.is_read })
                            .eq("id", m.id);
                          if (error) toast("error", error.message);
                          else fetchMessages();
                        }}
                        className="md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                      >
                        Переключить
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          <button
            disabled={!canPrev}
            onClick={() => setParam({ page: String(page - 1) })}
            className={
              canPrev
                ? "md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                : "md-button bg-zinc-200 text-zinc-500 cursor-not-allowed"
            }
          >
            <ChevronLeft className="w-4 h-4" />
            Назад
          </button>
          <div className="px-4 py-2 rounded-xl text-sm font-bold bg-zinc-100 dark:bg-zinc-800">
            {page} / {totalPages}
          </div>
          <button
            disabled={!canNext}
            onClick={() => setParam({ page: String(page + 1) })}
            className={
              canNext
                ? "md-button bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-200"
                : "md-button bg-zinc-200 text-zinc-500 cursor-not-allowed"
            }
          >
            Вперёд
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
