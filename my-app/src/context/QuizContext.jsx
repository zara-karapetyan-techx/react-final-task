import { createContext, useContext, useMemo, useState } from "react";

const QuizContext = createContext(null);
export const useQuiz = () => useContext(QuizContext);

export default function QuizProvider({ children }) {
  const [quiz, setQuiz] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  const reset = () => {
    setQuiz(null);
    setIndex(0);
    setAnswers({});
  };

  const answerCurrent = (optionIndex) => {
    const q = quiz?.questions?.[index];
    if (!q) return;
    setAnswers((a) => ({ ...a, [q.id]: optionIndex }));
  };

  const next = () =>
    setIndex((i) => Math.min(i + 1, (quiz?.questions?.length ?? 1) - 1));
  const prev = () => setIndex((i) => Math.max(i - 1, 0));

  const score = useMemo(() => {
    if (!quiz) return { correct: 0, incorrect: 0, total: 0, pct: 0 };
    let correct = 0;
    quiz.questions.forEach((q) => {
      const pick = answers[q.id];
      if (pick === q.correct) correct++;
    });
    const total = quiz.questions.length;
    const incorrect = total - correct;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, incorrect, total, pct };
  }, [quiz, answers]);

  const value = {
    quiz,
    setQuiz,
    index,
    setIndex,
    answers,
    setAnswers,
    answerCurrent,
    next,
    prev,
    reset,
    score,
  };

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}
