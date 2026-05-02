import { NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";

export const runtime = "nodejs";

const ALLOWED_DIRS = new Set(["i", "artur", "vlad", "mr-robot"]);
const ALLOWED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const dir = url.searchParams.get("dir")?.trim() ?? "";
    if (!ALLOWED_DIRS.has(dir)) {
      return NextResponse.json({ success: false, error: "Bad Request" }, { status: 400 });
    }

    const projectRoot = process.cwd();
    const dirAbs = path.join(projectRoot, "public", "avatars", dir);
    const entries = await fs.promises.readdir(dirAbs, { withFileTypes: true });
    const files = entries
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .filter((name) => ALLOWED_EXT.has(path.extname(name).toLowerCase()));

    if (files.length === 0) {
      return NextResponse.json({ success: true, src: "/avatars/fallback.svg" });
    }

    let bestFile = files[0];
    let bestMtime = -1;
    for (const name of files) {
      const stat = await fs.promises.stat(path.join(dirAbs, name));
      if (stat.mtimeMs > bestMtime) {
        bestMtime = stat.mtimeMs;
        bestFile = name;
      }
    }

    return NextResponse.json({ success: true, src: `/avatars/${dir}/${bestFile}` });
  } catch {
    return NextResponse.json({ success: true, src: "/avatars/fallback.svg" });
  }
}

