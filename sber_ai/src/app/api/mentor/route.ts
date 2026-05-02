import { NextResponse } from "next/server";
import { z } from "zod";
import Logger from "@/lib/logger";

const MentorMessageSchema = z.object({
  message: z.string().min(1),
  context: z.string().optional(),
});

type CacheEntry = { value: string; expiresAt: number };
const responseCache = new Map<string, CacheEntry>();

function cacheKey(input: string) {
  return input.slice(-1200);
}

function getCached(prompt: string) {
  const key = cacheKey(prompt);
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  return entry.value;
}

function setCached(prompt: string, value: string) {
  const key = cacheKey(prompt);
  responseCache.set(key, { value, expiresAt: Date.now() + 60_000 });
  if (responseCache.size > 200) {
    const firstKey = responseCache.keys().next().value as string | undefined;
    if (firstKey) responseCache.delete(firstKey);
  }
}

async function sleep(ms: number) {
  await new Promise((r) => setTimeout(r, ms));
}

function extractOpenAiText(json: unknown): string | null {
  if (!json || typeof json !== "object") return null;
  const choices = (json as Record<string, unknown>).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;
  const first = choices[0];
  if (!first || typeof first !== "object") return null;
  const message = (first as Record<string, unknown>).message;
  if (!message || typeof message !== "object") return null;
  const content = (message as Record<string, unknown>).content;
  return typeof content === "string" ? content : null;
}

function cleanAssistantText(input: string) {
  const lines = input
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const filtered = lines.filter((l) => {
    if (/^источник\s*:/i.test(l)) return false;
    if (/^контекст\s*:/i.test(l)) return false;
    if (/^https?:\/\//i.test(l)) return false;
    return true;
  });

  const text = filtered.join("\n").trim();
  return text.length > 0 ? text : input.trim();
}

async function callOpenAi(prompt: string): Promise<string> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY is not set");

  const cached = getCached(prompt);
  if (cached) return cached;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
    const trimmedPrompt = prompt.length > 2200 ? prompt.slice(-2200) : prompt;

    let lastError: unknown = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const res = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify({
            model,
            messages: [
              {
                role: "system",
                content:
                  "Ты — ИИ-наставник Сбер Наставник. Отвечай по-русски, ясно и кратко. Не добавляй ссылки/источники без запроса. Если уместно — 3–6 пунктов действий.",
              },
              { role: "user", content: trimmedPrompt },
            ],
            temperature: 0.5,
            max_tokens: 180,
          }),
          signal: controller.signal,
        });

        if (res.ok) {
          const json = (await res.json().catch(() => null)) as unknown;
          const text = extractOpenAiText(json);
          if (typeof text === "string" && text.trim().length > 0) {
            const v = cleanAssistantText(text.trim());
            setCached(prompt, v);
            return v;
          }
          throw new Error("OpenAI response is not recognized");
        }

        const bodyText = await res.text().catch(() => "");
        const retriable = res.status === 429 || (res.status >= 500 && res.status <= 599);
        if (!retriable) {
          throw new Error(`OpenAI error: ${res.status} ${res.statusText} ${bodyText}`);
        }
        lastError = new Error(`OpenAI retriable error: ${res.status} ${res.statusText}`);
        await sleep(200 * (attempt + 1) * (attempt + 1));
      } catch (e) {
        lastError = e;
        await sleep(200 * (attempt + 1) * (attempt + 1));
      }
    }

    throw lastError instanceof Error ? lastError : new Error("OpenAI failed");
  } finally {
    clearTimeout(timeout);
  }
}

