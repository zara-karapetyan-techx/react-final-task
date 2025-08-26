import { useNavigate, Link } from "react-router-dom";
import { useQuiz } from "../../context/QuizContext";
import Button from "../../components/ui/button/Button";

import "./QuizRunner.css";

export default function QuizRunner() {
  const nav = useNavigate();
  const { quiz, index, answers, answerCurrent, next, prev } = useQuiz();

  if (!quiz) {
    return <div className="qr-container qr-empty">No quiz loaded.</div>;
  }

  const q = quiz.questions[index];
  const total = quiz.questions.length;
  const pct = Math.round(((index + 1) / total) * 100);
  const selected = answers[q.id];

  const onSelect = (i) => answerCurrent(i);

  const onNext = () => {
    if (index < total - 1) next();
    else nav("/quiz/results");
  };

  return (
    <div className="qr-container">
      <Link to="/" className="qr-back">
        ← Back to Home
      </Link>

      <h2 className="qr-title">{quiz.title}</h2>
      <p className="qr-sub muted">{quiz.subtitle}</p>

      <div className="qr-meta">
        <div className="qr-count">
          Question {index + 1} of {total}
        </div>
        <div
          className="qr-progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={pct}
        >
          <div className="qr-progress-bar" style={{ width: `${pct}%` }} />
        </div>
        <div className="qr-progress-text">{pct}% Complete</div>
      </div>

      <div className="qr-card">
        <div className="qr-q">{q.text}</div>
        <div className="qr-options">
          {q.options.map((opt, i) => {
            const isSelected = selected === i;
            return (
              <button
                key={i}
                type="button"
                className={`qr-opt ${isSelected ? "is-selected" : ""}`}
                onClick={() => onSelect(i)}
                aria-pressed={isSelected}
              >
                <span className="qr-radio" />
                <span className="qr-opt-text">{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="qr-actions">
        <Button className="btn-light" onClick={prev} disabled={index === 0}>
          Previous
        </Button>
        <div className="qr-spacer" />
        {index < total - 1 ? (
          <Button onClick={onNext}>Next →</Button>
        ) : (
          <Button onClick={() => nav("/quiz/results")}>Submit Quiz</Button>
        )}
      </div>
    </div>
  );
}
