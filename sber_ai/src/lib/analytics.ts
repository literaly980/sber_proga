"use client";

type AnalyticsEventName =
  | "mentor_cta_click"
  | "mentor_nav_click"
  | "ab_exposure"
  | "community_post_publish"
  | "community_post_error"
  | "achievement_unlocked";

export function track(name: AnalyticsEventName, props: Record<string, unknown> = {}) {
  try {
    const payload = {
      name,
      props,
      ts: Date.now(),
      path: typeof window !== "undefined" ? window.location.pathname : "",
    };

    const key = "sber_mentor_analytics_queue";
    const existing = JSON.parse(localStorage.getItem(key) ?? "[]") as unknown[];
    localStorage.setItem(key, JSON.stringify([...existing, payload].slice(-200)));

    const body = JSON.stringify(payload);
    if (navigator.sendBeacon) {
      navigator.sendBeacon("/api/analytics", body);
      return;
    }
    fetch("/api/analytics", { method: "POST", headers: { "Content-Type": "application/json" }, body }).catch(
      () => undefined
    );
  } catch {
    // ignore
  }
}

