const USERS_KEY = "qmp_users";

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    const obj = raw ? JSON.parse(raw) : {};
    return obj && typeof obj === "object" ? obj : {};
  } catch {
    return {};
  }
}

function saveUsers(map) {
  localStorage.setItem(USERS_KEY, JSON.stringify(map));
}

export function getUserByEmail(email) {
  const users = loadUsers();
  return users[email?.toLowerCase()] || null;
}

export function createUser({ name, email, password }) {
  const users = loadUsers();
  const key = email?.toLowerCase();
  if (!key) return { ok: false, error: "Email is required." };
  if (users[key])
    return { ok: false, error: "An account with this email already exists." };

  users[key] = {
    name: name?.trim() || key.split("@")[0],
    email: key,
    password: String(password || ""),
  };
  saveUsers(users);
  return { ok: true, user: { name: users[key].name, email: users[key].email } };
}

export function validateLogin(email, password) {
  const rec = getUserByEmail(email);
  if (!rec)
    return {
      ok: false,
      error: "No account found with this email. Please sign up.",
    };
  if (String(rec.password) !== String(password)) {
    return { ok: false, error: "Incorrect password." };
  }
  return { ok: true, user: { name: rec.name, email: rec.email } };
}

export function listAllUsers() {
  const users = loadUsers();
  return Object.values(users);
}
