import "./Stats.css";

export default function Stats() {
  return (
    <section className="stats">
      <div className="container stats-row">
        <div className="stat">
          <div className="num">10M+</div>
          <div className="lbl muted">Quizzes Created</div>
        </div>
        <div className="stat">
          <div className="num">500K+</div>
          <div className="lbl muted">Active Users</div>
        </div>
        <div className="stat">
          <div className="num">99.9%</div>
          <div className="lbl muted">Uptime SLA</div>
        </div>
      </div>
    </section>
  );
}
