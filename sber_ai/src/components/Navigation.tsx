"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, Home, Users, MessageSquare } from "lucide-react";
import { track } from "@/lib/analytics";

export default function Navigation() {
  const pathname = usePathname();

  const navItems = [
    { href: "/", label: "Главная", icon: Home },
    { href: "/mentor", label: "Наставник", icon: MessageSquare },
    { href: "/team", label: "Команда", icon: Users },
  ];

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between relative">
        <Link href="/" className="flex items-center gap-2" aria-label="Главная">
          <div className="w-8 h-8 rounded-xl sber-gradient-bg flex items-center justify-center elevation-1">
            <Bot className="text-white w-5 h-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-bold text-lg tracking-tight text-zinc-900 dark:text-white">Главная</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400">Сбер Наставник</span>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-2 absolute left-1/2 -translate-x-1/2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isMentor = item.href === "/mentor";
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (item.href === "/mentor") track("mentor_nav_click", { placement: "top_nav" });
                }}
                className={
                  isMentor
                    ? "flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-black uppercase tracking-widest sber-gradient-bg text-white shadow-lg shadow-sber-green/20 hover:scale-[1.03] transition-transform"
                    : `flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        isActive
                          ? "bg-sber-green/10 text-sber-green"
                          : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-900"
                      }`
                }
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-4" />
      </div>

      <div className="md:hidden px-4 pb-3">
        <div className="flex items-center justify-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            const isMentor = item.href === "/mentor";
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (item.href === "/mentor") track("mentor_nav_click", { placement: "top_nav_mobile" });
                }}
                className={
                  isMentor
                    ? "flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest sber-gradient-bg text-white shadow-lg shadow-sber-green/20"
                    : `flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all ${
                        isActive
                          ? "bg-sber-green/10 text-sber-green"
                          : "bg-zinc-100/70 dark:bg-zinc-900/40 text-zinc-600 dark:text-zinc-400"
                      }`
                }
              >
                <Icon size={14} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
