import { NextResponse } from "next/server";
import { z } from "zod";
import Logger from "@/lib/logger";
import { khpetEvents, type KhpetRole, type KhpetEvent } from "../store";

const CreateEventSchema = z.object({
  title: z.string().min(1),
  startsAt: z.string().min(1),
  location: z.string().min(1),
  role: z.enum(["student", "teacher", "curator"]),
});

export async function GET() {
  return NextResponse.json({ success: true, data: khpetEvents });
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = CreateEventSchema.parse(body);
    const role: KhpetRole = parsed.role;
    if (role !== "teacher" && role !== "curator") {
      return NextResponse.json({ success: false, error: "Forbidden" }, { status: 403 });
    }

    const event: KhpetEvent = {
      id: Math.random().toString(36).slice(2),
      title: parsed.title,
      startsAt: parsed.startsAt,
      location: parsed.location,
      createdAt: Date.now(),
    };
    khpetEvents.unshift(event);
    Logger.info("Khpet Pro event created", { id: event.id, by: role });
    return NextResponse.json({ success: true, data: event }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ success: false, error: "Bad Request", details: error.issues }, { status: 400 });
    }
    Logger.error("Khpet Pro event creation failed", error);
    return NextResponse.json({ success: false, error: "Internal Server Error" }, { status: 500 });
  }
}
