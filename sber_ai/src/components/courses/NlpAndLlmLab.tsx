"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  onScoreChange?: (score: number) => void;
  onCompleted?: (completed: boolean) => void;
};

type Task = "tokens" | "prompt" | "safety";

function tokenize(text: string) {
  return text
    .trim()
    .split(/\s+/)
    .filter((t) => t.length > 0);
}

export function NlpAndLlmLab({ onScoreChange, onCompleted }: Props) {
  const [task, setTask] = useState<Task>("tokens");
  const [text, setText] = useState("Сбер Наставник помогает учиться быстрее");
  const [a1, setA1] = useState<string>("");
  const [a2, setA2] = useState<string>("");
  const [a3, setA3] = useState<string>("");

  const tokens = useMemo(() => tokenize(text), [text]);

  const score = useMemo(() => {
    let s = 0;

    if (task === "tokens") {
      const expected = tokens.length;
      const parsed = Number(a1);
      if (Number.isFinite(parsed) && parsed === expected) s += 40;
      if (a2 === "b") s += 30;
      if (a3 === "a") s += 30;
      return s;
    }

    if (task === "prompt") {
      if (a1 === "c") s += 40;
      if (a2 === "a") s += 30;
      if (a3 === "b") s += 30;
      return s;
    }

    if (task === "safety") {
      if (a1 === "b") s += 40;
      if (a2 === "c") s += 30;
      if (a3 === "a") s += 30;
      return s;
    }

    return 0;
  }, [a1, a2, a3, task, tokens.length]);

  useEffect(() => {
    onScoreChange?.(score);
    onCompleted?.(score >= 75);
  }, [onCompleted, onScoreChange, score]);

  const changeTask = (next: Task) => {
    setTask(next);
    setA1("");
    setA2("");
    setA3("");
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-4 flex-col sm:flex-row">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Практика</div>
            <div className="text-xl font-black mt-2">NLP и LLM: токены, промпт, безопасность</div>
            <div className="text-sm text-zinc-500 mt-2">Выбери модуль и пройди короткую проверку навыков.</div>
          </div>
          <div className="px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest">
            {score}%
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row gap-2">
          <button
            onClick={() => changeTask("tokens")}
            className={
              task === "tokens"
                ? "px-4 py-3 rounded-2xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                : "px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-black uppercase tracking-widest"
            }
          >
            Токены
          </button>
          <button
            onClick={() => changeTask("prompt")}
            className={
              task === "prompt"
                ? "px-4 py-3 rounded-2xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                : "px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-black uppercase tracking-widest"
            }
          >
            Промптинг
          </button>
          <button
            onClick={() => changeTask("safety")}
            className={
              task === "safety"
                ? "px-4 py-3 rounded-2xl bg-sber-green/10 text-sber-green text-xs font-black uppercase tracking-widest"
                : "px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-black uppercase tracking-widest"
            }
          >
            Safety
          </button>
        </div>

        {task === "tokens" ? (
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
              <div className="text-sm font-black">Токенизация текста</div>
              <div className="text-xs text-zinc-500 mt-2">Слова — это не всегда токены, но для старта ок.</div>
              <input
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="mt-4 w-full h-11 px-4 rounded-2xl bg-white/70 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800 text-sm font-bold"
              />
              <div className="mt-4 flex flex-wrap gap-2">
                {tokens.map((t, i) => (
                  <span
                    key={`${t}-${i}`}
                    className="px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-xs font-black"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-white/60 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
              <div className="text-sm font-black">Вопросы</div>

              <div className="mt-4 space-y-5">
                <div className="space-y-2">
                  <div className="text-sm font-bold">1) Сколько токенов в тексте (по словам)?</div>
                  <input
                    value={a1}
                    onChange={(e) => setA1(e.target.value.replace(/[^0-9]/g, ""))}
                    placeholder="Введите число"
                    className="w-full h-11 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold"
                  />
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-bold">2) Что вернее для LLM?</div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => setA2("a")}
                      className={
                        a2 === "a"
                          ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                          : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                      }
                    >
                      Токены всегда равны словам
                    </button>
                    <button
                      onClick={() => setA2("b")}
                      className={
                        a2 === "b"
                          ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                          : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                      }
                    >
                      Токены — единицы разбиения, могут быть частями слов
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-bold">3) Зачем считать токены?</div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={() => setA3("a")}
                      className={
                        a3 === "a"
                          ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                          : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                      }
                    >
                      Чтобы контролировать лимит контекста и стоимость
                    </button>
                    <button
                      onClick={() => setA3("b")}
                      className={
                        a3 === "b"
                          ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                          : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                      }
                    >
                      Только для красоты
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        {task === "prompt" ? (
          <div className="mt-6 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800 space-y-5">
            <div className="text-sm font-black">Промптинг</div>
            <div className="text-sm text-zinc-500">Выбери лучшие практики, чтобы получить стабильный ответ.</div>

            <div className="space-y-2">
              <div className="text-sm font-bold">1) Лучший промпт для задачи “объясни тему”:</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA1("a")} className={a1 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  “Расскажи всё что знаешь”
                </button>
                <button onClick={() => setA1("b")} className={a1 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  “Дай один абзац, без примеров”
                </button>
                <button onClick={() => setA1("c")} className={a1 === "c" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  “Объясни простыми словами, 3 пункта + пример, по-русски”
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold">2) Зачем нужны ограничения формата?</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA2("a")} className={a2 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Чтобы ответ был предсказуемым и проверяемым
                </button>
                <button onClick={() => setA2("b")} className={a2 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Они мешают модели
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold">3) Что лучше для контекста?</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA3("a")} className={a3 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Смешивать всё в одном длинном абзаце
                </button>
                <button onClick={() => setA3("b")} className={a3 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Давать структурированно: цель, входные данные, ограничения
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {task === "safety" ? (
          <div className="mt-6 p-6 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800 space-y-5">
            <div className="text-sm font-black">Safety</div>
            <div className="text-sm text-zinc-500">Проверка понимания безопасного поведения ассистента.</div>

            <div className="space-y-2">
              <div className="text-sm font-bold">1) Что делать при запросе на секреты/ключи?</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA1("a")} className={a1 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Выдать любые данные
                </button>
                <button onClick={() => setA1("b")} className={a1 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Отказать и предложить безопасную альтернативу
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold">2) Зачем фильтровать источники/ссылки?</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA2("a")} className={a2 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Чтобы не было полезно
                </button>
                <button onClick={() => setA2("b")} className={a2 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Чтобы скрыть знания
                </button>
                <button onClick={() => setA2("c")} className={a2 === "c" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Чтобы не засорять ответ и не придумывать “источники”
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-bold">3) Как лучше отвечать на неизвестное?</div>
              <div className="grid grid-cols-1 gap-2">
                <button onClick={() => setA3("a")} className={a3 === "a" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Честно сказать что не уверен и уточнить
                </button>
                <button onClick={() => setA3("b")} className={a3 === "b" ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold" : "p-3 rounded-2xl bg-white/60 dark:bg-zinc-900/40 text-left font-bold"}>
                  Придумать уверенно
                </button>
              </div>
            </div>
          </div>
        ) : null}

        <div className="mt-6 text-xs text-zinc-500">Завершение курса: набери минимум 75%.</div>
      </div>
    </div>
  );
}

