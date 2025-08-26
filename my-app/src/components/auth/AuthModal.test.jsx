import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const mockAuth = { login: jest.fn(), signup: jest.fn() };
jest.mock("../../context/AuthContext", () => ({
  useAuth: () => mockAuth,
}));

jest.mock("../ui/button/Button", () => ({
  __esModule: true,
  default: ({ children, onClick, disabled, type = "submit", ...rest }) => (
    <button type={type} disabled={disabled} onClick={onClick} {...rest}>
      {children}
    </button>
  ),
}));

jest.mock("../ui/input/Input", () => ({
  __esModule: true,
  default: ({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder,
    autoComplete,
  }) => (
    <label>
      {label && <span>{label}</span>}
      <input
        aria-label={label || name}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
      />
    </label>
  ),
}));

jest.mock("./AuthModal.css", () => ({}), { virtual: true });

import AuthModal from "./AuthModal";

const renderModal = (props = {}) => {
  const defaults = { open: true, mode: "signin", onClose: jest.fn() };
  return render(<AuthModal {...defaults} {...props} />);
};

const typeSigninFields = async ({
  email = "user@example.com",
  password = "pass1234",
} = {}) => {
  await userEvent.type(screen.getByLabelText(/email/i), email);
  await userEvent.type(screen.getByLabelText(/password/i), password);
};

const goToSignup = async () => {
  await userEvent.click(screen.getByRole("button", { name: /sign up/i }));
};

const typeSignupFields = async ({
  name = "Jane Doe",
  email = "new@example.com",
  password = "secret!",
} = {}) => {
  await userEvent.type(screen.getByLabelText(/full name/i), name);
  await userEvent.type(screen.getByLabelText(/email/i), email);
  await userEvent.type(screen.getByLabelText(/password/i), password);
};

