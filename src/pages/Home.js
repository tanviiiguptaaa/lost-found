import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function Home() {
  var nav = useNavigate();
  var [counts, setCounts] = useState({ lost: 0, found: 0, claimed: 0 });

  useEffect(function() {
    fetch("http://localhost:5050/items")
      .then(function(r) { return r.json(); })
      .then(function(items) {
        setCounts({
          lost: items.filter(function(i) { return i.type === "lost"; }).length,
          found: items.filter(function(i) { return i.type === "found"; }).length,
          claimed: items.filter(function(i) { return i.status === "Claimed"; }).length,
        });
      })
      .catch(function() {});
  }, []);

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <h1>Reuniting people with what <span>matters</span></h1>
          <p>
            Lost something on campus? Found something that isn't yours?
            Our platform connects people quickly and easily.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={function() { nav("/lost"); }}>
              I Lost Something
            </button>
            <button
              className="btn btn-outline"
              onClick={function() { nav("/found"); }}
              onMouseOver={function(e) { e.currentTarget.style.background = "var(--accent-light)"; }}
              onMouseOut={function(e) { e.currentTarget.style.background = "transparent"; }}
            >
              I Found Something
            </button>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1586769852044-692d6e3703f0?w=800&q=80"
            alt="Lost and found items collected on a table"
          />
          <div className="hero-badge">
            <span>{counts.claimed}</span> items reunited so far
          </div>
        </div>
      </section>

      <article className="stats-row">
        <div className="stat-card">
          <div className="number">{counts.lost}</div>
          <div className="label">Items reported lost</div>
        </div>
        <div className="stat-card">
          <div className="number">{counts.found}</div>
          <div className="label">Items reported found</div>
        </div>
        <div className="stat-card">
          <div className="number">{counts.claimed}</div>
          <div className="label">Successful reunions</div>
        </div>
      </article>

      <aside style={{ maxWidth: 1200, margin: "0 auto", padding: "0 60px 60px" }}>
        <div style={{
          background: "var(--accent-light)",
          border: "1px solid var(--accent)",
          borderRadius: 12,
          padding: "16px 24px",
          fontSize: 14,
          color: "var(--accent-dark)"
        }}>
          <strong>Tip:</strong> Always include a clear photo and your contact number when reporting an item — it speeds up reunions!
        </div>
      </aside>
    </>
  );
}

export default Home;