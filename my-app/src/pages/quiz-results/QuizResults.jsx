import { useNavigate } from "react-router-dom";
import { useQuiz } from "../../context/QuizContext";
import Button from "../../components/ui/button/Button";

import "./QuizResults.css";

export default function QuizResults() {
  const nav = useNavigate();
  const { quiz, score, reset } = useQuiz();

  if (!quiz)
    return <div className="qrres-container qrres-empty">No quiz loaded.</div>;

  const { correct, incorrect, total, pct } = score;

  return (
    <div className="qrres-container center">
      <div className="qrres-card">
        <div className="qrres-emoji" aria-hidden>
          ✅
        </div>
        <h2 className="qrres-title">Quiz Complete!</h2>
        <div className="qrres-score" aria-label={`Score ${pct} percent`}>
          {pct}%
        </div>
        <div className="muted qrres-summary">
          {correct} out of {total} correct
        </div>

        <div className="qrres-stats">
          <div className="qrres-stat">
            <div className="qrres-stat-value">{correct}</div>
            <div className="muted">Correct</div>
          </div>
          <div className="qrres-stat">
            <div className="qrres-stat-value">{incorrect}</div>
            <div className="muted">Incorrect</div>
          </div>
          <div className="qrres-stat">
            <div className="qrres-stat-value">{quiz.difficulty}</div>
            <div className="muted">Difficulty</div>
          </div>
        </div>

        <div className="qrres-actions">
          <Button
            className="btn-light"
            onClick={() => {
              reset();
              nav("/");
            }}
          >
            Return Home
          </Button>
          <Button onClick={() => nav("/quiz/take")}>Review Answers</Button>
        </div>
      </div>
    </div>
  );
}
