import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { listQuizzes, getAttempt } from "../../services/store";

import "./BrowseQuizzes.css";

export default function BrowseQuizzes() {
  const { user } = useAuth();
  const nav = useNavigate();

  useEffect(() => {
    if (!user) nav("/");
  }, [user, nav]);

  const owner = user?.email || user?.name || "";
  const [q, setQ] = useState("");
  const [sortBy, setSortBy] = useState("date");
  const [diff, setDiff] = useState("all");
  const quizzes = useMemo(() => listQuizzes(owner), [owner]);
  const difficultyRank = { Easy: 1, Medium: 2, Hard: 3 };

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();

    let rows = quizzes.filter((x) => {
      const hitsQuery =
        !needle ||
        x.title?.toLowerCase().includes(needle) ||
        x.subtitle?.toLowerCase().includes(needle) ||
        x.topic?.toLowerCase().includes(needle);
      const hitsDiff = diff === "all" || x.difficulty === diff;
      return hitsQuery && hitsDiff;
    });

    if (sortBy === "date") {
      rows = rows.sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    } else if (sortBy === "difficulty") {
      rows = rows.sort(
        (a, b) =>
          (difficultyRank[a.difficulty] || 0) -
          (difficultyRank[b.difficulty] || 0)
      );
    } else if (sortBy === "title") {
      rows = rows.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
    }

    return rows;
  }, [q, diff, sortBy, quizzes]);

  const fmtDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString("en-US") : "";

  const goView = (id) => {
    if (!owner) {
      nav("/");
      return;
    }
    const att = getAttempt(id, owner);
    if (att) nav(`/quiz?id=${id}&review=1}`);
    else nav(`/quiz?id=${id}`);
  };

  return (
    <div className="container browse-wrap">
      <a href="/" className="back-link">
        ← Back to Home
      </a>

      <h1 className="browse-title">Browse Quizzes</h1>
      <p className="browse-sub">Discover and take quizzes from your library</p>

      <div className="browse-controls">
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            placeholder="Search quizzes..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        <div className="selects">
          <label className="select">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
              <option value="date">Date Created</option>
              <option value="difficulty">Difficulty</option>
              <option value="title">Title</option>
            </select>
            <span className="sel-icon">▾</span>
          </label>

          <label className="select">
            <select value={diff} onChange={(e) => setDiff(e.target.value)}>
              <option value="all">All Difficulties</option>
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
            <span className="sel-icon">▾</span>
          </label>
        </div>
      </div>

      <div className="count">
        Showing <b>{filtered.length}</b> of <b>{quizzes.length}</b> quizzes
      </div>

      <div className="cards">
        {filtered.map((x) => (
          <button key={x.id} className="quiz-card" onClick={() => goView(x.id)}>
            <div className="card-top">
              <span className={`badge ${x.difficulty?.toLowerCase() || ""}`}>
                {x.difficulty}
              </span>
              <span className="qcount">
                {x.questions?.length || 0} questions
              </span>
            </div>

            <div className="card-title">{x.title}</div>
            <div className="card-sub">{x.subtitle}</div>

            <div className="card-bottom">
              <div className="topic">Topic: {x.topic}</div>
              <div className="date">{fmtDate(x.createdAt)}</div>
            </div>
          </button>
        ))}

        {filtered.length === 0 && (
          <div className="empty">No quizzes match your filters.</div>
        )}
      </div>
    </div>
  );
}