async function callLocalLlm(prompt: string): Promise<string> {
  const baseUrl = process.env.LOCAL_LLM_URL;
  if (!baseUrl) {
    throw new Error("LOCAL_LLM_URL is not set");
  }

  const base = baseUrl.replace(/\/$/, "");
  const completionUrl = `${base}/completion`;
  const chatUrl = `${base}/v1/chat/completions`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const trimmedPrompt = prompt.length > 1800 ? prompt.slice(-1800) : prompt;

    const res = await fetch(completionUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ prompt: trimmedPrompt, n_predict: 96, temperature: 0.5 }),
      signal: controller.signal,
    });

    if (!res.ok) {
      if (res.status === 404 || res.status === 405) {
        const chatRes = await fetch(chatUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            model: "local",
            messages: [
              {
                role: "system",
                content:
                  "Ты — ИИ-наставник Сбер Наставник. Отвечай по-русски, коротко и по делу. Не добавляй ссылки/источники без запроса.",
              },
              { role: "user", content: trimmedPrompt },
            ],
            temperature: 0.5,
            max_tokens: 180,
          }),
          signal: controller.signal,
        });

        if (!chatRes.ok) {
          const bodyText = await chatRes.text().catch(() => "");
          throw new Error(`Local LLM error: ${chatRes.status} ${chatRes.statusText} ${bodyText}`);
        }

        const json = (await chatRes.json().catch(() => null)) as unknown;
        const text = extractOpenAiText(json);
        if (text && text.trim().length > 0) return cleanAssistantText(text.trim());
        throw new Error("Local LLM response is not recognized");
      }
      const bodyText = await res.text().catch(() => "");
      throw new Error(`Local LLM error: ${res.status} ${res.statusText} ${bodyText}`);
    }

    const data = (await res.json().catch(() => null)) as unknown;
    if (data && typeof data === "object") {
      const anyData = data as Record<string, unknown>;
      if (typeof anyData.content === "string" && anyData.content.trim().length > 0) return cleanAssistantText(anyData.content.trim());
      if (Array.isArray(anyData.choices)) {
        const first = anyData.choices[0];
        if (first && typeof first === "object") {
          const text = (first as Record<string, unknown>).text;
          if (typeof text === "string") return cleanAssistantText(text.trim());
        }
      }
      if (typeof anyData.response === "string" && anyData.response.trim().length > 0) return cleanAssistantText(anyData.response.trim());
    }

    throw new Error("Local LLM response is not recognized");
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(req: Request) {
  try {
    const bodyText = await req.text();
    let body: unknown;
    try {
      body = JSON.parse(bodyText.replace(/^\uFEFF/, ""));
    } catch {
      Logger.warn("Invalid JSON in mentor request", { bodyText: bodyText.slice(0, 200) });
      return NextResponse.json({ success: false, error: "Bad Request" }, { status: 400 });
    }

    const validatedBody = MentorMessageSchema.parse(body);
    
    Logger.info("Received message for AI Mentor", validatedBody);

    const system =
      "Ты — ИИ-наставник Сбер Наставник. Отвечай по-русски, кратко и по делу. Не добавляй ссылки/источники без запроса. Давай практические шаги и уточняй контекст.";
    const context = validatedBody.context ? `Контекст: ${validatedBody.context}\n` : "";
    const prompt = `${system}\n${context}Вопрос студента: ${validatedBody.message}\nОтвет наставника:`;

    let response: string | null = null;

    if (process.env.OPENAI_API_KEY) {
      try {
        response = await callOpenAi(prompt);
      } catch (e) {
        Logger.error("OpenAI call failed, falling back", e);
      }
    }

    if (process.env.LOCAL_LLM_URL) {
      try {
        response = response ?? (await callLocalLlm(prompt));
      } catch (e) {
        Logger.error("Local LLM call failed, falling back to built-in logic", e);
      }
    }

    if (!response) {
      let fallback = "Привет! Я твой ИИ-наставник. Чем я могу помочь тебе сегодня в изучении ИИ и разработки?";
      const lowerMessage = validatedBody.message.toLowerCase();
      if (lowerMessage.includes("xpad") || lowerMessage.includes("симулятор")) {
        fallback = "XPAD — это платформа симуляций. Открой симулятор, повтори шаги задания и напиши мне, что получилось.";
      } else if (lowerMessage.includes("нейрон") || lowerMessage.includes("сеть")) {
        fallback = "Давай начнем с базового: входы → веса → сумма → функция активации. Хочешь пример на одном нейроне и градиентном спуске?";
      } else if (lowerMessage.includes("готов") || lowerMessage.includes("тест")) {
        fallback = "Отлично! Первый вопрос: что такое градиентный спуск и какую функцию он минимизирует?";
      }
      response = fallback;
    }

    Logger.info("Generated AI Mentor response", { response });

    return NextResponse.json({ success: true, response });
  } catch (error) {
    if (error instanceof z.ZodError) {
      Logger.warn("Invalid mentor message data", error.issues);
      return NextResponse.json({ success: false, error: "Bad Request", details: error.issues }, { status: 400 });
    }
    
    Logger.error("Failed to generate AI Mentor response", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
