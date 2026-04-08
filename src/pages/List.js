import { useEffect, useState } from "react";

function List() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [claimer, setClaimer] = useState({});

  const fetchData = () => {
    fetch("http://localhost:5050/items")
      .then((r) => r.json())
      .then(setItems);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleClaim = (index) => {
    const name = prompt("Enter your name:");
    const phone = prompt("Enter your phone:");

    if (!name || !phone) {
      alert("Required!");
      return;
    }

    fetch(`http://localhost:5050/claim/${index}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, phone }),
    }).then(() => fetchData());
  };

  const filtered = items.filter(
    (i) =>
      i.name?.toLowerCase().includes(search.toLowerCase()) ||
      i.location?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="list">
      <input
        placeholder="Search by name or location"
        onChange={(e) => setSearch(e.target.value)}
      />

      {filtered.map((item, i) => (
        <div
          key={i}
          className="card"
          style={{
            background: item.status === "Claimed" ? "#d4edda" : "#f8d7da",
          }}
        >
          {item.image && <img src={item.image} alt="" />}

          <h3>{item.name}</h3>
          <p>{item.description}</p>
          <p>{item.location}</p>

          <strong>Status: {item.status}</strong>

          {item.status === "Pending" && (
            <button onClick={() => handleClaim(i)}>
              I Found / Claim This
            </button>
          )}

          {item.claimer && (
            <p>
              Contact: {item.claimer.name} ({item.claimer.phone})
            </p>
          )}
        </div>
      ))}
    </div>
  );
}

export default List;