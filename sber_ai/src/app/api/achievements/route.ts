import { NextResponse } from "next/server";
import Logger from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const json = (await req.json().catch(() => null)) as unknown;
    Logger.info("achievements_sync", json);
    return NextResponse.json({ success: true });
  } catch (e) {
    Logger.error("achievements_sync_failed", e);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

