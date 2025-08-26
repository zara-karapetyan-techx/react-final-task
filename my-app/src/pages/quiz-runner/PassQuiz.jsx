import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Button from "../../components/ui/button/Button";
import { getQuizById, saveAttempt } from "../../services/store";
import { useQuiz } from "../../context/QuizContext";
import { useAuth } from "../../context/AuthContext";

import "./QuizRunner.css";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function PassQuiz() {
  const nav = useNavigate();
  const q = useQuery();
  const quizId = q.get("id") || "";

  const { quiz: ctxQuiz, setQuiz } = useQuiz();
  const { user } = useAuth();
  const owner = user?.email || user?.name;

  const [quiz, setLocalQuiz] = useState(null);
  const [phase, setPhase] = useState("intro");
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    if (!quizId || !owner) return;

    setPhase("intro");
    setIndex(0);
    setAnswers({});

    const fromStore = getQuizById(quizId, owner);
    if (fromStore) {
      setLocalQuiz(fromStore);
      setQuiz((prev) => (prev?.id === fromStore.id ? prev : fromStore));
    } else if (ctxQuiz?.id === quizId) {
      setLocalQuiz(ctxQuiz);
    } else {
      setLocalQuiz(null);
    }
  }, [quizId, owner]);

  const total = quiz?.questions?.length ?? 0;
  const current = total ? quiz.questions[index] : null;
  const pctProgress = total ? Math.round(((index + 1) / total) * 100) : 0;
  const pick = current ? answers[current.id] : undefined;

  const choose = (i) =>
    current && setAnswers((a) => ({ ...a, [current.id]: i }));
  const prev = () => setIndex((i) => Math.max(0, i - 1));
  const next = () => setIndex((i) => Math.min(Math.max(total - 1, 0), i + 1));

  const score = useMemo(() => {
    if (!quiz || !total) return { correct: 0, incorrect: 0, total: 0, pct: 0 };
    let correct = 0;
    quiz.questions.forEach((q) => {
      const p = answers[q.id];
      if (p === q.correct) correct++;
    });
    const incorrect = total - correct;
    const pct = total ? Math.round((correct / total) * 100) : 0;
    return { correct, incorrect, total, pct };
  }, [answers, quiz, total]);

  const submit = () => {
    if (owner && quiz) {
      saveAttempt({
        quizId: quiz.id,
        userId: owner,
        answers,
        score,
      });
    }
    setPhase("summary");
  };

  if (!quizId) {
    return (
      <div className="qr-page">
        Missing quiz id.{" "}
        <a className="qr-backlink" href="/">
          Go Home
        </a>
      </div>
    );
  }
  if (!owner) {
    return (
      <div className="qr-page">
        Please sign in to take this quiz.{" "}
        <a className="qr-backlink" href="/">
          Go Home
        </a>
      </div>
    );
  }
  if (!quiz) {
    return (
      <div className="qr-page">
        Quiz not found.{" "}
        <a className="qr-backlink" href="/">
          Go Home
        </a>
      </div>
    );
  }

  return (
    <div className="qr-page">
      <a className="qr-backlink" href="/">
        ← Back to Home
      </a>

      {phase === "intro" && (
        <div className="qr-summary-card">
          <h2 className="qr-title">{quiz.title}</h2>
          <p className="qr-subtitle">{quiz.subtitle}</p>

          <div className="qr-meta-row">
            <div>
              <div className="qr-meta-num">{quiz.questions.length}</div>
              <div className="muted">Questions</div>
            </div>
            <div>
              <div className="qr-pill">{quiz.difficulty}</div>
              <div className="muted">Difficulty</div>
            </div>
          </div>

          <div className="qr-start">
            <Button onClick={() => setPhase("run")}>Start Quiz</Button>
          </div>
        </div>
      )}

      {phase === "run" && (
        <>
          <h2 className="qr-title">{quiz.title}</h2>
          <p className="qr-subtitle-tight">{quiz.subtitle}</p>

          <div className="qr-meta">
            <div>
              Question {index + 1} of {total}
            </div>
            <div className="qr-progress">
              <div
                className="qr-progress-bar"
                style={{ width: `${pctProgress}%` }}
              />
            </div>
            <div className="qr-progress-text">{pctProgress}% Complete</div>
          </div>

          <div className="qr-card">
            <div className="qr-q">{current?.text}</div>
            <div className="qr-options">
              {current?.options?.map((opt, i) => (
                <button
                  key={i}
                  className={`qr-opt ${pick === i ? "is-selected" : ""}`}
                  onClick={() => choose(i)}
                >
                  <span className="qr-radio" />
                  <span>{opt}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="qr-actions">
            <Button className="btn-light" onClick={prev} disabled={index === 0}>
              Previous
            </Button>
            <div className="qr-flex-spacer" />
            {index < total - 1 ? (
              <Button onClick={next} disabled={pick === undefined}>
                Next →
              </Button>
            ) : (
              <Button onClick={submit} disabled={pick === undefined}>
                Submit Quiz
              </Button>
            )}
          </div>
        </>
      )}

      {phase === "summary" && (
        <div className="qr-summary-card">
          <div className="qr-check">✓</div>
          <h3 className="qr-summary-title">Quiz Complete!</h3>

          <div className="qr-score">{score.pct}%</div>
          <div className="qr-summary-subtitle">
            {score.correct} out of {score.total} correct
          </div>

          <div className="qr-summary-stats">
            <div>
              <div className="qr-meta-num">{score.correct}</div>
              <div className="muted">Correct</div>
            </div>
            <div>
              <div className="qr-meta-num">{score.incorrect}</div>
              <div className="muted">Incorrect</div>
            </div>
            <div>
              <div className="qr-pill">{quiz.difficulty}</div>
              <div className="muted">Difficulty</div>
            </div>
          </div>

          <div className="qr-summary-actions">
            <Button className="btn-light" onClick={() => nav("/")}>
              Return Home
            </Button>
            <Button onClick={() => nav(`/quiz?id=${quiz.id}&review=1`)}>
              Review Answers
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
