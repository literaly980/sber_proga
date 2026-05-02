"use client";

import { motion } from "framer-motion";
import { useEffect } from "react";
import { 
  Bot, 
  BookOpen, 
  Zap, 
  Target, 
  Sparkles,
  ShieldCheck,
  Cpu
} from "lucide-react";
import Link from "next/link";

import Navigation from "@/components/Navigation";
import { track } from "@/lib/analytics";

export default function Home() {
  useEffect(() => {
    track("ab_exposure", { experiment: "mentor_cta", variant: "A" });
  }, []);
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950 overflow-x-hidden">
      <Navigation />
      
      <section className="relative pt-32 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 opacity-10 dark:opacity-20 pointer-events-none">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-sber-green rounded-full blur-[120px]" />
          <div className="absolute top-40 right-1/4 w-72 h-72 bg-sber-blue rounded-full blur-[120px]" />
        </div>

        <div className="max-w-7xl mx-auto text-center">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-sm font-medium mb-8"
          >
            <Sparkles className="w-4 h-4" />
            Образовательная платформа
          </motion.div>

          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-5xl md:text-7xl font-bold tracking-tight text-zinc-900 dark:text-white mb-6"
          >
            Сбер <span className="sber-gradient-text">Наставник</span>
          </motion.h1>

          <motion.p
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="max-w-2xl mx-auto text-lg md:text-xl text-zinc-600 dark:text-zinc-400 mb-10"
          >
            Персональный ИИ-наставник, курсы и симуляторы.
            Центральная кнопка «Наставник» всегда доступна.
          </motion.p>

          <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
            Нажмите кнопку ниже для запуска наставника
          </div>
        </div>
      </section>

      <div className="sticky top-20 z-[50] flex justify-center px-4">
        <div className="w-full max-w-3xl flex justify-center">
          <Link
            href="/mentor"
            aria-label="Запустить наставника"
            role="button"
            onClick={() => track("mentor_cta_click", { placement: "sticky_top" })}
            className="mentor-cta inline-flex items-center justify-center gap-3 px-10 py-4 rounded-2xl bg-sber-blue text-white text-base md:text-lg font-black shadow-xl shadow-sber-blue/20 hover:shadow-2xl hover:shadow-sber-blue/30 hover:scale-[1.04] transition-all focus:outline-none focus:ring-4 focus:ring-sber-blue/30"
          >
            <Bot className="w-5 h-5" /> Запустить
          </Link>
        </div>
      </div>

      {/* Features Grid */}
      <section id="features" className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-zinc-50/50 dark:bg-zinc-900/20 -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-zinc-900 dark:text-white mb-4">
              Технологии, которые вдохновляют
            </h2>
            <p className="text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
              Мы объединили передовые разработки в области ИИ и педагогики для создания 
              максимально эффективного учебного процесса.
            </p>
          </div>

          <motion.div 
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              {
                icon: <Cpu className="w-6 h-6" />,
                title: "Адаптивный ИИ",
                desc: "Наставник подстраивается под ваш темп и уровень знаний, предлагая индивидуальные задачи."
              },
              {
                icon: <Zap className="w-6 h-6" />,
                title: "Интерактив",
                desc: "Визуализируйте сложные концепции и алгоритмы в реальном времени прямо в браузере."
              },
              {
                icon: <Target className="w-6 h-6" />,
                title: "Фокус на результат",
                desc: "Система отслеживает ваш прогресс в изучении AI."
              },
              {
                icon: <BookOpen className="w-6 h-6" />,
                title: "База знаний",
                desc: "Доступ к актуальным материалам и кейсам от ведущих экспертов индустрии."
              },
              {
                icon: <ShieldCheck className="w-6 h-6" />,
                title: "Надежность",
                desc: "Масштабируемая архитектура на базе современных облачных технологий."
              },
              {
                icon: <Sparkles className="w-6 h-6" />,
                title: "Практика",
                desc: "Инструменты для решения практических задач и применения полученных знаний."
              }
            ].map((feature, idx) => (
              <motion.div 
                key={idx}
                variants={itemVariants}
                className="p-8 glass-card group hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-sber-green/10 text-sber-green flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-zinc-900 dark:text-white mb-3">{feature.title}</h3>
                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-zinc-100 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full sber-gradient-bg flex items-center justify-center">
              <Bot className="text-white w-3 h-3" />
            </div>
            <span className="font-bold text-lg text-zinc-900 dark:text-white">
              Сбер <span className="text-sber-green">Наставник</span>
            </span>
          </div>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm text-center md:text-left">
            © 2026 Сбер Наставник. Все права защищены.
          </p>
          <div className="flex items-center gap-4">
            <div className="px-3 py-1 rounded bg-zinc-100 dark:bg-zinc-800 text-xs font-medium text-zinc-600 dark:text-zinc-400">
              v1.0.0
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
