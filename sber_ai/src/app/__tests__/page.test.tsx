import { render, screen } from "@testing-library/react";
import Home from "../page";
import { expect, test, vi } from "vitest";
import type { ReactNode } from "react";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

// Mock next/link
vi.mock("next/link", () => ({
  default: ({ children, href, ...props }: { children: ReactNode; href: string } & Record<string, unknown>) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children }: { children: ReactNode }) => <div>{children}</div>,
    h1: ({ children }: { children: ReactNode }) => <h1>{children}</h1>,
    p: ({ children }: { children: ReactNode }) => <p>{children}</p>,
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

test("renders home page hero", () => {
  render(<Home />);
  expect(screen.getAllByText(/Сбер/i).length).toBeGreaterThan(0);
  expect(screen.getAllByText(/Наставник/i).length).toBeGreaterThan(0);
  // Center CTA button
  const ctas = screen.getAllByRole("button", { name: /Запустить наставника/i });
  expect(ctas.length).toBeGreaterThan(0);
});

test("renders features section", () => {
  render(<Home />);
  expect(screen.getByText(/Технологии, которые вдохновляют/i)).toBeInTheDocument();
  expect(screen.getByText(/Адаптивный ИИ/i)).toBeInTheDocument();
  // There are multiple "Интерактив" mentions (one in text, one in title)
  const interactiveElements = screen.getAllByText(/Интерактив/i);
  expect(interactiveElements.length).toBeGreaterThan(0);
});
