"use client";

import { useEffect, useMemo, useState } from "react";
import Navigation from "@/components/Navigation";
import Image from "next/image";
import { Globe, Award, Crown } from "lucide-react";
import type { AvatarTag } from "@/lib/avatars";

export default function TeamPage() {
  const team = useMemo(
    () =>
      [
        {
          name: "Медведев Б.А.",
          role: "Тимлид",
          subtitle: "Core Engine",
          github: "https://github.com/literaly980",
          description:
            "Главный разработчик и тимлид проекта. Спроектировал и реализовал большую часть продукта: архитектуру, интеграцию ИИ-наставника, устойчивый API-слой, систему достижений и ключевые сценарии обучения.",
          contribution: "100% Core Engine",
          avatarTag: "medvedev" as AvatarTag,
          avatarDir: "i",
          isLead: true,
        },
        {
          name: "Шик Артур",
          role: "Младший разработчик",
          subtitle: "UI/UX & 3D",
          description:
            "Разработка пользовательского интерфейса, реализация 3D-визуализаций и интеграция фронтенд-компонентов.",
          contribution: "UI/UX & 3D",
          avatarTag: "artur" as AvatarTag,
          avatarDir: "artur",
          isLead: false,
        },
        {
          name: "Влад Чайников",
          role: "Разработчик",
          subtitle: "Delivery & QA",
          description:
            "Координация работы команды, управление процессами разработки и контроль качества финального продукта.",
          contribution: "Management & QA",
          avatarTag: "vlad" as AvatarTag,
          avatarDir: "vlad",
          isLead: false,
        },
      ],
    []
  );

  const [avatarSrcByName, setAvatarSrcByName] = useState<Record<string, string>>({});

  useEffect(() => {
    let isCancelled = false;

    const load = async () => {
      const next: Record<string, string> = {};
      await Promise.all(
        team.map(async (m) => {
          try {
            const res = await fetch(`/api/avatar/latest?dir=${encodeURIComponent(m.avatarDir)}`);
            const data = (await res.json().catch(() => null)) as unknown;
            if (data && typeof data === "object") {
              const obj = data as Record<string, unknown>;
              if (obj.success === true && typeof obj.src === "string") {
                next[m.name] = obj.src;
              }
            }
          } catch {
          }
        })
      );

      if (!isCancelled) setAvatarSrcByName(next);
    };

    load();
    return () => {
      isCancelled = true;
    };
  }, [team]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <Navigation />
      <main className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center mb-20">
          <h1 className="text-4xl md:text-6xl font-black text-zinc-900 dark:text-white mb-6">
            Наша <span className="sber-gradient-text">команда</span>
          </h1>
          <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
            Профессионалы, объединенные общей целью — создать лучший образовательный опыт будущего.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          {team.map((member) => (
            <div 
              key={member.name}
              className={
                member.isLead
                  ? "glass-card p-8 group hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center border-2 border-sber-green/40 shadow-2xl shadow-sber-green/10"
                  : "glass-card p-8 group hover:-translate-y-2 transition-all duration-300 flex flex-col items-center text-center"
              }
            >
              <div className={member.isLead ? "relative w-32 h-32 rounded-3xl overflow-hidden mb-8 border-4 border-sber-green group-hover:border-sber-green transition-colors elevation-2" : "relative w-32 h-32 rounded-3xl overflow-hidden mb-8 border-4 border-sber-green/20 group-hover:border-sber-green transition-colors elevation-2"}>
                <Image
                  src={avatarSrcByName[member.name] ?? "/avatars/fallback.svg"}
                  alt={member.name}
                  fill
                  sizes="128px"
                  className="object-cover grayscale group-hover:grayscale-0 transition-all duration-500"
                />
                {member.isLead && (
                  <div className="absolute -top-2 -right-2 w-10 h-10 rounded-2xl sber-gradient-bg flex items-center justify-center">
                    <Crown size={18} className="text-white" />
                  </div>
                )}
              </div>
              
              <h2 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">{member.name}</h2>
              <div className="text-sber-green font-semibold mb-1 flex items-center gap-2">
                <Award size={18} />
                {member.role}
              </div>
              {member.isLead ? (
                <div className="mb-4 px-3 py-1 rounded-full bg-sber-green/10 text-sber-green text-[10px] font-black uppercase tracking-widest border border-sber-green/20">
                  {member.subtitle} · Team Lead
                </div>
              ) : (
                <div className="mb-4 text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  {member.subtitle}
                </div>
              )}
              
              <p className="text-zinc-600 dark:text-zinc-400 mb-8 leading-relaxed">
                {member.description}
              </p>

              <div className="mt-auto w-full pt-6 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-center gap-4">
                {member.github && (
                  <a 
                    href={member.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white hover:bg-sber-green hover:text-white transition-all flex items-center gap-2 font-bold text-sm"
                  >
                    <Globe size={20} />
                    GitHub
                  </a>
                )}
                <div className="text-[10px] font-black uppercase tracking-widest text-zinc-400">
                  {member.contribution}
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
