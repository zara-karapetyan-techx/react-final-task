import Button from "../ui/button/Button";
import { useAuth } from "../../context/AuthContext";

import "./Hero.css";

export default function Hero({ onOpenAuth, onCreateQuiz }) {
  const { user } = useAuth();
  const handleCreate = () => {
    if (!user) onOpenAuth();
    else onCreateQuiz();
  };

  return (
    <section className="hero">
      <div className="container center">
        <h1 className="title">Enterprise AI Quiz Platform</h1>
        <p className="subtitle muted">
          Harness the power of artificial intelligence to create, manage, and
          analyze professional quizzes. Built for enterprise-scale learning and
          assessment.
        </p>
        <Button size="lg" onClick={handleCreate}>
          ＋ Create Quiz
        </Button>
      </div>
    </section>
  );
}
