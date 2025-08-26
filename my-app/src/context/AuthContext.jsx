import { createContext, useContext, useEffect, useState } from "react";
import { createUser, validateLogin } from "../services/users";

const AuthContext = createContext(null);
export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("qmp_user");
      if (raw) {
        const u = JSON.parse(raw);
        if (u?.email) {
          setUser({ name: u.name || u.email.split("@")[0], email: u.email });
        }
      }
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user) localStorage.setItem("qmp_user", JSON.stringify(user));
    else localStorage.removeItem("qmp_user");
  }, [user]);

  const login = async ({ email, password }) => {
    await new Promise((r) => setTimeout(r, 300));
    const res = validateLogin(email, password);
    if (!res.ok) return res;
    setUser(res.user);
    return { ok: true };
  };

  const signup = async ({ name, email, password }) => {
    await new Promise((r) => setTimeout(r, 350));
    const res = createUser({ name, email, password });
    if (!res.ok) return res;
    setUser(res.user);
    return { ok: true };
  };

  const logout = () => setUser(null);

  const value = { user, loading, login, signup, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
