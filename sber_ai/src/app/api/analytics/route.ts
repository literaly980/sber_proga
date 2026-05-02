import { NextResponse } from "next/server";
import Logger from "@/lib/logger";

export async function POST(req: Request) {
  try {
    const bodyText = await req.text();
    const body = JSON.parse(bodyText) as unknown;
    Logger.info("analytics_event", body);
    return NextResponse.json({ success: true });
  } catch (e) {
    Logger.error("analytics_event_failed", e);
    return NextResponse.json({ success: false }, { status: 200 });
  }
}

