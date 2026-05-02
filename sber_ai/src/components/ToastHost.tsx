"use client";

import { useEffect, useState } from "react";
import { subscribeToToasts, type ToastMessage } from "@/lib/toast";

export function ToastHost() {
  const [items, setItems] = useState<ToastMessage[]>([]);

  useEffect(() => {
    return subscribeToToasts((msg) => {
      setItems((prev) => [...prev, msg].slice(-5));
      setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== msg.id));
      }, 3500);
    });
  }, []);

  return (
    <div className="fixed z-[80] right-4 bottom-4 space-y-3 w-[min(420px,calc(100vw-32px))]">
      {items.map((t) => (
        <div
          key={t.id}
          className={
            t.kind === "success"
              ? "glass-card p-4 border border-sber-green/30"
              : t.kind === "error"
                ? "glass-card p-4 border border-red-500/30"
                : "glass-card p-4 border border-zinc-200 dark:border-zinc-800"
          }
        >
          <div className="text-sm font-black text-zinc-900 dark:text-white">{t.title}</div>
          {t.description && <div className="text-xs text-zinc-500 mt-1">{t.description}</div>}
        </div>
      ))}
    </div>
  );
}

