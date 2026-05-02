"use client";

import { useEffect, useMemo, useState } from "react";

type Props = {
  onScoreChange?: (score: number) => void;
  onCompleted?: (completed: boolean) => void;
};

type Point = { x: number; y: number };

const DATA: Point[] = [
  { x: 0, y: 1 },
  { x: 1, y: 3 },
  { x: 2, y: 5 },
  { x: 3, y: 7 },
  { x: 4, y: 9 },
];

function mse(points: Point[], w: number, b: number) {
  const e = points.reduce((acc, p) => {
    const yHat = w * p.x + b;
    const d = yHat - p.y;
    return acc + d * d;
  }, 0);
  return e / points.length;
}

export function MachineLearningLab({ onScoreChange, onCompleted }: Props) {
  const [lr, setLr] = useState(0.05);
  const [steps, setSteps] = useState(30);
  const [w, setW] = useState(0);
  const [b, setB] = useState(0);
  const [history, setHistory] = useState<number[]>([]);

  const currentMse = useMemo(() => mse(DATA, w, b), [w, b]);

  const score = useMemo(() => {
    const v = Math.max(0, Math.min(100, Math.round(100 - currentMse * 5)));
    return v;
  }, [currentMse]);

  const completed = score >= 80;

  useEffect(() => {
    onScoreChange?.(score);
    onCompleted?.(completed);
  }, [completed, onCompleted, onScoreChange, score]);

  const train = () => {
    let cw = w;
    let cb = b;
    const nextHistory: number[] = [];

    for (let i = 0; i < steps; i++) {
      let dw = 0;
      let db = 0;
      for (const p of DATA) {
        const yHat = cw * p.x + cb;
        const d = yHat - p.y;
        dw += (2 / DATA.length) * d * p.x;
        db += (2 / DATA.length) * d;
      }
      cw -= lr * dw;
      cb -= lr * db;
      nextHistory.push(mse(DATA, cw, cb));
    }

    setW(cw);
    setB(cb);
    setHistory(nextHistory.slice(-30));
  };

  const reset = () => {
    setW(0);
    setB(0);
    setHistory([]);
  };

  return (
    <div className="space-y-8">
      <div className="p-6 rounded-3xl bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
        <div className="flex items-center justify-between gap-4 flex-col sm:flex-row">
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Практика</div>
            <div className="text-xl font-black mt-2">Градиентный спуск (линейная регрессия)</div>
            <div className="text-sm text-zinc-500 mt-2">
              Подбери скорость обучения и обучи модель y = w·x + b на синтетических данных.
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest">
            {score}%
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Параметры</div>
            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  <span>Learning rate</span>
                  <span className="text-sber-green">{lr.toFixed(3)}</span>
                </div>
                <input
                  type="range"
                  min={0.005}
                  max={0.2}
                  step={0.005}
                  value={lr}
                  onChange={(e) => setLr(Number(e.target.value))}
                  className="w-full mt-2 accent-sber-green"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  <span>Steps</span>
                  <span className="text-sber-green">{steps}</span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={120}
                  step={5}
                  value={steps}
                  onChange={(e) => setSteps(Number(e.target.value))}
                  className="w-full mt-2 accent-sber-green"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={train}
                  className="flex-1 py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest"
                >
                  Обучить
                </button>
                <button
                  onClick={reset}
                  className="flex-1 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 text-xs font-black uppercase tracking-widest"
                >
                  Сброс
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-950/30 border border-zinc-200 dark:border-zinc-800">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Состояние</div>
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                MSE: <span className="text-sber-green">{currentMse.toFixed(3)}</span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-white/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">w</div>
                <div className="text-2xl font-black mt-1">{w.toFixed(2)}</div>
              </div>
              <div className="p-4 rounded-2xl bg-white/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800">
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">b</div>
                <div className="text-2xl font-black mt-1">{b.toFixed(2)}</div>
              </div>
              <div className={
                completed
                  ? "p-4 rounded-2xl bg-sber-green/10 border border-sber-green/20"
                  : "p-4 rounded-2xl bg-white/60 dark:bg-zinc-900/40 border border-zinc-200 dark:border-zinc-800"
              }>
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Цель</div>
                <div className="text-sm font-black mt-2">MSE ≤ 4.0</div>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">История ошибки</div>
              <div className="mt-3 h-16 w-full bg-zinc-100 dark:bg-zinc-800 rounded-2xl overflow-hidden flex items-end gap-1 px-2">
                {history.length === 0 ? (
                  <div className="text-xs text-zinc-500 py-5">Нажми «Обучить», чтобы увидеть снижение ошибки.</div>
                ) : (
                  history.map((v, idx) => {
                    const h = Math.max(2, Math.min(100, Math.round(100 - v * 8)));
                    return (
                      <div
                        key={idx}
                        className="w-2 rounded-full sber-gradient-bg"
                        style={{ height: `${h}%` }}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 text-xs text-zinc-500">Завершение курса: достигни 80% (низкая ошибка на данных).</div>
      </div>
    </div>
  );
}

