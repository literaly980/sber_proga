"use client";

export type NotificationItem = {
  id: string;
  title: string;
  desc: string;
  createdAt: number;
  read: boolean;
};

const KEY = "sber_mentor_notifications_v1";

export function getNotifications(): NotificationItem[] {
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as NotificationItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveNotifications(items: NotificationItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // ignore
  }
}

export function addNotification(title: string, desc: string) {
  const list = getNotifications();
  const next: NotificationItem = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
    title,
    desc,
    createdAt: Date.now(),
    read: false,
  };
  saveNotifications([next, ...list]);
}

export function markAllRead() {
  const list = getNotifications();
  saveNotifications(list.map((n) => ({ ...n, read: true })));
}

export function countUnread(items: NotificationItem[]) {
  return items.filter((n) => !n.read).length;
}