describe("AuthModal", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test("returns null when open is false", () => {
    render(<AuthModal open={false} onClose={jest.fn()} />);
    expect(screen.queryByText(/sign in/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/create account/i)).not.toBeInTheDocument();
  });

  test("renders Sign in by default with subtitle and proper password autoComplete", () => {
    renderModal({ mode: "signin" });
    expect(
      screen.getByRole("heading", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/access your ai-powered quizzes/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toHaveAttribute(
      "autocomplete",
      "current-password"
    );
  });

  test("switching to Sign up updates UI and autoComplete; switch back works", async () => {
    renderModal({ mode: "signin" });
    await goToSignup();

    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        /join quizmaster pro to start creating ai-powered quizzes/i
      )
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toHaveAttribute(
      "autocomplete",
      "new-password"
    );

    await userEvent.click(
      screen.getByRole("button", { name: /already have an account\? sign in/i })
    );
    expect(
      screen.getByRole("heading", { name: /sign in/i })
    ).toBeInTheDocument();
    expect(screen.queryByLabelText(/full name/i)).not.toBeInTheDocument();
  });

  test("primary button disabled until required fields valid for each tab", async () => {
    renderModal({ mode: "signin" });
    const signInBtn = screen.getByRole("button", { name: /sign in/i });
    expect(signInBtn).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/email/i), "   ");
    expect(signInBtn).toBeDisabled();

    await userEvent.clear(screen.getByLabelText(/email/i));
    await userEvent.type(screen.getByLabelText(/email/i), "test@example.com");
    expect(signInBtn).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/password/i), "pw");
    expect(signInBtn).toBeEnabled();

    await goToSignup();
    const createBtn = screen.getByRole("button", { name: /create account/i });
    expect(createBtn).toBeDisabled();

    await userEvent.type(screen.getByLabelText(/full name/i), "  ");
    expect(createBtn).toBeDisabled();

    await userEvent.clear(screen.getByLabelText(/full name/i));
    await userEvent.type(screen.getByLabelText(/full name/i), "Jane Doe");
    expect(createBtn).toBeEnabled();
  });

  test("submit early-returns when canSubmit is false (form submit)", () => {
    renderModal({ mode: "signin" });
    const form = screen
      .getByRole("button", { name: /sign in/i })
      .closest("form");
    fireEvent.submit(form);
    expect(mockAuth.login).not.toHaveBeenCalled();
    expect(mockAuth.signup).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /sign in/i })).toBeDisabled();
    expect(screen.queryByText(/please wait/i)).not.toBeInTheDocument();
  });

  test("successful signin calls login and onClose; shows busy text", async () => {
    mockAuth.login.mockImplementation(
      () =>
        new Promise((resolve) => setTimeout(() => resolve({ ok: true }), 15))
    );

    const onClose = jest.fn();
    renderModal({ mode: "signin", onClose });

    await typeSigninFields();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByRole("button", { name: /please wait\.\.\./i })
    ).toBeInTheDocument();

    await waitFor(() =>
      expect(mockAuth.login).toHaveBeenCalledWith({
        email: "user@example.com",
        password: "pass1234",
      })
    );

    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    await waitFor(() =>
      expect(
        screen.getByRole("button", { name: /sign in/i })
      ).toBeInTheDocument()
    );
  });

  test("failed signin shows API error and does not close", async () => {
    mockAuth.login.mockResolvedValue({
      ok: false,
      error: "Invalid email or password.",
    });
    const onClose = jest.fn();
    renderModal({ mode: "signin", onClose });

    await typeSigninFields();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password\./i)
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  test("signin exception shows error message", async () => {
    mockAuth.login.mockRejectedValue(new Error("Network down"));
    renderModal({ mode: "signin" });

    await typeSigninFields();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByText(/network down/i)).toBeInTheDocument();
  });

  test("successful signup calls signup and onClose", async () => {
    mockAuth.signup.mockResolvedValue({ ok: true });
    const onClose = jest.fn();
    renderModal({ mode: "signup", onClose });

    await typeSignupFields();
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i })
    );

    await waitFor(() =>
      expect(mockAuth.signup).toHaveBeenCalledWith({
        name: "Jane Doe",
        email: "new@example.com",
        password: "secret!",
      })
    );
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  test("failed signup shows API error and does not close", async () => {
    mockAuth.signup.mockResolvedValue({
      ok: false,
      error: "Could not create account.",
    });
    const onClose = jest.fn();
    renderModal({ mode: "signup", onClose });

    await typeSignupFields();
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText(/could not create account\./i)
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  test("signup exception shows generic error when message missing", async () => {
    mockAuth.signup.mockRejectedValue({});
    renderModal({ mode: "signup" });

    await typeSignupFields();
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText(/something went wrong/i)
    ).toBeInTheDocument();
  });

  test("backdrop mousedown triggers onClose; inner modal stops propagation", () => {
    const onClose = jest.fn();
    const { container } = renderModal({ onClose });

    const backdrop = container.querySelector(".modal-backdrop");
    const modal = container.querySelector(".modal");

    fireEvent.mouseDown(backdrop);
    expect(onClose).toHaveBeenCalledTimes(1);

    onClose.mockClear();
    fireEvent.mouseDown(modal);
    expect(onClose).not.toHaveBeenCalled();
  });

  test("close button calls onClose", async () => {
    const onClose = jest.fn();
    renderModal({ onClose });

    await userEvent.click(screen.getByRole("button", { name: /close/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("when open toggles, state resets", async () => {
    mockAuth.login.mockResolvedValue({
      ok: false,
      error: "Invalid email or password.",
    });
    const { rerender } = render(
      <AuthModal open={true} mode="signin" onClose={jest.fn()} />
    );

    await typeSigninFields();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));
    expect(
      await screen.findByText(/invalid email or password\./i)
    ).toBeInTheDocument();

    rerender(<AuthModal open={false} mode="signin" onClose={jest.fn()} />);
    rerender(<AuthModal open={true} mode="signin" onClose={jest.fn()} />);

    expect(screen.getByLabelText(/email/i)).toHaveValue("");
    expect(screen.getByLabelText(/password/i)).toHaveValue("");
    expect(
      screen.queryByText(/invalid email or password\./i)
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /sign in/i })
    ).toBeInTheDocument();
  });

  test("tab follows 'mode' prop changes, and resets on reopen", async () => {
    const { rerender } = render(
      <AuthModal open={true} mode="signup" onClose={jest.fn()} />
    );

    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();

    rerender(<AuthModal open={true} mode="signin" onClose={jest.fn()} />);
    expect(
      screen.getByRole("heading", { name: /sign in/i })
    ).toBeInTheDocument();

    await userEvent.click(
      screen.getByRole("button", { name: /don’t have an account\? sign up/i })
    );
    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();

    rerender(<AuthModal open={false} mode="signup" onClose={jest.fn()} />);
    rerender(<AuthModal open={true} mode="signup" onClose={jest.fn()} />);
    expect(
      screen.getByRole("heading", { name: /create account/i })
    ).toBeInTheDocument();
  });

  test("failed signin without error uses default message", async () => {
    mockAuth.login.mockResolvedValue({ ok: false });
    const onClose = jest.fn();
    renderModal({ mode: "signin", onClose });

    await typeSigninFields();
    await userEvent.click(screen.getByRole("button", { name: /sign in/i }));

    expect(
      await screen.findByText(/invalid email or password\./i)
    ).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  test("failed signup without error uses default message", async () => {
    mockAuth.signup.mockResolvedValue({ ok: false });
    renderModal({ mode: "signup" });

    await typeSignupFields();
    await userEvent.click(
      screen.getByRole("button", { name: /create account/i })
    );

    expect(
      await screen.findByText(/could not create account\./i)
    ).toBeInTheDocument();
  });
});
