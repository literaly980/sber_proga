export type DemoMessageRow = {
  id: string;
  body: string;
  is_read: boolean;
  created_at: string;
};

const STORAGE_KEY = "sber_demo_messages_v1";

function seedMessages(): DemoMessageRow[] {
  const now = Date.now();
  const items: DemoMessageRow[] = [];
  for (let i = 0; i < 120; i += 1) {
    const ts = new Date(now - i * 60 * 60 * 1000).toISOString();
    const n = 120 - i;
    items.push({
      id: `demo-${n}`,
      is_read: i % 3 === 0,
      created_at: ts,
      body:
        i % 5 === 0
          ? `Задание ${n}: объясни, что такое функция потерь и как её минимизируют.`
          : i % 5 === 1
            ? `Сообщение ${n}: что такое токены и почему важен лимит контекста?`
            : i % 5 === 2
              ? `Напоминание ${n}: пройди лабораторную по градиентному спуску и зафиксируй результат.`
              : i % 5 === 3
                ? `Вопрос ${n}: в чём разница supervised и unsupervised обучения?`
                : `Идея ${n}: попробуй улучшить промпт и сравни ответы наставника.`,
    });
  }
  return items;
}

export function getDemoMessages(): DemoMessageRow[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as DemoMessageRow[];
    }
  } catch {
    
  }

  const seeded = seedMessages();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
  } catch {
    
  }
  return seeded;
}

export function clearDemoMessages() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    
  }
}

export function filterDemoMessages(
  all: DemoMessageRow[],
  opts: { q: string; unread: boolean; from: string; to: string }
) {
  const needle = opts.q.trim().toLowerCase();
  const fromTs = opts.from ? new Date(opts.from).getTime() : null;
  const toTs = opts.to ? new Date(opts.to).getTime() : null;

  return all.filter((m) => {
    if (opts.unread && m.is_read) return false;
    if (needle.length > 0 && !m.body.toLowerCase().includes(needle)) return false;
    const t = new Date(m.created_at).getTime();
    if (fromTs !== null && t < fromTs) return false;
    if (toTs !== null) {
      const end = toTs + 24 * 60 * 60 * 1000 - 1;
      if (t > end) return false;
    }
    return true;
  });
}

