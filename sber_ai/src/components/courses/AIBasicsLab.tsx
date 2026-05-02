"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  onScoreChange?: (score: number) => void;
  onCompleted?: (completed: boolean) => void;
};

export function AIBasicsLab({ onScoreChange, onCompleted }: Props) {
  const [q1, setQ1] = useState<string>("");
  const [q2, setQ2] = useState<string>("");
  const [q3, setQ3] = useState<string>("");
  const [x, setX] = useState(0.7);

  const sigmoid = useMemo(() => {
    const v = 1 / (1 + Math.exp(-x));
    return Number.isFinite(v) ? v : 0;
  }, [x]);

  const score = useMemo(() => {
    let s = 0;
    if (q1 === "b") s += 35;
    if (q2 === "a") s += 35;
    if (q3 === "c") s += 30;
    return s;
  }, [q1, q2, q3]);

  useEffect(() => {
    onScoreChange?.(score);
    onCompleted?.(score >= 70);
  }, [onCompleted, onScoreChange, score]);

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-3xl bg-zinc-50 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800">
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Практика</div>
        <div className="text-xl font-black mt-2">Нейрон и сигмоида</div>
        <div className="text-sm text-zinc-500 mt-2">Покрути входной сигнал и посмотри, как меняется выход.</div>

        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
          <div className="p-4 rounded-2xl bg-white/60 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Вход</div>
            <div className="text-2xl font-black mt-1">{x.toFixed(2)}</div>
          </div>

          <div className="sm:col-span-2 p-4 rounded-2xl bg-white/60 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
            <input
              type="range"
              min={-5}
              max={5}
              step={0.1}
              value={x}
              onChange={(e) => setX(Number(e.target.value))}
              className="w-full accent-sber-green"
            />
            <div className="flex items-center justify-between mt-3 text-[10px] font-black uppercase tracking-widest text-zinc-400">
              <span>y = 1/(1+e^-x)</span>
              <span>
                Выход: <span className="text-sber-green">{sigmoid.toFixed(2)}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Мини-тест</div>
            <div className="text-xl font-black mt-2">Основы ИИ</div>
          </div>
          <div className="px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest">
            {score}%
          </div>
        </div>

        <div className="mt-6 space-y-6">
          <div className="space-y-2">
            <div className="text-sm font-bold">1) Что такое модель в ML?</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => setQ1("a")}
                className={
                  q1 === "a"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Файл с данными
              </button>
              <button
                onClick={() => setQ1("b")}
                className={
                  q1 === "b"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Функция, которая делает предсказания
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold">2) Что такое обучающая выборка?</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                onClick={() => setQ2("a")}
                className={
                  q2 === "a"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Примеры, на которых мы настраиваем параметры модели
              </button>
              <button
                onClick={() => setQ2("b")}
                className={
                  q2 === "b"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Случайный набор текстов из интернета
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-sm font-bold">3) Что обычно делает функция потерь?</div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => setQ3("a")}
                className={
                  q3 === "a"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Рисует графики
              </button>
              <button
                onClick={() => setQ3("b")}
                className={
                  q3 === "b"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Хранит данные
              </button>
              <button
                onClick={() => setQ3("c")}
                className={
                  q3 === "c"
                    ? "p-3 rounded-2xl bg-sber-green/10 text-sber-green text-left font-bold"
                    : "p-3 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 text-left font-bold"
                }
              >
                Измеряет ошибку предсказаний
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 text-xs text-zinc-500">
          Завершение курса: набери минимум 70%.
        </div>
      </div>
    </div>
  );
}

