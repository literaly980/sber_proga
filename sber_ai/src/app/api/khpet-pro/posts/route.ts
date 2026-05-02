import { NextResponse } from "next/server";
import { z } from "zod";
import Logger from "@/lib/logger";
import { khpetPostsApproved, khpetPostsPending, type KhpetRole, type KhpetPost } from "../store";

const CreatePostSchema = z.object({
  user: z.string().min(1),
  text: z.string().min(1),
  avatar: z.string().min(1).max(2),
  role: z.enum(["student", "teacher", "curator"]).optional(),
});

export async function GET(req: Request) {
  const roleHeader = req.headers.get("x-role") as KhpetRole | null;
  const role: KhpetRole = roleHeader === "teacher" || roleHeader === "curator" ? roleHeader : "student";
  const pending = role === "student" ? [] : khpetPostsPending;
  return NextResponse.json({ success: true, data: { approved: khpetPostsApproved, pending } });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreatePostSchema.parse(body);
    const role: KhpetRole = parsed.role === "teacher" || parsed.role === "curator" ? parsed.role : "student";

    const post: KhpetPost = {
      id: Math.random().toString(36).slice(2),
      user: parsed.user,
      text: parsed.text,
      time: "только что",
      likes: 0,
      comments: 0,
      avatar: parsed.avatar,
      status: role === "student" ? "pending" : "approved",
      createdAt: Date.now(),
    };

    if (post.status === "approved") {
      khpetPostsApproved.unshift(post);
    } else {
      khpetPostsPending.unshift(post);
    }

    Logger.info("Khpet Pro post created", { id: post.id, status: post.status, user: post.user });
    return NextResponse.json({ success: true, data: post }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: "Bad Request", details: error.issues }, { status: 400 });
    }
    Logger.error("Khpet Pro post creation failed", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
