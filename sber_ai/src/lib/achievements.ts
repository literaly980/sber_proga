"use client";

import { toast } from "@/lib/toast";
import { playAchievementSound } from "@/lib/sound";
import { addNotification } from "@/lib/notifications";

export type AchievementId = "first_message" | "first_course" | "first_post";

export type AchievementState = {
  unlocked: Record<AchievementId, boolean>;
};

const STORAGE_KEY = "sber_mentor_achievements_v1";

export function getAchievementState(): AchievementState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { unlocked: { first_message: false, first_course: false, first_post: false } };
    const parsed = JSON.parse(raw) as AchievementState;
    return {
      unlocked: {
        first_message: Boolean(parsed?.unlocked?.first_message),
        first_course: Boolean(parsed?.unlocked?.first_course),
        first_post: Boolean(parsed?.unlocked?.first_post),
      },
    };
  } catch {
    return { unlocked: { first_message: false, first_course: false, first_post: false } };
  }
}

export async function syncAchievements(state: AchievementState) {
  try {
    await fetch("/api/achievements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(state),
    });
  } catch {
    // ignore
  }
}

export async function unlockAchievement(id: AchievementId) {
  const state = getAchievementState();
  if (state.unlocked[id]) return state;

  state.unlocked[id] = true;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }

  const title =
    id === "first_message"
      ? "Достижение: Первый диалог"
      : id === "first_course"
        ? "Достижение: Первый сертификат"
        : "Достижение: Первый пост";

  toast("success", title, "Прогресс сохранён и будет синхронизирован.");
  addNotification(title, "Новый статус достижений обновлён.");
  try {
    const raw = localStorage.getItem("sber_user_settings_v1");
    const settings = raw ? (JSON.parse(raw) as unknown) : null;
    const notificationsEnabled =
      !(settings && typeof settings === "object" && (settings as Record<string, unknown>).notifications === false);
    if (notificationsEnabled) {
      playAchievementSound();
    }
  } catch {
    playAchievementSound();
  }
  await syncAchievements(state);
  return state;
}
