export type KhpetRole = "student" | "teacher" | "curator";

export type KhpetPostStatus = "approved" | "pending";

export interface KhpetPost {
  id: string;
  user: string;
  text: string;
  time: string;
  likes: number;
  comments: number;
  avatar: string;
  status: KhpetPostStatus;
  createdAt: number;
}

export interface KhpetEvent {
  id: string;
  title: string;
  startsAt: string;
  location: string;
  createdAt: number;
}

export const khpetPostsApproved: KhpetPost[] = [
  {
    id: "k1",
    user: "Куратор",
    text: "Добро пожаловать в Khpet Pro. Здесь публикуются материалы и расписание занятий для закрытой группы.",
    time: "сегодня",
    likes: 8,
    comments: 0,
    avatar: "K",
    status: "approved",
    createdAt: Date.now() - 1000 * 60 * 60,
  },
];

export const khpetPostsPending: KhpetPost[] = [];

export const khpetEvents: KhpetEvent[] = [
  {
    id: "e1",
    title: "Практика: Linux server hardening",
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    location: "Ауд. 312 / Online",
    createdAt: Date.now() - 1000 * 60 * 20,
  },
  {
    id: "e2",
    title: "Лабораторная: Web Security",
    startsAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(),
    location: "Online",
    createdAt: Date.now() - 1000 * 60 * 10,
  },
];

