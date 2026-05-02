import { render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  usePathname: () => "/team",
}));

vi.mock("next/image", () => ({
  default: ({ alt, ...props }: { alt: string } & Record<string, unknown>) => <img alt={alt} {...props} />,
}));

// Mock child components
vi.mock("@/components/Navigation", () => ({
  default: () => <div data-testid="navigation">Navigation</div>,
}));

// Mock lucide-react
vi.mock("lucide-react", () => ({
  Users: () => <div data-testid="icon-users" />,
  Github: () => <div data-testid="icon-github" />,
  Mail: () => <div data-testid="icon-mail" />,
  Globe: () => <div data-testid="icon-globe" />,
  Award: () => <div data-testid="icon-award" />,
  Crown: () => <div data-testid="icon-crown" />,
  Bot: () => <div data-testid="icon-bot" />,
  Home: () => <div data-testid="icon-home" />,
  MessageSquare: () => <div data-testid="icon-message" />,
  Info: () => <div data-testid="icon-info" />,
  LayoutDashboard: () => <div data-testid="icon-dashboard" />,
}));

import TeamPage from "../page";

test("renders team page", () => {
  render(<TeamPage />);
  expect(screen.getByText(/Наша/i)).toBeInTheDocument();
  expect(screen.getByText(/команда/i)).toBeInTheDocument();
});
