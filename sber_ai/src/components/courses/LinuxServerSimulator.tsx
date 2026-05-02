"use client";

import { useMemo, useState } from "react";
import { Terminal, CheckCircle2, XCircle, ArrowRight } from "lucide-react";

type Step = {
  title: string;
  hint: string;
  accept: Array<(input: string) => boolean>;
};

export function LinuxServerSimulator({
  onScoreChange,
  onCompleted,
}: {
  onScoreChange: (score: number) => void;
  onCompleted: (completed: boolean) => void;
}) {
  const steps: Step[] = useMemo(
    () => [
      {
        title: "Обновить индекс пакетов",
        hint: "Введите команду: apt update",
        accept: [(s) => /^sudo\s+apt\s+update$/.test(s), (s) => /^apt\s+update$/.test(s)],
      },
      {
        title: "Создать пользователя deploy",
        hint: "Введите команду: adduser deploy",
        accept: [(s) => /^sudo\s+adduser\s+deploy$/.test(s), (s) => /^adduser\s+deploy$/.test(s)],
      },
      {
        title: "Открыть доступ по SSH (UFW)",
        hint: "Введите: ufw allow OpenSSH",
        accept: [(s) => /^sudo\s+ufw\s+allow\s+openssh$/i.test(s), (s) => /^ufw\s+allow\s+openssh$/i.test(s)],
      },
      {
        title: "Запустить и включить Nginx",
        hint: "Введите: systemctl enable --now nginx",
        accept: [
          (s) => /^sudo\s+systemctl\s+enable\s+--now\s+nginx$/.test(s),
          (s) => /^systemctl\s+enable\s+--now\s+nginx$/.test(s),
        ],
      },
    ],
    []
  );

  const [stepIndex, setStepIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState("");
  const [lastOk, setLastOk] = useState<boolean | null>(null);
  const [history, setHistory] = useState<string[]>([]);

  const current = steps[stepIndex];
  const done = stepIndex >= steps.length;

  const submit = () => {
    if (done) return;
    const value = input.trim();
    if (!value) return;

    setHistory((h) => [...h, `$ ${value}`]);
    const ok = current.accept.some((fn) => fn(value));
    setLastOk(ok);
    setInput("");

    if (ok) {
      const nextScore = score + 25;
      setScore(nextScore);
      onScoreChange(nextScore);
      const nextIndex = stepIndex + 1;
      setStepIndex(nextIndex);
      if (nextIndex >= steps.length) onCompleted(true);
      return;
    }

    const nextScore = Math.max(0, score - 5);
    setScore(nextScore);
    onScoreChange(nextScore);
  };

  return (
    <div className="glass-card p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sber-green/10 text-sber-green flex items-center justify-center">
            <Terminal size={18} />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Интерактивный симулятор</div>
            <div className="font-black">Linux Server Setup</div>
          </div>
        </div>
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Score: {score}</div>
      </div>

      {!done ? (
        <div className="space-y-3">
          <div className="text-sm font-black">Шаг {stepIndex + 1} / {steps.length}: {current.title}</div>
          <div className="text-xs text-zinc-500">{current.hint}</div>

          <div className="p-4 rounded-2xl bg-zinc-950 text-zinc-100 font-mono text-sm space-y-2 max-h-56 overflow-y-auto">
            {history.length === 0 ? (
              <div className="text-zinc-500">Терминал готов. Выполните команду.</div>
            ) : (
              history.map((line, i) => <div key={i}>{line}</div>)
            )}
          </div>

          {lastOk === true && (
            <div className="flex items-center gap-2 text-sber-green text-sm font-bold">
              <CheckCircle2 size={18} /> Верно
            </div>
          )}
          {lastOk === false && (
            <div className="flex items-center gap-2 text-red-500 text-sm font-bold">
              <XCircle size={18} /> Неверно, попробуйте еще раз
            </div>
          )}

          <div className="flex items-center gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && submit()}
              className="flex-1 h-12 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-sm font-bold"
              placeholder="Введите команду..."
            />
            <button
              onClick={submit}
              className="h-12 px-5 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest flex items-center gap-2"
            >
              Выполнить <ArrowRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="text-2xl font-black">Программа завершена</div>
          <div className="text-zinc-500">Сервер настроен. Вы готовы к следующему модулю.</div>
        </div>
      )}
    </div>
  );
}

