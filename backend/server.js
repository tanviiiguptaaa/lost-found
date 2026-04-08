const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
const PORT = 5050;
const file = "./data.json";

app.use(cors());
app.use(express.json({ limit: "10mb" }));

function read() {
  try {
    return JSON.parse(fs.readFileSync(file));
  } catch {
    return [];
  }
}

function write(data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

app.get("/items", (req, res) => {
  const data = read();
  res.json(data);
});

app.post("/items", (req, res) => {
  const { name, description, location, date, type, image, phone, category } = req.body;

  if (!name || !description) {
    return res.status(400).json({ error: "Name and description are required" });
  }

  const data = read();

  const newItem = {
    id: Date.now(),
    name,
    description,
    location: location || "",
    date: date || "",
    type,
    image: image || "",
    phone: phone || "",
    category: category || "Other",
    status: "Pending",
    claimer: null,
    createdAt: new Date().toISOString(),
  };

  data.push(newItem);
  write(data);

  res.json({ message: "Item added successfully", item: newItem });
});

app.put("/claim/:id", (req, res) => {
  const data = read();
  const id = parseInt(req.params.id);
  const { name, phone } = req.body;

  if (!name || !phone) {
    return res.status(400).json({ error: "Name and phone required" });
  }

  const itemIndex = data.findIndex((item) => item.id === id);

  if (itemIndex === -1) {
    return res.status(404).json({ error: "Item not found" });
  }

  data[itemIndex].status = "Claimed";
  data[itemIndex].claimer = { name, phone };

  write(data);

  res.json({ message: "Item claimed successfully", item: data[itemIndex] });
});

app.delete("/items/:id", (req, res) => {
  let data = read();
  const id = parseInt(req.params.id);
  data = data.filter((item) => item.id !== id);
  write(data);
  res.json({ message: "Item deleted" });
});

app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});