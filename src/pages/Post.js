import { useState } from "react";
import "../App.css";

function Post() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!title || !description) {
      alert("Please fill all fields");
      return;
    }

    fetch("http://localhost:5000/posts", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title,
        description,
        status: "Open",
      }),
    })
      .then((res) => res.json())
      .then(() => {
        alert("Post added ✅");
        setTitle("");
        setDescription("");
      })
      .catch((err) => {
        console.log(err);
        alert("Error adding post ❌");
      });
  };

  return (
    <div className="container">
      <h2>Add a Post ✍️</h2>

      <form onSubmit={handleSubmit} className="card">
        <input
          type="text"
          placeholder="Enter title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <textarea
          placeholder="Enter description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        ></textarea>

        <button type="submit">Submit 🚀</button>
      </form>
    </div>
  );
}

export default Post;