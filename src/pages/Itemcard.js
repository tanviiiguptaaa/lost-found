// Reusable ItemCard component — demonstrates React Props (Module 7)
import PropTypes from "prop-types";
import { useState } from "react";

function ItemCard({ item, onClaim, onRefresh }) {
  const [showClaim, setShowClaim] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [loading, setLoading] = useState(false);

  const handleClaim = async () => {
    if (!form.name.trim() || !form.phone.trim()) {
      alert("Name & phone are required");
      return;
    }
    setLoading(true);
    try {
      // BUG FIX: use item.id instead of array index
      await fetch(`http://localhost:5050/claim/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      setShowClaim(false);
      setForm({ name: "", phone: "" });
      if (onRefresh) onRefresh();
    } catch (err) {
      alert("Error claiming item. Try again.");
    }
    setLoading(false);
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "Date unknown";
    try {
      return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className={`item-card ${item.status === "Claimed" ? "claimed" : ""}`}>
      {/* Image */}
      {item.image ? (
        <img src={item.image} alt={item.name} className="item-card-img" />
      ) : (
        <div className="item-card-img-placeholder">
          {item.type === "lost" ? "🔍" : "📦"}
        </div>
      )}

      {/* Body */}
      <div className="item-card-body">
        <div className="item-card-top">
          <h3>{item.name}</h3>
          <span className={`badge badge-${item.type}`}>
            {item.type}
          </span>
        </div>

        <p className="item-desc">{item.description}</p>

        <div className="item-meta">
          {item.location && (
            <div className="item-meta-row">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
              {item.location}
            </div>
          )}
          {item.date && (
            <div className="item-meta-row">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
              {formatDate(item.date)}
            </div>
          )}
          {item.phone && (
            <div className="item-meta-row">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 014.07 13a19.79 19.79 0 01-3.07-8.67A2 2 0 012.98 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L7.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/></svg>
              {item.phone}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="item-card-footer">
        <span className={`badge badge-${item.status === "Claimed" ? "claimed" : "pending"}`}>
          {item.status}
        </span>

        {item.status === "Claimed" && item.claimer && (
          <span className="claimer-info">
            ✓ {item.claimer.name} · {item.claimer.phone}
          </span>
        )}

        {item.status !== "Claimed" && !showClaim && (
          <button
            className="btn btn-sm btn-primary"
            onClick={() => setShowClaim(true)}
          >
            {item.type === "lost" ? "I Found This" : "This Is Mine"}
          </button>
        )}

        {item.status !== "Claimed" && showClaim && (
          <button
            className="btn btn-sm btn-outline"
            onClick={() => setShowClaim(false)}
          >
            Cancel
          </button>
        )}
      </div>

      {/* Claim Form Panel */}
      {showClaim && item.status !== "Claimed" && (
        <div className="claim-panel">
          <input
            placeholder="Your name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            onMouseOver={(e) => e.target.style.borderColor = "var(--accent)"}
            onMouseOut={(e) => e.target.style.borderColor = form.name ? "var(--accent)" : "var(--border)"}
          />
          <input
            placeholder="Phone number *"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            onMouseOver={(e) => e.target.style.borderColor = "var(--accent)"}
            onMouseOut={(e) => e.target.style.borderColor = form.phone ? "var(--accent)" : "var(--border)"}
          />
          <button
            className="btn btn-sm btn-success"
            onClick={handleClaim}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Confirm"}
          </button>
        </div>
      )}
    </div>
  );
}

// Module 7: Props Validation
ItemCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string,
    location: PropTypes.string,
    date: PropTypes.string,
    phone: PropTypes.string,
    type: PropTypes.oneOf(["lost", "found"]).isRequired,
    status: PropTypes.string.isRequired,
    image: PropTypes.string,
    claimer: PropTypes.shape({
      name: PropTypes.string,
      phone: PropTypes.string,
    }),
  }).isRequired,
  onRefresh: PropTypes.func,
};

export default ItemCard;