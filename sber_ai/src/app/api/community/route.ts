import { NextResponse } from "next/server";
import { z } from "zod";
import Logger from "@/lib/logger";

const CommunityPostSchema = z.object({
  id: z.string(),
  user: z.string(),
  text: z.string(),
  time: z.string(),
  likes: z.number(),
  comments: z.number(),
  avatar: z.string(),
});

type CommunityPost = z.infer<typeof CommunityPostSchema>;

const mockPosts: CommunityPost[] = [
  { id: "1", user: "Егор", text: "Ребята, кто разобрался с XPAD? Как подключить API к симулятору?", time: "2ч назад", likes: 12, comments: 4, avatar: "E" },
  { id: "2", user: "Анна", text: "Вчера закончила курс по LLM. Наставник очень помог с пониманием токенизации.", time: "5ч назад", likes: 24, comments: 2, avatar: "A" },
  { id: "3", user: "Команда проекта", text: "Обновили инфраструктуру наставника: локальная LLM, стабильный fallback и новые сценарии обучения.", time: "10ч назад", likes: 156, comments: 18, avatar: "S" },
];

export async function GET() {
  try {
    Logger.info("Fetching community posts from mock API");
    
    // Simulate DB delay
    await new Promise((resolve) => setTimeout(resolve, 500));
    
    return NextResponse.json({ success: true, data: mockPosts });
  } catch (error) {
    Logger.error("Failed to fetch community posts", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error", message: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const validatedBody = CommunityPostSchema.omit({ id: true, time: true, likes: true, comments: true }).parse(body);
    
    Logger.info("Creating new community post", validatedBody);
    
    const newPost: CommunityPost = {
      id: Math.random().toString(36).substring(7),
      time: "Только что",
      likes: 0,
      comments: 0,
      ...validatedBody,
    };
    
    // In a real app, save to DB here
    mockPosts.unshift(newPost);
    
    return NextResponse.json({ success: true, data: newPost });
  } catch (error) {
    if (error instanceof z.ZodError) {
      Logger.warn("Invalid community post data", error.issues);
      return NextResponse.json({ success: false, error: "Bad Request", details: error.issues }, { status: 400 });
    }
    
    Logger.error("Failed to create community post", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
