function safeId(id = "") {
  return String(id).replace(/[^a-zA-Z0-9_.@-]/g, "_");
}

function quizzesKey(userId) {
  return `qmp_quizzes_${safeId(userId)}`;
}

function attemptsKey(userId) {
  return `qmp_attempts_${safeId(userId)}`;
}

export function saveQuiz(quiz, userId) {
  if (!userId) throw new Error("UserId required to save quiz");

  const key = quizzesKey(userId);
  const all = listQuizzes(userId);

  const withCreated = quiz.createdAt
    ? quiz
    : { ...quiz, createdAt: new Date().toISOString() };

  const idx = all.findIndex((q) => q.id === withCreated.id);
  if (idx >= 0) all[idx] = withCreated;
  else all.push(withCreated);

  localStorage.setItem(key, JSON.stringify(all));
}

export function listQuizzes(userId) {
  if (!userId) return [];
  try {
    return JSON.parse(localStorage.getItem(quizzesKey(userId))) || [];
  } catch {
    return [];
  }
}

export function getQuizById(id, userId) {
  if (!userId) return null;
  return listQuizzes(userId).find((q) => q.id === id) || null;
}

export function saveAttempt({ quizId, userId, answers, score }) {
  if (!userId) throw new Error("UserId required to save attempt");

  const key = attemptsKey(userId);
  const all = listAttempts(userId);

  const now = Date.now();
  const rec = {
    quizId,
    userId,
    answers,
    score,
    ts: now,
    completedAt: new Date(now).toISOString(),
  };

  all.push(rec);
  localStorage.setItem(key, JSON.stringify(all));
  return rec;
}

export function listAttempts(userId) {
  if (!userId) return [];
  try {
    return JSON.parse(localStorage.getItem(attemptsKey(userId))) || [];
  } catch {
    return [];
  }
}

export function getAttempt(quizId, userId) {
  if (!userId) return null;

  const matches = listAttempts(userId).filter((a) => a.quizId === quizId);
  if (matches.length === 0) return null;

  matches.sort((a, b) => b.ts - a.ts);
  return matches[0];
}
