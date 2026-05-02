"use client";

import { useMemo, useState } from "react";
import { ShieldCheck, CheckCircle2, ArrowRight } from "lucide-react";

type Question = {
  id: string;
  title: string;
  prompt: string;
  options: Array<{ id: string; text: string; correct: boolean }>;
};

export function WebSecurityLab({
  onScoreChange,
  onCompleted,
}: {
  onScoreChange: (score: number) => void;
  onCompleted: (completed: boolean) => void;
}) {
  const questions: Question[] = useMemo(
    () => [
      {
        id: "xss",
        title: "XSS",
        prompt: "Какой подход правильно снижает риск XSS при выводе пользовательских данных?",
        options: [
          { id: "a", text: "Рендерить как HTML через dangerouslySetInnerHTML", correct: false },
          { id: "b", text: "Экранировать/санитизировать ввод и вывод", correct: true },
          { id: "c", text: "Скрывать скрипты через CSS", correct: false },
        ],
      },
      {
        id: "csrf",
        title: "CSRF",
        prompt: "Какая комбинация наиболее корректна для защиты от CSRF?",
        options: [
          { id: "a", text: "CSRF-токены + SameSite cookies", correct: true },
          { id: "b", text: "Только JWT в localStorage", correct: false },
          { id: "c", text: "Скрыть форму на фронтенде", correct: false },
        ],
      },
      {
        id: "sqli",
        title: "SQL Injection",
        prompt: "Что лучше всего предотвращает SQL-инъекции?",
        options: [
          { id: "a", text: "Склеивание строк в SQL", correct: false },
          { id: "b", text: "Параметризованные запросы / ORM", correct: true },
          { id: "c", text: "Фильтровать только символ '" + "'", correct: false },
        ],
      },
    ],
    []
  );

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const check = () => {
    let points = 0;
    for (const q of questions) {
      const selected = answers[q.id];
      const opt = q.options.find((o) => o.id === selected);
      if (opt?.correct) points += 34;
    }
    points = Math.min(100, points);
    setScore(points);
    onScoreChange(points);
    const done = points >= 90;
    setCompleted(done);
    onCompleted(done);
  };

  return (
    <div className="glass-card p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-sber-green/10 text-sber-green flex items-center justify-center">
            <ShieldCheck size={18} />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Веб-лаборатория</div>
            <div className="font-black">Безопасность Web-приложений</div>
          </div>
        </div>
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Score: {score}</div>
      </div>

      <div className="space-y-5">
        {questions.map((q) => (
          <div key={q.id} className="p-6 rounded-3xl bg-zinc-100 dark:bg-zinc-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">{q.title}</div>
            </div>
            <div className="font-bold">{q.prompt}</div>
            <div className="space-y-2">
              {q.options.map((o) => (
                <label key={o.id} className="flex items-center gap-3 p-3 rounded-2xl bg-white/70 dark:bg-zinc-900/40 cursor-pointer">
                  <input
                    type="radio"
                    name={q.id}
                    value={o.id}
                    checked={answers[q.id] === o.id}
                    onChange={() => setAnswers((a) => ({ ...a, [q.id]: o.id }))}
                  />
                  <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">{o.text}</span>
                </label>
              ))}
            </div>
          </div>
        ))}
      </div>

      {completed ? (
        <div className="flex items-center gap-2 text-sber-green text-sm font-bold">
          <CheckCircle2 size={18} /> Отлично, лабораторная зачтена
        </div>
      ) : (
        <button
          onClick={check}
          className="w-full py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
        >
          Проверить ответы <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

