"use client";

import { useState, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  RefreshCw,
  Globe,
  BrainCircuit,
  FlaskConical,
  Atom,
  ChevronRight
} from "lucide-react";

/**
 * Utility to generate a consistent color from a string
 */
const stringToColor = (str: string) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  let color = '#';
  for (let i = 0; i < 3; i++) {
    const value = (hash >> (i * 8)) & 0xFF;
    color += ('00' + value.toString(16)).substring(-2);
  }
  return color;
}

/**
 * Types for simulations
 */
type SimType = "physics" | "chemistry" | "ai";

/**
 * SimulationPanel Component
 * An interactive dashboard for various educational simulations (Physics, Chemistry, AI).
 */
export function SimulationPanel({ onInteraction }: { onInteraction?: () => void }) {
  const [activeSim, setActiveSim] = useState<SimType>("physics");
  
  // Physics state
  const [mass, setMass] = useState(50);

  // Chemistry state
  const [elementA, setElementA] = useState("H");
  const [elementB, setElementB] = useState("O");
  const [reaction, setReaction] = useState(false);

  // AI state
  const [inputValue, setInputValue] = useState(0.7);
  const activation = useCallback((val: number) => (1 / (1 + Math.exp(-val))).toFixed(2), []);

  /**
   * Triggers a chemical reaction animation
   */
  const handleReaction = useCallback(() => {
    setReaction(true);
    if (onInteraction) onInteraction();
    setTimeout(() => setReaction(false), 2000);
  }, [onInteraction]);

  const elements = useMemo(() => ["H", "O", "N", "C", "Fe", "Au"], []);

  const simIcons = useMemo(() => ({
    physics: <Globe className="w-5 h-5" />,
    chemistry: <FlaskConical className="w-5 h-5" />,
    ai: <BrainCircuit className="w-5 h-5" />
  }), []);

  /**
   * Resets all simulation states
   */
  const resetAll = useCallback(() => {
    setMass(50);
    setElementA("H");
    setElementB("O");
    setInputValue(0.7);
  }, []);

  const handleSimChange = (sim: SimType) => {
    setActiveSim(sim);
    if (onInteraction) onInteraction();
  };

  const handleSliderChange = (val: number, setter: (v: number) => void) => {
    setter(val);
    if (onInteraction) onInteraction();
  };

  return (
    <div className="h-full flex flex-col glass-card overflow-hidden elevation-1 border-zinc-200 dark:border-zinc-800">
      <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between bg-zinc-50/50 dark:bg-zinc-900/50">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl sber-gradient-bg text-white shadow-lg shadow-sber-green/20">
            {simIcons[activeSim]}
          </div>
          <div>
            <h3 className="font-bold text-xs text-zinc-900 dark:text-white uppercase tracking-widest">Симуляция</h3>
            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-tighter">Интерактивный модуль</p>
          </div>
        </div>
        
        <div className="flex gap-1 p-1 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700">
          {(["physics", "chemistry", "ai"] as const).map((sim) => (
            <button 
              key={sim}
              onClick={() => handleSimChange(sim)}
              className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all ${
                activeSim === sim 
                  ? "bg-white dark:bg-zinc-700 shadow-sm text-sber-green" 
                  : "text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300" 
              }`}
            >
              {sim === "physics" ? "Физика" : sim === "chemistry" ? "Химия" : "ИИ"}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col items-center justify-center relative overflow-hidden bg-white dark:bg-zinc-950/30">
        <AnimatePresence mode="wait">
          {activeSim === "physics" && (
            <motion.div 
              key="physics"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-full flex flex-col items-center justify-between"
            >
              <div className="text-center">
                <h4 className="text-xl font-black text-zinc-900 dark:text-white mb-2">Гравитация</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Изменяй массу объекта, чтобы увидеть изменение силы притяжения.
                </p>
              </div>

              <div className="relative flex-1 w-full flex items-center justify-center">
                {/* Background Grid for depth */}
                <div className="absolute inset-0 grid grid-cols-6 grid-rows-6 opacity-[0.03] dark:opacity-[0.07] pointer-events-none">
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div key={i} className="border border-zinc-900 dark:border-white" />
                  ))}
                </div>

                <motion.div 
                  animate={{ 
                    scale: 0.6 + (mass / 250),
                    boxShadow: `0 0 ${mass/1.5}px rgba(33, 160, 56, 0.3)`,
                    rotate: 360
                  }}
                  transition={{ rotate: { duration: 20, repeat: Infinity, ease: "linear" } }}
                  className="w-32 h-32 rounded-3xl sber-gradient-bg flex items-center justify-center relative z-10 elevation-2"
                >
                  <Globe className="w-12 h-12 text-white" />
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1], opacity: [0.2, 0.4, 0.2] }}
                    transition={{ duration: 2, repeat: Infinity }}
                    className="absolute inset-0 rounded-3xl bg-white"
                  />
                </motion.div>

                {/* Satellite */}
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 5, repeat: Infinity, ease: "linear" }}
                  className="absolute w-48 h-48 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-full"
                >
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-sber-blue shadow-lg shadow-sber-blue/50" />
                </motion.div>
              </div>

              <div className="w-full space-y-4">
                <div className="flex items-center justify-between text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  <span>Масса: <span className="text-sber-green">{mass} кг</span></span>
                  <span className="font-mono">F = G·(m₁m₂)/r²</span>
                </div>
                <div className="relative h-6 flex items-center">
                  <input 
                    type="range" min="10" max="200" value={mass}
                    onChange={(e) => handleSliderChange(parseInt(e.target.value), setMass)}
                    className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full appearance-none cursor-pointer accent-sber-green" 
                  />
                </div>
              </div>
            </motion.div>
          )}

          {activeSim === "chemistry" && (
            <motion.div 
              key="chemistry"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-full flex flex-col items-center justify-around"
            >
              <div className="text-center">
                <h4 className="text-xl font-black text-zinc-900 dark:text-white mb-2">Синтез</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Смешивайте элементы для получения новых соединений.
                </p>
              </div>

              <div className="flex items-center justify-center gap-6">
                {[
                  { label: "Элемент A", val: elementA, set: setElementA },
                  { label: "Элемент B", val: elementB, set: setElementB }
                ].map((item, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-3">
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">{item.label}</span>
                    <select 
                      value={item.val} 
                      onChange={e => item.set(e.target.value)} 
                      className="bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl px-4 py-2 text-sm font-bold text-zinc-900 dark:text-white outline-none focus:ring-2 focus:ring-sber-green/20"
                    >
                      {elements.map(el => <option key={el} value={el}>{el}</option>)}
                    </select>
                  </div>
                ))}
              </div>

              <div className="relative w-48 h-56 flex items-center justify-center">
                <div className="absolute inset-0 border-4 border-t-0 border-zinc-200 dark:border-zinc-800 rounded-b-[48px] overflow-hidden">
                  <motion.div 
                    animate={{ 
                      height: reaction ? "100%" : "30%",
                      backgroundColor: reaction ? stringToColor(elementA + elementB) : "#e2e8f0" 
                    }}
                    className="absolute bottom-0 left-0 right-0 opacity-20 dark:opacity-40"
                  />
                </div>
                
                <AnimatePresence>
                  {reaction ? (
                    <motion.div 
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: [1, 1.2, 1], opacity: 1 }}
                      exit={{ scale: 0, opacity: 0 }}
                      className="flex flex-col items-center gap-2 z-10"
                    >
                      <div 
                        className="w-16 h-16 rounded-full flex items-center justify-center text-white font-black text-xl shadow-xl"
                        style={{ backgroundColor: stringToColor(elementA + elementB) }}
                      >
                        {elementA}{elementB}
                      </div>
                      <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest animate-pulse">Реакция...</span>
                    </motion.div>
                  ) : (
                    <Atom className="w-16 h-16 text-zinc-200 dark:text-zinc-800 z-10" />
                  )}
                </AnimatePresence>
              </div>

              <button 
                onClick={handleReaction} 
                disabled={reaction}
                className="md-button sber-gradient-bg text-white w-full max-w-[200px] flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <FlaskConical size={18} />
                Смешать
              </button>
            </motion.div>
          )}

          {activeSim === "ai" && (
            <motion.div 
              key="ai"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full h-full flex flex-col items-center justify-between"
            >
              <div className="text-center">
                <h4 className="text-xl font-black text-zinc-900 dark:text-white mb-2">Нейрон</h4>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-xs leading-relaxed">
                  Визуализация функции активации сигмоиды.
                </p>
              </div>

              <div className="relative flex-1 w-full flex items-center justify-center">
                <div className="flex items-center gap-6">
                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center font-black text-sber-green text-sm">
                      {inputValue.toFixed(1)}
                    </div>
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Вход</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <motion.div 
                      animate={{ scaleX: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} 
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-12 h-1 sber-gradient-bg rounded-full origin-left" 
                    />
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <motion.div 
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="w-24 h-24 rounded-3xl bg-white dark:bg-zinc-900 border-2 border-sber-green flex items-center justify-center shadow-xl shadow-sber-green/10"
                    >
                      <BrainCircuit className="w-10 h-10 text-sber-green" />
                    </motion.div>
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Сигмоида</span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <motion.div 
                      animate={{ scaleX: [1, 1.5, 1], opacity: [0.3, 1, 0.3] }} 
                      transition={{ repeat: Infinity, duration: 2, delay: 1 }}
                      className="w-12 h-1 sber-gradient-bg rounded-full origin-left" 
                    />
                  </div>

                  <div className="flex flex-col items-center gap-3">
                    <div className="w-16 h-16 rounded-2xl bg-sber-green/10 border border-sber-green/30 flex items-center justify-center font-black text-sber-green text-sm">
                      {activation(inputValue)}
                    </div>
                    <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Выход</span>
                  </div>
                </div>
              </div>

              <div className="w-full space-y-4">
                <div className="flex items-center justify-between text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                  <span>Значение: <span className="text-sber-green">{inputValue.toFixed(2)}</span></span>
                  <span className="font-mono text-sber-blue">y = 1/(1 + e⁻ˣ)</span>
                </div>
                <div className="relative h-6 flex items-center">
                  <input 
                    type="range" min="-5" max="5" step="0.1" value={inputValue} 
                    onChange={(e) => handleSliderChange(parseFloat(e.target.value), setInputValue)} 
                    className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full appearance-none cursor-pointer accent-sber-green"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="p-4 bg-zinc-50/50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
        <button 
          onClick={resetAll}
          className="p-2.5 rounded-xl hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 transition-all active:scale-95"
        >
          <RefreshCw className="w-4 h-4" />
        </button>
        <button className="flex items-center gap-2 text-[10px] font-black text-sber-green hover:underline uppercase tracking-widest">
          Справочник
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
