import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { getAttempt, getQuizById } from "../../services/store";
import { useAuth } from "../../context/AuthContext";

import "./QuizView.css";

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function QuizView() {
  const nav = useNavigate();
  const q = useQuery();
  const id = q.get("id") || "";
  const forceReview = q.get("review") === "1";
  const { user } = useAuth();

  const owner = user?.email || user?.name || "";

  const [quiz, setQuiz] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [phase, setPhase] = useState("view");

  useEffect(() => {
    if (!id || !owner) return;

    const qz = getQuizById(id, owner);
    setQuiz(qz || null);

    if (qz) {
      const att = getAttempt(id, owner);
      setAttempt(att || null);
      setPhase(forceReview && att ? "review" : "view");
    } else {
      setAttempt(null);
      setPhase("view");
    }
  }, [id, owner, forceReview]);

  const fmtDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString("en-US") : "";

  if (!id) {
    return (
      <div className="container qv-wrap">
        Missing quiz id. <a href="/search">Back to Search</a>
      </div>
    );
  }
  if (!owner) {
    return (
      <div className="container qv-wrap">
        Please sign in to view this quiz. <a href="/">Go Home</a>
      </div>
    );
  }
  if (!quiz) {
    return (
      <div className="container qv-wrap">
        Quiz not found. <a href="/search">Back to Search</a>
      </div>
    );
  }

  const onTake = () => nav(`/passquiz?id=${quiz.id}`);
  const onReview = () => setPhase("review");

  const total = quiz.questions.length;
  const perf = attempt?.score || { pct: 0, correct: 0, incorrect: 0, total };

  return (
    <div className="container qv-wrap">
      <a href="/search" className="qv-back">
        ← Back to Search
      </a>

      <div className="qv-header">
        <div className="qv-title">{quiz.title}</div>
        <div className="qv-sub">{quiz.subtitle}</div>

        <div className="qv-stats">
          <div>
            <div className="qv-num">{total}</div>
            <div className="muted">Questions</div>
          </div>
          <div>
            <div className="qv-topic">{quiz.topic}</div>
            <div className="muted">Topic</div>
          </div>
          <div>
            <div className="qv-date">{fmtDate(quiz.createdAt)}</div>
            <div className="muted">Created</div>
          </div>
          <div className="qv-right">
            <span className="qv-badge">{quiz.difficulty}</span>
            {phase === "review" && (
              <span className="qv-score-pill">{perf.pct}%</span>
            )}
          </div>
        </div>

        <div className="qv-actions">
          {attempt ? (
            <>
              <button className="btn btn-light" onClick={onTake}>
                Retake
              </button>
              <button className="btn" onClick={onReview}>
                Review Answers
              </button>
            </>
          ) : (
            <button className="btn" onClick={onTake}>
              Take Quiz
            </button>
          )}
        </div>
      </div>

      {phase === "view" && (
        <div className="qv-list">
          {quiz.questions.map((q, i) => (
            <div key={q.id} className="qv-card">
              <div className="qv-qhead">
                <div className="qv-qnum">{i + 1}</div>
                <div className="qv-qtext">{q.text}</div>
              </div>
              <div className="qv-opts">
                {q.options.map((opt, idx) => (
                  <div key={idx} className="qv-opt">
                    {opt}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {phase === "review" && attempt && (
        <>
          <div className="qv-list">
            {quiz.questions.map((q, i) => {
              const picked = attempt.answers?.[q.id];
              return (
                <div key={q.id} className="qv-card">
                  <div className="qv-qhead">
                    <div className="qv-qnum">{i + 1}</div>
                    <div className="qv-qtext">{q.text}</div>
                  </div>
                  <div className="qv-opts">
                    {q.options.map((opt, idx) => {
                      const isCorrect = idx === q.correct;
                      const isPicked = idx === picked;
                      const cls = isCorrect ? "ok" : isPicked ? "bad" : "";
                      return (
                        <div key={idx} className={`qv-opt ${cls}`}>
                          <span>{opt}</span>
                          {isCorrect && <span>✅</span>}
                          {isPicked && !isCorrect && <span>❌</span>}
                        </div>
                      );
                    })}
                  </div>

                  {q.explanation && (
                    <div className="qv-explain">
                      <span className="qv-explain-icon">ⓘ</span>
                      <div>
                        <div className="qv-explain-title">Explanation</div>
                        <div className="qv-explain-text">{q.explanation}</div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="qv-perf">
            <div className="qv-perf-score">{perf.pct}%</div>
            <div className="qv-perf-metrics">
              <div>
                <div className="qv-meta-num">{perf.correct}</div>
                <div className="muted">Correct</div>
              </div>
              <div>
                <div className="qv-meta-num">{perf.incorrect}</div>
                <div className="muted">Incorrect</div>
              </div>
              <div>
                <div className="qv-meta-num">{perf.total}</div>
                <div className="muted">Total Questions</div>
              </div>
            </div>
            {attempt?.completedAt && (
              <div className="qv-perf-footer">
                Completed on {fmtDate(attempt.completedAt)}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
