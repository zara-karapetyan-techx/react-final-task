import Button from "../ui/button/Button";
import { useAuth } from "../../context/AuthContext";
import { Link } from "react-router-dom";
import { Brain } from "lucide-react";

import "./Header.css";

export default function Header({ onOpenAuth, onCreateQuiz }) {
  const { user, logout } = useAuth();

  return (
    <header className="site-header">
      <div className="container hdr">
        <div className="brand">
          <div className="logo">
            <Brain />
          </div>
          <div className="name">QuizMaster Pro</div>
        </div>

        <nav className="nav">
          {user ? (
            <>
              <Link className="browse" to="/search">
                Browse Quizzes
              </Link>

              <span className="welcome">
                Welcome, <b>{user.name}</b>
              </span>
              <Button variant="ghost" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Button variant="ghost" onClick={onOpenAuth}>
              Login
            </Button>
          )}
        </nav>
      </div>
    </header>
  );
}
