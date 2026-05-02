"use client";

import { useCallback } from "react";
import { Award } from "lucide-react";

export function CertificateButton({
  productName,
  courseTitle,
  studentName,
  score,
}: {
  productName: string;
  courseTitle: string;
  studentName: string;
  score: number;
}) {
  const download = useCallback(() => {
    const id = `${Math.random().toString(36).slice(2)}-${Date.now().toString(36)}`;
    const date = new Date().toLocaleDateString();

    const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800" viewBox="0 0 1200 800">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#16A34A" stop-opacity="0.18"/>
      <stop offset="1" stop-color="#2563EB" stop-opacity="0.12"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="1200" height="800" rx="64" fill="#0A0A0A"/>
  <rect x="48" y="48" width="1104" height="704" rx="56" fill="url(#g)" stroke="#16A34A" stroke-opacity="0.4" stroke-width="3"/>
  <text x="600" y="170" fill="#F8FAFC" font-family="Inter, system-ui, -apple-system" font-size="44" font-weight="800" text-anchor="middle">Сертификат</text>
  <text x="600" y="220" fill="#A1A1AA" font-family="Inter, system-ui, -apple-system" font-size="16" font-weight="800" letter-spacing="3" text-anchor="middle">${productName.toUpperCase()}</text>

  <text x="600" y="320" fill="#F8FAFC" font-family="Inter, system-ui, -apple-system" font-size="30" font-weight="700" text-anchor="middle">Выдан студенту</text>
  <text x="600" y="370" fill="#16A34A" font-family="Inter, system-ui, -apple-system" font-size="48" font-weight="900" text-anchor="middle">${escapeXml(studentName)}</text>

  <text x="600" y="460" fill="#F8FAFC" font-family="Inter, system-ui, -apple-system" font-size="22" font-weight="700" text-anchor="middle">за успешное прохождение программы</text>
  <text x="600" y="505" fill="#F8FAFC" font-family="Inter, system-ui, -apple-system" font-size="34" font-weight="900" text-anchor="middle">${escapeXml(courseTitle)}</text>

  <text x="120" y="650" fill="#A1A1AA" font-family="Inter, system-ui, -apple-system" font-size="14" font-weight="700">ID: ${id}</text>
  <text x="120" y="675" fill="#A1A1AA" font-family="Inter, system-ui, -apple-system" font-size="14" font-weight="700">Дата: ${date}</text>
  <text x="120" y="700" fill="#A1A1AA" font-family="Inter, system-ui, -apple-system" font-size="14" font-weight="700">Score: ${Math.round(score)}</text>

  <g transform="translate(915 610)">
    <circle cx="0" cy="0" r="52" fill="#16A34A" fill-opacity="0.14" stroke="#16A34A" stroke-opacity="0.5" stroke-width="3"/>
    <path d="M-18 0l12 12 24-28" fill="none" stroke="#16A34A" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
  </g>
</svg>`;

    const blob = new Blob([svg], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${courseTitle.replace(/\s+/g, "-").toLowerCase()}-certificate.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }, [courseTitle, productName, score, studentName]);

  return (
    <button
      onClick={download}
      className="w-full py-3 rounded-2xl sber-gradient-bg text-white text-xs font-black uppercase tracking-widest flex items-center justify-center gap-2"
    >
      <Award size={16} /> Получить сертификат
    </button>
  );
}

function escapeXml(input: string) {
  return input
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&apos;");
}

