import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const avatarsDir = path.join(root, "public", "avatars", "mr-robot");
const outFile = path.join(root, "src", "lib", "avatars.ts");

function listSvgFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((f) => f.toLowerCase().endsWith(".svg"))
    .sort((a, b) => a.localeCompare(b));
}

const files = listSvgFiles(avatarsDir);
if (files.length === 0) {
  console.log("No svg avatars found in", avatarsDir);
  process.exit(0);
}

const lines = [];
lines.push('export type AvatarTag = "mr-robot";');
lines.push("");
lines.push("export interface AvatarAsset {");
lines.push("  id: string;");
lines.push("  tag: AvatarTag;");
lines.push("  src: string;");
lines.push("  alt: string;");
lines.push("}");
lines.push("");
lines.push("export const avatarAssets: AvatarAsset[] = [");

for (const file of files) {
  const id = file.replace(/\.svg$/i, "");
  const src = `/avatars/mr-robot/${file}`;
  lines.push(`  { id: ${JSON.stringify(id)}, tag: "mr-robot", src: ${JSON.stringify(src)}, alt: "Mr Robot avatar" },`);
}

lines.push("];\n");
lines.push("export function listAvatarsByTag(tag) {\n  return avatarAssets.filter((a) => a.tag === tag);\n}\n");
lines.push("function hashString(input) {\n  let hash = 2166136261;\n  for (let i = 0; i < input.length; i += 1) {\n    hash ^= input.charCodeAt(i);\n    hash = Math.imul(hash, 16777619);\n  }\n  return Math.abs(hash);\n}\n");
lines.push("export function pickAvatarSrc(tag, seed) {\n  const list = listAvatarsByTag(tag);\n  if (list.length === 0) return \"/avatars/fallback.svg\";\n  const idx = hashString(seed) % list.length;\n  return list[idx].src;\n}\n");

fs.writeFileSync(outFile, lines.join("\n"), "utf8");
console.log("Updated", outFile);

