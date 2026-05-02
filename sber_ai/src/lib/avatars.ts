export type AvatarTag = "mr-robot" | "medvedev" | "artur" | "vlad";

export interface AvatarAsset {
  id: string;
  tag: AvatarTag;
  src: string;
  alt: string;
}

export const avatarAssets: AvatarAsset[] = [
  { id: "mr-robot-01", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-01.svg", alt: "Mr Robot avatar 01" },
  { id: "mr-robot-02", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-02.svg", alt: "Mr Robot avatar 02" },
  { id: "mr-robot-03", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-03.svg", alt: "Mr Robot avatar 03" },
  { id: "mr-robot-04", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-04.svg", alt: "Mr Robot avatar 04" },
  { id: "mr-robot-05", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-05.svg", alt: "Mr Robot avatar 05" },
  { id: "mr-robot-06", tag: "mr-robot", src: "/avatars/mr-robot/mr-robot-06.svg", alt: "Mr Robot avatar 06" },
  { id: "medvedev-01", tag: "medvedev", src: "/avatars/i/photo_2026-04-02_08-17-36.jpg", alt: "Medvedev avatar" },
  { id: "artur-01", tag: "artur", src: "/avatars/artur/1.jpg", alt: "Artur avatar" },
  { id: "vlad-01", tag: "vlad", src: "/avatars/vlad/869e128e389b51921b3debe889b783d6.jpg", alt: "Vlad avatar" },
];

export function listAvatarsByTag(tag: AvatarTag): AvatarAsset[] {
  return avatarAssets.filter((a) => a.tag === tag);
}

function hashString(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

export function pickAvatarSrc(tag: AvatarTag, seed: string): string {
  const list = listAvatarsByTag(tag);
  if (list.length === 0) return "/avatars/fallback.svg";
  const idx = hashString(seed) % list.length;
  return list[idx].src;
}
