import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import AuthProvider, { useAuth } from "./context/AuthContext";
import QuizProvider, { useQuiz } from "./context/QuizContext";
import { generateQuizWithFetch } from "./services/geminiRest";
import { saveQuiz } from "./services/store";
import Header from "./components/header/Header";
import Hero from "./components/hero/Hero";
import Features from "./components/features/Features";
import Stats from "./components/stats/Stats";
import AuthModal from "./components/auth/AuthModal";
import CreateQuizModal from "./components/quiz/CreateQuizModal";
import PassQuiz from "./pages/quiz-runner/PassQuiz";
import BrowseQuizzes from "./pages/browse-quiz/BrowseQuizzes";
import QuizView from "./pages/quiz-view/QuizView";

import "./index.css";
//App
function HomeShell() {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [genError, setGenError] = useState("");
  const nav = useNavigate();
  const { setQuiz } = useQuiz();

  const openAuth = () => setAuthOpen(true);
  const closeAuth = () => setAuthOpen(false);

  const handleCreateQuiz = () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    setCreateOpen(true);
  };

  const handleGenerateQuiz = async (config) => {
    setGenError("");
    setLoadingQuiz(true);
    try {
      const quiz = await generateQuizWithFetch(config);
      if (!quiz.questions?.length) throw new Error("No questions returned.");
      const owner = user?.email || user?.name;
      saveQuiz(quiz, owner);
      setQuiz(quiz);
      setCreateOpen(false);
      nav(`/passquiz?id=${quiz.id}`);
    } catch (err) {
      console.error(err);
      setGenError(err.message || "Failed to generate quiz. Please try again.");
    } finally {
      setLoadingQuiz(false);
    }
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setAuthOpen(false);
        setCreateOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Header onOpenAuth={openAuth} onCreateQuiz={handleCreateQuiz} />
      <Hero onOpenAuth={openAuth} onCreateQuiz={handleCreateQuiz} />
      <Features />
      <Stats />

      <AuthModal open={authOpen} mode="signin" onClose={closeAuth} />
      <CreateQuizModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onGenerate={handleGenerateQuiz}
      />

      {loadingQuiz && (
        <div className="loading-overlay">
          <div className="loading-box">Generating quiz…</div>
        </div>
      )}

      {genError && (
        <div className="error-banner">
          <div className="error-box">{genError}</div>
        </div>
      )}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <QuizProvider>
          <Routes>
            <Route path="/" element={<HomeShell />} />
            <Route path="/passquiz" element={<PassQuiz />} />
            <Route path="/search" element={<BrowseQuizzes />} />
            <Route path="/quiz" element={<QuizView />} />
          </Routes>
        </QuizProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
