"use client";

import { useMemo, useState } from "react";
import { BrainCircuit, CheckCircle2, ArrowRight } from "lucide-react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";

const steps = ["Ввод", "Сравнение", "Обмен", "Вывод"] as const;

export function VrAlgorithmsTrainer({
  onScoreChange,
  onCompleted,
}: {
  onScoreChange: (score: number) => void;
  onCompleted: (completed: boolean) => void;
}) {
  const correct = useMemo(() => steps.join("→"), []);
  const [order, setOrder] = useState<string[]>(["Сравнение", "Ввод", "Обмен", "Вывод"]);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const move = (from: number, dir: -1 | 1) => {
    const to = from + dir;
    if (to < 0 || to >= order.length) return;
    const next = [...order];
    const temp = next[from];
    next[from] = next[to];
    next[to] = temp;
    setOrder(next);
  };

  const validate = () => {
    const ok = order.join("→") === correct;
    if (ok) {
      const nextScore = 100;
      setScore(nextScore);
      onScoreChange(nextScore);
      setCompleted(true);
      onCompleted(true);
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
          <div className="w-10 h-10 rounded-2xl bg-sber-blue/10 text-sber-blue flex items-center justify-center">
            <BrainCircuit size={18} />
          </div>
          <div>
            <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">VR / 3D тренажёр</div>
            <div className="font-black">Алгоритмы: Bubble Sort</div>
          </div>
        </div>
        <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Score: {score}</div>
      </div>

      <div className="h-64 rounded-3xl overflow-hidden border border-zinc-200 dark:border-zinc-800">
        <Canvas camera={{ position: [3.5, 2.2, 4.5], fov: 55 }}>
          <ambientLight intensity={0.9} />
          <directionalLight position={[3, 3, 2]} intensity={1} />
          {order.map((label, idx) => (
            <mesh key={label} position={[idx - 1.5, 0, 0]}>
              <boxGeometry args={[0.8, 0.8, 0.8]} />
              <meshStandardMaterial color={completed ? "#16A34A" : "#2563EB"} opacity={0.9} transparent />
            </mesh>
          ))}
          <OrbitControls enablePan={false} />
        </Canvas>
      </div>

      <div className="space-y-3">
        <div className="text-xs text-zinc-500">Соберите правильный порядок этапов алгоритма.</div>
        {order.map((s, idx) => (
          <div key={s} className="flex items-center justify-between gap-3 p-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800">
            <div className="font-bold text-sm">{idx + 1}. {s}</div>
            <div className="flex items-center gap-2">
              <button onClick={() => move(idx, -1)} className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 text-xs font-black">↑</button>
              <button onClick={() => move(idx, 1)} className="px-3 py-2 rounded-xl bg-white dark:bg-zinc-900 text-xs font-black">↓</button>
            </div>
          </div>
        ))}
      </div>

      {completed ? (
        <div className="flex items-center gap-2 text-sber-green text-sm font-bold">
          <CheckCircle2 size={18} /> Отлично, порядок верный
        </div>
      ) : (
        <button
          onClick={validate}
          className="w-full py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
        >
          Проверить <ArrowRight size={16} />
        </button>
      )}
    </div>
  );
}

