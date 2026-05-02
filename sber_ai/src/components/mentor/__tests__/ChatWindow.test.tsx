import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { ChatWindow } from "../ChatWindow";
import { expect, test, vi } from "vitest";
import type { ReactNode } from "react";

// Mock framer-motion to avoid animation issues in tests
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

// Mock API and Logger
vi.mock("@/lib/api", () => ({
  api: {
    mentor: {
      sendMessage: vi.fn().mockResolvedValue({ success: true, response: "Это тестовый ответ наставника" }),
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

test("renders initial AI message", () => {
  render(<ChatWindow />);
  const initialMessage = screen.getByText(/Привет! Я твой AI-наставник/i);
  expect(initialMessage).toBeInTheDocument();
});

test("renders input field", () => {
  render(<ChatWindow />);
  const input = screen.getByPlaceholderText(/Задай вопрос наставнику/i);
  expect(input).toBeInTheDocument();
});

test("can send a message and receive a response from API", async () => {
  render(<ChatWindow />);
  
  const input = screen.getByPlaceholderText(/Задай вопрос наставнику/i);
  
  fireEvent.change(input, { target: { value: "Расскажи про ИИ" } });
  
  // Submit via Enter key
  fireEvent.keyDown(input, { key: "Enter", code: "Enter" });

  expect(screen.getByText(/Расскажи про ИИ/i)).toBeInTheDocument();
  
  // Wait for AI response from API
  await waitFor(() => {
    expect(screen.getByText(/Это тестовый ответ наставника/i)).toBeInTheDocument();
  });
});

test("can clear chat", async () => {
  render(<ChatWindow />);
  
  const input = screen.getByPlaceholderText(/Задай вопрос наставнику/i);
  fireEvent.change(input, { target: { value: "Тестовое сообщение" } });
  fireEvent.keyDown(input, { key: "Enter", code: "Enter" });
  
  await waitFor(() => {
    expect(screen.getByText(/Тестовое сообщение/i)).toBeInTheDocument();
  });
  
  const clearBtn = screen.getByTitle(/Очистить чат/i);
  fireEvent.click(clearBtn);
  
  expect(screen.queryByText(/Тестовое сообщение/i)).not.toBeInTheDocument();
  expect(screen.getByText(/Привет! Я твой AI-наставник/i)).toBeInTheDocument();
});
