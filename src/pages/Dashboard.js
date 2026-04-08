import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
var API = "http://localhost:5050";
var ALL_CATEGORIES = ["Electronics", "Clothing", "Books", "Accessories", "ID/Cards", "Keys", "Bag", "Other"];
function Dashboard() {
  var [items, setItems] = useState([]);
  var [search, setSearch] = useState("");
  var [filter, setFilter] = useState("all");    
  var [sortBy, setSortBy] = useState("newest");  
  var [activeCats, setActiveCats] = useState([]);
  var [loading, setLoading] = useState(true);
  var [error, setError] = useState(null);

  function load() {
    setLoading(true);
    setError(null);
    fetch(API + "/items")
      .then(function(res) { return res.json(); })
      .then(function(data) {
        setItems(data);
        setLoading(false);
      })
      .catch(function() {
        setError("Cannot reach server. Make sure backend is running: cd backend && node server.js");
        setLoading(false);
      });
  }

  useEffect(function() { load(); }, []);

  function toggleCategory(cat) {
    setActiveCats(function(prev) {
      if (prev.includes(cat)) {
        return prev.filter(function(c) { return c !== cat; });
      } else {
        return prev.concat([cat]);
      }
    });
  }

  var filtered = items.filter(function(item) {
    if (filter !== "all" && item.type !== filter) return false;

    if (activeCats.length > 0 && !activeCats.includes(item.category)) return false;

    var q = search.toLowerCase();
    if (!q) return true;
    return (
      (item.name && item.name.toLowerCase().includes(q)) ||
      (item.location && item.location.toLowerCase().includes(q)) ||
      (item.description && item.description.toLowerCase().includes(q))
    );
  });

  filtered = filtered.slice().sort(function(a, b) {
    if (sortBy === "newest") return b.id - a.id;
    if (sortBy === "oldest") return a.id - b.id;
    if (sortBy === "az") return a.name.localeCompare(b.name);
    if (sortBy === "claimed") {
      if (a.status === "Claimed" && b.status !== "Claimed") return -1;
      if (b.status === "Claimed" && a.status !== "Claimed") return 1;
      return 0;
    }
    return 0;
  });

  var lostCount = items.filter(function(i) { return i.type === "lost"; }).length;
  var foundCount = items.filter(function(i) { return i.type === "found"; }).length;
  var claimedCount = items.filter(function(i) { return i.status === "Claimed"; }).length;

  return (
    <div className="dashboard-page">
      <div className="dashboard-header">
        <div>
          <h2>Browse Items</h2>
          <p>{lostCount} lost &middot; {foundCount} found &middot; {claimedCount} reunited</p>
        </div>
      </div>

      <div className="controls-bar">
        <input
          id="search-box"
          placeholder="Search by name, location or description..."
          value={search}
          onChange={function(e) { setSearch(e.target.value); }}
          onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
          onMouseOut={function(e) { e.target.style.borderColor = search ? "var(--accent)" : "var(--border)"; }}
        />

        <div className="filter-tabs">
          {["all", "lost", "found"].map(function(f) {
            return (
              <button
                key={f}
                className={"filter-tab" + (filter === f ? " active" : "")}
                onClick={function() { setFilter(f); }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            );
          })}
        </div>
      </div>

      <div className="sort-row">
        <span>Sort by:</span>
        {[
          { value: "newest", label: "Newest First" },
          { value: "oldest", label: "Oldest First" },
          { value: "az", label: "A to Z" },
          { value: "claimed", label: "Claimed First" },
        ].map(function(opt) {
          return (
            <label
              key={opt.value}
              className={"sort-option" + (sortBy === opt.value ? " active" : "")}
            >
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={sortBy === opt.value}
                onChange={function() { setSortBy(opt.value); }}
              />
              {opt.label}
            </label>
          );
        })}
      </div>

      
      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          Loading items...
        </div>
      )}

      {error && (
        <div className="loading" style={{ color: "var(--danger)" }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div className="items-grid">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="icon">&#128269;</div>
              <h3>No items found</h3>
              <p>Try a different search, filter or category</p>
            </div>
          ) : (
            filtered.map(function(item) {
              return <ItemCard key={item.id} item={item} onRefresh={load} />;
            })
          )}
        </div>
      )}
    </div>
  );
}

export default Dashboard;