import fs from "node:fs";
import path from "node:path";

const ALLOWED_EXT = new Set([".png", ".jpg", ".jpeg", ".webp", ".svg"]);

export async function getLatestAvatarSrcFromPublicDir(
  publicSubdir: string,
  fallbackSrc = "/avatars/fallback.svg"
): Promise<string> {
  try {
    const projectRoot = process.cwd();
    const dirAbs = path.join(projectRoot, "public", "avatars", publicSubdir);
    const entries = await fs.promises.readdir(dirAbs, { withFileTypes: true });

    const files = entries
      .filter((e) => e.isFile())
      .map((e) => e.name)
      .filter((name) => ALLOWED_EXT.has(path.extname(name).toLowerCase()));

    if (files.length === 0) return fallbackSrc;

    let bestFile = files[0];
    let bestMtime = -1;
    for (const name of files) {
      const stat = await fs.promises.stat(path.join(dirAbs, name));
      if (stat.mtimeMs > bestMtime) {
        bestMtime = stat.mtimeMs;
        bestFile = name;
      }
    }

    return `/avatars/${publicSubdir}/${bestFile}`;
  } catch {
    return fallbackSrc;
  }
}

