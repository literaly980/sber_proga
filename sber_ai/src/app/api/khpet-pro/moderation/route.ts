import { NextResponse } from "next/server";
import { z } from "zod";
import Logger from "@/lib/logger";
import { khpetPostsApproved, khpetPostsPending, type KhpetRole } from "../store";

const ModerationSchema = z.object({
  action: z.enum(["approve", "delete"]),
  postId: z.string().min(1),
  role: z.enum(["student", "teacher", "curator"]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ModerationSchema.parse(body);
    const role: KhpetRole = parsed.role;
    if (role !== "teacher" && role !== "curator") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    if (parsed.action === "approve") {
      const idx = khpetPostsPending.findIndex((p) => p.id === parsed.postId);
      if (idx === -1) return NextResponse.json({ success: false, error: "Not Found" }, { status: 404 });
      const post = khpetPostsPending.splice(idx, 1)[0];
      post.status = "approved";
      khpetPostsApproved.unshift(post);
      Logger.info("Khpet Pro post approved", { postId: parsed.postId, by: role });
      return NextResponse.json({ success: true });
    }

    const pendingIdx = khpetPostsPending.findIndex((p) => p.id === parsed.postId);
    if (pendingIdx !== -1) {
      khpetPostsPending.splice(pendingIdx, 1);
      Logger.info("Khpet Pro pending post deleted", { postId: parsed.postId, by: role });
      return NextResponse.json({ success: true });
    }

    const approvedIdx = khpetPostsApproved.findIndex((p) => p.id === parsed.postId);
    if (approvedIdx !== -1) {
      khpetPostsApproved.splice(approvedIdx, 1);
      Logger.info("Khpet Pro approved post deleted", { postId: parsed.postId, by: role });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Not Found" }, { status: 404 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: "Bad Request", details: error.issues }, { status: 400 });
    }
    Logger.error("Khpet Pro moderation failed", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
