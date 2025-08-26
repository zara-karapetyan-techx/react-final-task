import Button from "../ui/button/Button";
import Input from "../ui/input/Input";
import { useEffect, useState } from "react";

import "./CreateQuizModal.css";

export default function CreateQuizModal({ open, onClose, onGenerate }) {
  const [form, setForm] = useState({
    topic: "",
    language: "English",
    difficulty: "Medium",
    numQuestions: 5,
    requirements: "",
  });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;

    setForm({
      topic: "",
      language: "English",
      difficulty: "Medium",
      numQuestions: 5,
      requirements: "",
    });
    setBusy(false);

    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const update = (patch) => setForm((f) => ({ ...f, ...patch }));
  const canGenerate = form.topic.trim().length > 0 && !busy;

  const handleGenerate = async () => {
    if (!canGenerate) {
      return;
    }
    setBusy(true);
    await new Promise((r) => setTimeout(r, 300));
    onGenerate?.({
      topic: form.topic.trim(),
      language: form.language,
      difficulty: form.difficulty,
      numQuestions: Number(form.numQuestions),
      requirements: form.requirements.trim(),
    });
    setBusy(false);
    onClose();
  };

  if (!open) return null;

  return (
    <div className="cqm-backdrop" onMouseDown={onClose}>
      <div className="cqm-modal" onMouseDown={(e) => e.stopPropagation()}>
        <button className="cqm-close" onClick={onClose} aria-label="Close">
          ✕
        </button>

        <h3 className="cqm-title">Create New Quiz</h3>
        <p className="cqm-sub muted">
          Configure your AI-generated quiz parameters
        </p>

        <Input
          label="Topic"
          name="topic"
          placeholder="e.g., JavaScript Fundamentals, World History, Biology"
          value={form.topic}
          onChange={(e) => update({ topic: e.target.value })}
        />

        <div className="cqm-row">
          <label className="field">
            <span className="label">Language</span>
            <select
              className="control"
              value={form.language}
              onChange={(e) => update({ language: e.target.value })}
            >
              <option>English</option>
              <option>Spanish</option>
              <option>German</option>
              <option>French</option>
              <option>Portuguese</option>
            </select>
          </label>

          <label className="field">
            <span className="label">Difficulty</span>
            <select
              className="control"
              value={form.difficulty}
              onChange={(e) => update({ difficulty: e.target.value })}
            >
              <option>Easy</option>
              <option>Medium</option>
              <option>Hard</option>
            </select>
          </label>
        </div>

        <div className="cqm-row">
          <label className="field">
            <span className="label">Number of Questions</span>
            <select
              className="control"
              value={String(form.numQuestions)}
              onChange={(e) => update({ numQuestions: Number(e.target.value) })}
            >
              <option value="5">5 Questions</option>
              <option value="10">10 Questions</option>
              <option value="15">15 Questions</option>
              <option value="20">20 Questions</option>
            </select>
          </label>
          <div className="field cqm-spacer" />
        </div>

        <label className="field">
          <span className="label">Special Requirements (Optional)</span>
          <textarea
            className="control cqm-textarea"
            placeholder="Any specific focus areas, question types, or requirements..."
            rows={3}
            value={form.requirements}
            onChange={(e) => update({ requirements: e.target.value })}
          />
        </label>

        <div className="cqm-actions">
          <Button
            className="cqm-generate"
            onClick={handleGenerate}
            disabled={!canGenerate}
          >
            {busy ? "Generating..." : "Generate Quiz"}
          </Button>
        </div>
      </div>
    </div>
  );
}
