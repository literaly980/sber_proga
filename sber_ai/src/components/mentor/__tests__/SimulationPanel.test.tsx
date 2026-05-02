import { render, screen, fireEvent, act } from "@testing-library/react";
import { SimulationPanel } from "../SimulationPanel";
import { expect, test, vi } from "vitest";
import type { ReactNode } from "react";

// Mock framer-motion
vi.mock("framer-motion", () => ({
  motion: {
    div: ({ children, ...props }: { children: ReactNode } & Record<string, unknown>) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

test("renders SimulationPanel with default physics simulation", () => {
  render(<SimulationPanel />);
  expect(screen.getByText(/Гравитация/i)).toBeInTheDocument();
  expect(screen.getByText(/Масса:/i)).toBeInTheDocument();
});

test("switches between simulations", () => {
  render(<SimulationPanel />);
  
  const chemistryBtn = screen.getByText(/Химия/i);
  fireEvent.click(chemistryBtn);
  expect(screen.getByText(/Синтез/i)).toBeInTheDocument();
  
  const aiBtn = screen.getByText(/ИИ/i);
  fireEvent.click(aiBtn);
  expect(screen.getByText(/Нейрон/i)).toBeInTheDocument();
});

test("physics simulation slider updates mass", () => {
  render(<SimulationPanel />);
  const slider = screen.getByRole("slider");
  fireEvent.change(slider, { target: { value: "100" } });
  expect(screen.getByText(/100 кг/i)).toBeInTheDocument();
});

test("chemistry simulation reaction", async () => {
  vi.useFakeTimers();
  render(<SimulationPanel />);
  
  const chemistryBtn = screen.getByText(/Химия/i);
  fireEvent.click(chemistryBtn);
  
  const mixBtn = screen.getByText(/Смешать/i);
  fireEvent.click(mixBtn);
  
  expect(screen.getByText(/Реакция.../i)).toBeInTheDocument();
  
  act(() => {
    vi.advanceTimersByTime(2000);
  });
  
  expect(screen.queryByText(/Реакция.../i)).not.toBeInTheDocument();
  vi.useRealTimers();
});

test("ai simulation slider updates input", () => {
  render(<SimulationPanel />);
  const aiBtn = screen.getByText(/ИИ/i);
  fireEvent.click(aiBtn);
  
  const slider = screen.getByRole("slider");
  fireEvent.change(slider, { target: { value: "2.5" } });
  // Use getAllByText and check if at least one matches or be more specific
  const values = screen.getAllByText(/2.5/i);
  expect(values.length).toBeGreaterThan(0);
});

test("reset button resets all states", () => {
  render(<SimulationPanel />);
  
  // Change physics mass
  const slider = screen.getByRole("slider");
  fireEvent.change(slider, { target: { value: "150" } });
  expect(screen.getByText(/150 кг/i)).toBeInTheDocument();
  
  // Reset
  const resetBtn = screen.getByRole("button", { name: "" }); // The one with RefreshCw
  fireEvent.click(resetBtn);
  
  expect(screen.getByText(/50 кг/i)).toBeInTheDocument();
});
