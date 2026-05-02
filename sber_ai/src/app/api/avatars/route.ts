import { NextResponse } from "next/server";
import { avatarAssets } from "@/lib/avatars";

export async function GET() {
  return NextResponse.json({ success: true, data: avatarAssets });
}

