import { useState } from "react";

function validateItem(item) {
  if (!item || typeof item !== "object") return false;
  if (!item.id || !item.name || !item.type || !item.status) return false;
  return true;
}

function ItemCard({ item, onRefresh }) {
  var [showClaim, setShowClaim] = useState(false);
  var [claimName, setClaimName] = useState("");
  var [claimPhone, setClaimPhone] = useState("");
  var [loading, setLoading] = useState(false);
  var [hovered, setHovered] = useState(false);

  if (!validateItem(item)) return null;

  function formatDate(dateStr) {
    if (!dateStr) return "Date unknown";
    var d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    var months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return d.getDate() + " " + months[d.getMonth()] + " " + d.getFullYear();
  }

  function handleClaim() {
    if (!claimName.trim() || !claimPhone.trim()) {
      alert("Please enter your name and phone number");
      return;
    }

    setLoading(true);

    fetch("http://localhost:5050/claim/" + item.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: claimName, phone: claimPhone }),
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data.error) {
          alert("Error: " + data.error);
        } else {
          setShowClaim(false);
          setClaimName("");
          setClaimPhone("");
          if (onRefresh) onRefresh();
        }
        setLoading(false);
      })
      .catch(function() {
        alert("Cannot reach server. Make sure backend is running.");
        setLoading(false);
      });
  }

  function handleMouseOver() { setHovered(true); }
  function handleMouseOut() { setHovered(false); }

  var claimLabel = item.type === "lost" ? "I Found This" : "This Is Mine";

  return (
    <div
      className={"item-card" + (item.status === "Claimed" ? " claimed" : "")}
      onMouseOver={handleMouseOver}
      onMouseOut={handleMouseOut}
      style={{ outline: hovered ? "2px solid var(--accent)" : "2px solid transparent" }}
    >
      {item.image ? (
        <img src={item.image} alt={item.name} className="item-card-img" />
      ) : (
        <div className="item-card-img-placeholder">
          {item.type === "lost" ? "?" : "!"}
        </div>
      )}

      <div className="item-card-body">
        <div className="item-card-top">
          <h3>{item.name}</h3>
          <span className={"badge badge-" + item.type}>{item.type}</span>
        </div>

        {item.category && (
          <span className="badge badge-cat" style={{ marginBottom: 10, display: "inline-block" }}>
            {item.category}
          </span>
        )}

        <p className="item-desc">{item.description}</p>

        <div className="item-meta">
          {item.location && (
            <div className="item-meta-row">
              <span className="meta-icon">&#128205;</span>
              {item.location}
            </div>
          )}
          {item.date && (
            <div className="item-meta-row">
              <span className="meta-icon">&#128197;</span>
              {formatDate(item.date)}
            </div>
          )}
          {item.phone && (
            <div className="item-meta-row">
              <span className="meta-icon">&#128222;</span>
              {item.phone}
            </div>
          )}
        </div>
      </div>

      <div className="item-card-footer">
        <span className={"badge badge-" + (item.status === "Claimed" ? "claimed" : "pending")}>
          {item.status}
        </span>

        {item.status === "Claimed" && item.claimer && (
          <span className="claimer-info">
            Claimed by {item.claimer.name}
          </span>
        )}

        {item.status !== "Claimed" && !showClaim && (
          <button
            className="btn btn-sm btn-primary"
            onClick={function() { setShowClaim(true); }}
          >
            {claimLabel}
          </button>
        )}

        {item.status !== "Claimed" && showClaim && (
          <button
            className="btn btn-sm btn-outline"
            onClick={function() { setShowClaim(false); }}
          >
            Cancel
          </button>
        )}
      </div>

      {showClaim && item.status !== "Claimed" && (
        <div className="claim-panel">
          <input
            placeholder="Your name *"
            value={claimName}
            onChange={function(e) { setClaimName(e.target.value); }}
            onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
            onMouseOut={function(e) { e.target.style.borderColor = claimName ? "var(--accent)" : "var(--border)"; }}
          />
          <input
            placeholder="Phone number *"
            value={claimPhone}
            onChange={function(e) { setClaimPhone(e.target.value); }}
            onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
            onMouseOut={function(e) { e.target.style.borderColor = claimPhone ? "var(--accent)" : "var(--border)"; }}
          />
          <button
            className="btn btn-sm btn-success"
            onClick={handleClaim}
            disabled={loading}
          >
            {loading ? "Saving..." : "Confirm"}
          </button>
        </div>
      )}
    </div>
  );
}

export default ItemCard;