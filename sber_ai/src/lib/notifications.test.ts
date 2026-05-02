import { beforeEach, describe, expect, it } from "vitest";
import { addNotification, countUnread, getNotifications, markAllRead } from "./notifications";

describe("notifications", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds notifications and counts unread", () => {
    addNotification("A", "B");
    addNotification("C", "D");
    const items = getNotifications();
    expect(items.length).toBe(2);
    expect(countUnread(items)).toBe(2);
  });

  it("marks all as read", () => {
    addNotification("A", "B");
    markAllRead();
    const items = getNotifications();
    expect(countUnread(items)).toBe(0);
  });
});

