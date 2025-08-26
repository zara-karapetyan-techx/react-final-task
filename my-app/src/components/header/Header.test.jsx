import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";

jest.mock("./Header.css", () => ({}), { virtual: true });

jest.mock("lucide-react", () => ({
  Brain: () => <svg data-testid="brain-icon" />,
}));

jest.mock("../ui/button/Button", () => ({
  __esModule: true,
  default: ({ children, onClick, ...rest }) => (
    <button onClick={onClick} {...rest}>
      {children}
    </button>
  ),
}));

const mockAuth = {
  user: null,
  logout: jest.fn(),
};
jest.mock("../../context/AuthContext", () => ({
  useAuth: () => mockAuth,
}));

import Header from "./Header";

const renderWithRouter = (ui) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe("Header", () => {
  beforeEach(() => {
    mockAuth.user = null;
    mockAuth.logout = jest.fn();
  });

  test("renders brand, icon, and Login when logged out; Login triggers onOpenAuth", async () => {
    const onOpenAuth = jest.fn();
    renderWithRouter(<Header onOpenAuth={onOpenAuth} />);

    expect(screen.getByRole("banner")).toBeInTheDocument();

    expect(screen.getByText(/quizmaster pro/i)).toBeInTheDocument();
    expect(screen.getByTestId("brain-icon")).toBeInTheDocument();

    const loginBtn = screen.getByRole("button", { name: /login/i });
    expect(loginBtn).toBeInTheDocument();

    expect(
      screen.queryByRole("link", { name: /browse quizzes/i })
    ).not.toBeInTheDocument();
    expect(screen.queryByText(/welcome,/i)).not.toBeInTheDocument();

    await userEvent.click(loginBtn);
    expect(onOpenAuth).toHaveBeenCalledTimes(1);
  });

  test("renders Browse Quizzes link, welcome message, and Logout when logged in; Logout calls context.logout", async () => {
    mockAuth.user = { name: "Zara" };
    renderWithRouter(<Header />);

    const browse = screen.getByRole("link", { name: /browse quizzes/i });
    expect(browse).toBeInTheDocument();
    expect(browse).toHaveAttribute("href", "/search");

    expect(screen.getByText(/welcome,/i)).toBeInTheDocument();
    expect(screen.getByText(/zara/i)).toBeInTheDocument();

    const logoutBtn = screen.getByRole("button", { name: /logout/i });
    await userEvent.click(logoutBtn);
    expect(mockAuth.logout).toHaveBeenCalledTimes(1);
  });

  test("does not call onOpenAuth when user is logged in (Login hidden)", async () => {
    mockAuth.user = { name: "A" };
    const onOpenAuth = jest.fn();
    renderWithRouter(<Header onOpenAuth={onOpenAuth} />);

    expect(
      screen.queryByRole("button", { name: /login/i })
    ).not.toBeInTheDocument();
    expect(onOpenAuth).not.toHaveBeenCalled();
  });
});
