import { useNavigate, Link } from "react-router-dom";
import { useQuiz } from "../../context/QuizContext";
import Button from "../../components/ui/button/Button";

import "./QuizPreview.css";

export default function QuizPreview() {
  const nav = useNavigate();
  const { quiz, setIndex } = useQuiz();

  if (!quiz)
    return <div className="qp-container qp-empty">No quiz loaded.</div>;

  const start = () => {
    setIndex(0);
    nav("/quiz/take");
  };

  return (
    <div className="qp-container">
      <Link to="/" className="qp-back">
        ← Back to Home
      </Link>
      <h2 className="qp-title">{quiz.title}</h2>
      <p className="qp-sub muted">{quiz.subtitle}</p>

      <div className="qp-card">
        <p>
          <b>Difficulty:</b> {quiz.difficulty}
        </p>
        <p>
          <b>Language:</b> {quiz.language}
        </p>
        <p>
          <b>Questions:</b> {quiz.questions.length}
        </p>
        <Button onClick={start}>Start Quiz</Button>
      </div>
    </div>
  );
}
