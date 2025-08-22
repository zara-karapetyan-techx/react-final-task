import { Brain } from "lucide-react";
import { Users } from "lucide-react";
import { Trophy } from "lucide-react";
import { TrendingUp } from "lucide-react";

import "./Features.css";

const items = [
  {
    icon: <Brain />,
    title: "AI-Powered",
    text: "Advanced AI generates contextual questions based on your specifications",
  },

  {
    icon: <Users />,
    title: "Multi-Language",
    text: "Create quizzes in multiple languages for global teams",
  },

  {
    icon: <Trophy />,
    title: "Performance Analytics",
    text: "Detailed insights and performance tracking for all assessments",
  },

  {
    icon: <TrendingUp />,
    title: "Scalable Platform",
    text: "Enterprise-grade infrastructure supporting unlimited users",
  },
];

export default function Features() {
  return (
    <section className="features">
      <div className="container">
        <h2 className="center">Enterprise Features</h2>
        <div className="grid">
          {items.map((it) => (
            <article key={it.title} className="card">
              <div className="icon">{it.icon}</div>
              <div className="ft-title">{it.title}</div>
              <div className="ft-text muted">{it.text}</div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
