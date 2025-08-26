import Button from "../ui/button/Button";
import Input from "../ui/input/Input";
import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";

import "./AuthModal.css";

export default function AuthModal({ open, mode = "signin", onClose }) {
  const [tab, setTab] = useState(mode);
  const { login, signup } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (open) setTab(mode);
  }, [open, mode]);

  useEffect(() => {
    if (open) {
      setForm({ name: "", email: "", password: "" });
      setError("");
      setBusy(false);
    }
  }, [open]);

  if (!open) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const canSubmit =
    !busy &&
    form.email.trim() &&
    form.password.trim() &&
    (tab === "signin" || (tab === "signup" && form.name.trim()));

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setError("");
    setBusy(true);
    try {
      if (tab === "signin") {
        const res = await login({
          email: form.email.trim(),
          password: form.password,
        });
        if (!res?.ok) {
          setError(res?.error || "Invalid email or password.");
          return;
        }
      } else {
        const res = await signup({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
        });
        if (!res?.ok) {
          setError(res?.error || "Could not create account.");
          return;
        }
      }
      onClose?.();
    } catch (err) {
      setError(err?.message || "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <h3 className="modal-title">
          {tab === "signin" ? "Sign in" : "Create Account"}
        </h3>
        <p className="muted small">
          {tab === "signin"
            ? "Access your AI-powered quizzes"
            : "Join QuizMaster Pro to start creating AI-powered quizzes"}
        </p>

        <form onSubmit={submit} className="form" noValidate>
          {tab === "signup" && (
            <Input
              label="Full Name"
              name="name"
              placeholder="Jane Doe"
              value={form.name}
              onChange={handleChange}
              autoComplete="name"
            />
          )}

          <Input
            label="Email"
            name="email"
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={handleChange}
            autoComplete="email"
          />

          <Input
            label="Password"
            name="password"
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={handleChange}
            autoComplete={
              tab === "signin" ? "current-password" : "new-password"
            }
          />

          {error && <div className="error">{error}</div>}

          <Button size="md" disabled={!canSubmit}>
            {busy
              ? "Please wait..."
              : tab === "signin"
              ? "Sign in"
              : "Create Account"}
          </Button>
        </form>

        <div className="switcher">
          {tab === "signin" ? (
            <button
              className="link"
              onClick={() => {
                setTab("signup");
                setError("");
              }}
            >
              Don’t have an account? Sign up
            </button>
          ) : (
            <button
              className="link"
              onClick={() => {
                setTab("signin");
                setError("");
              }}
            >
              Already have an account? Sign in
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
