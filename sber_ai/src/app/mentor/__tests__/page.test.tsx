import { render, screen } from "@testing-library/react";
import MentorPage from "../page";
import { expect, test, vi } from "vitest";
import type { ReactNode } from "react";

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => <div {...props}>{children}</div>,
    header: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => <header {...props}>{children}</header>,
    h1: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => <h1 {...props}>{children}</h1>,
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
  usePathname: () => "/mentor",
}));

// Mock child components to simplify
vi.mock("@/components/mentor/ChatWindow", () => ({
  ChatWindow: () => <div data-testid="chat-window">Chat Window</div>,
}));

vi.mock("@/components/mentor/SimulationPanel", () => ({
  SimulationPanel: () => <div data-testid="simulation-panel">Simulation Panel</div>,
}));

// Mock API and Logger
vi.mock("@/lib/api", () => ({
  api: {
    community: {
      getPosts: vi.fn().mockResolvedValue({ success: true, data: [] }),
    },
    mentor: {
      sendMessage: vi.fn().mockResolvedValue({ success: true, response: "Test" }),
    },
  },
}));

vi.mock("@/lib/logger", () => ({
  default: {
    info: vi.fn(),
    error: vi.fn(),
    warn: vi.fn(),
    debug: vi.fn(),
  },
}));

test("renders mentor page layout", async () => {
  render(<MentorPage />);
  // Wait for mounting
  const mentorTitle = await screen.findByTestId("mentor-title");
  expect(mentorTitle).toBeInTheDocument();
  expect(mentorTitle.textContent).toContain('Наставник');
  expect(screen.getByTestId("chat-window")).toBeInTheDocument();
  expect(screen.getByTestId("simulation-panel")).toBeInTheDocument();
});

test("renders sidebar items", async () => {
  render(<MentorPage />);
  // Wait for mounting
  const mentorElements = await screen.findAllByText(/Наставник/i);
  expect(mentorElements.length).toBeGreaterThan(0);
  expect(screen.getByText(/Курсы/i)).toBeInTheDocument();
  expect(screen.getByText(/Достижения/i)).toBeInTheDocument();
  expect(screen.getByText(/Выйти/i)).toBeInTheDocument();
});
