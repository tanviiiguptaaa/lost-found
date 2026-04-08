import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";

var API = "http://localhost:5050";

var CATEGORIES = ["Electronics", "Clothing", "Books", "Accessories", "ID/Cards", "Keys", "Bag", "Other"];

function Lost() {
  var [form, setForm] = useState({
    name: "",
    description: "",
    location: "",
    phone: "",
    date: "",
    image: "",
    category: "Other",
  });

  var [urgency, setUrgency] = useState("normal");

  var [loading, setLoading] = useState(false);
  var [toast, setToast] = useState(null);
  var [errors, setErrors] = useState({});

  var canvasRef = useRef(null);
  var isDrawing = useRef(false);
  var lastPos = useRef({ x: 0, y: 0 });
  var [brushColor, setBrushColor] = useState("#e8572a");
  var [brushSize, setBrushSize] = useState(4);
  var [useCanvas, setUseCanvas] = useState(false);

  var nav = useNavigate();

  useEffect(function() {
    if (!useCanvas || !canvasRef.current) return;
    var canvas = canvasRef.current;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
  }, [useCanvas]);

  function getPos(canvas, e) {
    var rect = canvas.getBoundingClientRect();
    var clientX = e.touches ? e.touches[0].clientX : e.clientX;
    var clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function startDraw(e) {
    isDrawing.current = true;
    lastPos.current = getPos(canvasRef.current, e);
  }

  function draw(e) {
    if (!isDrawing.current) return;
    var canvas = canvasRef.current;
    var ctx = canvas.getContext("2d");
    var pos = getPos(canvas, e);
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lastPos.current.x, lastPos.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    lastPos.current = pos;
  }

  function stopDraw() { isDrawing.current = false; }

  function clearCanvas() {
    var canvas = canvasRef.current;
    var ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  function saveCanvasAsImage() {
    if (!canvasRef.current) return;
    var dataUrl = canvasRef.current.toDataURL("image/png");
    setForm(function(prev) { return { ...prev, image: dataUrl }; });
    showToast("Sketch saved as item image!", "success");
  }

  function handleImage(e) {
    var file = e.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onloadend = function() {
      setForm(function(prev) { return { ...prev, image: reader.result }; });
    };
    reader.readAsDataURL(file);
  }

  function showToast(msg, type) {
    setToast({ msg: msg, type: type || "success" });
    setTimeout(function() { setToast(null); }, 4000);
  }

  function handleChange(field) {
    return function(e) {
      var value = e.target.value;
      setForm(function(prev) { return { ...prev, [field]: value }; });
      // Clear error on change
      if (errors[field]) {
        setErrors(function(prev) { return { ...prev, [field]: "" }; });
      }
    };
  }

  function validate() {
    var newErrors = {};
    if (!form.name.trim()) newErrors.name = "Item name is required";
    if (!form.description.trim()) newErrors.description = "Description is required";
    if (!form.location.trim()) newErrors.location = "Location is required";
    if (!form.phone.trim()) newErrors.phone = "Contact number is required";
    else if (!/^\d{10}$/.test(form.phone.trim())) newErrors.phone = "Enter a valid 10-digit number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function submit() {
    if (!validate()) {
      showToast("Please fix the errors below", "error");
      return;
    }

    setLoading(true);

    var payload = {
      name: form.name,
      description: form.description + (urgency === "urgent" ? " [URGENT]" : ""),
      location: form.location,
      phone: form.phone,
      date: form.date,
      image: form.image,
      category: form.category,
      type: "lost",
    };

    fetch(API + "/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function(res) { return res.json(); })
      .then(function(data) {
        if (data.error) {
          showToast(data.error, "error");
        } else {
          showToast("Lost item reported successfully!", "success");
          setTimeout(function() { nav("/dashboard"); }, 1500);
        }
        setLoading(false);
      })
      .catch(function() {
        showToast("Cannot reach server. Run: cd backend && node server.js", "error");
        setLoading(false);
      });
  }

  return (
    <div className="form-page">
      <div className="form-header">
        <span className="tag">Report</span>
        <h2>Lost Item</h2>
        <p>Fill in the details and we'll help you find it.</p>
      </div>

      <div className="form-card">

        <fieldset>
          <legend>Item Details</legend>

          <div className="form-group">
            <label>Item Name <span className="req">*</span></label>
            <input
              placeholder="e.g. Blue water bottle"
              value={form.name}
              onChange={handleChange("name")}
              onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
              onMouseOut={function(e) { e.target.style.borderColor = errors.name ? "var(--danger)" : form.name ? "var(--accent)" : "var(--border)"; }}
              style={{ borderColor: errors.name ? "var(--danger)" : "var(--border)" }}
            />
            {errors.name && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.name}</p>}
          </div>

          <div className="form-group">
            <label>Description <span className="req">*</span></label>
            <textarea
              placeholder="Color, brand, size, identifying features..."
              value={form.description}
              onChange={handleChange("description")}
              style={{ borderColor: errors.description ? "var(--danger)" : "var(--border)" }}
            />
            {errors.description && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.description}</p>}
          </div>

          <div className="form-group">
            <label>Category</label>
            <div className="radio-group">
              {CATEGORIES.map(function(cat) {
                return (
                  <label
                    key={cat}
                    className={"radio-option" + (form.category === cat ? " selected" : "")}
                  >
                    <input
                      type="radio"
                      name="category"
                      value={cat}
                      checked={form.category === cat}
                      onChange={function() { setForm(function(prev) { return { ...prev, category: cat }; }); }}
                    />
                    {cat}
                  </label>
                );
              })}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Where &amp; When</legend>

          <div className="form-group">
            <label>Last Seen Location <span className="req">*</span></label>
            <input
              placeholder="e.g. Library 2nd floor, Canteen..."
              value={form.location}
              onChange={handleChange("location")}
              onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
              onMouseOut={function(e) { e.target.style.borderColor = "var(--border)"; }}
              style={{ borderColor: errors.location ? "var(--danger)" : "var(--border)" }}
            />
            {errors.location && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.location}</p>}
          </div>

          <div className="form-group">
            <label>Date &amp; Time Lost</label>
            <input
              type="datetime-local"
              value={form.date}
              onChange={handleChange("date")}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>Contact</legend>

          <div className="form-group">
            <label>Your Phone Number <span className="req">*</span></label>
            <input
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={handleChange("phone")}
              style={{ borderColor: errors.phone ? "var(--danger)" : "var(--border)" }}
            />
            {errors.phone && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.phone}</p>}
          </div>

          <div className="form-group">
            <label>Urgency Level</label>
            <div className="radio-group">
              {[
                { value: "normal", label: "Normal" },
                { value: "urgent", label: "Urgent — needed soon!" },
              ].map(function(opt) {
                return (
                  <label
                    key={opt.value}
                    className={"radio-option" + (urgency === opt.value ? " selected" : "")}
                  >
                    <input
                      type="radio"
                      name="urgency"
                      value={opt.value}
                      checked={urgency === opt.value}
                      onChange={function() { setUrgency(opt.value); }}
                    />
                    {opt.label}
                  </label>
                );
              })}
            </div>
          </div>
        </fieldset>

        <fieldset>
          <legend>Item Photo / Sketch</legend>

          <div className="form-group">
            <label className={"checkbox-option" + (useCanvas ? " selected" : "")}
              style={{ display: "inline-flex", marginBottom: 14 }}>
              <input
                type="checkbox"
                checked={useCanvas}
                onChange={function(e) { setUseCanvas(e.target.checked); }}
              />
              Draw a sketch instead of uploading a photo
            </label>
          </div>

          {useCanvas ? (
            <div>
              <div className="canvas-wrap">
                <canvas
                  ref={canvasRef}
                  width={480}
                  height={220}
                  onMouseDown={startDraw}
                  onMouseMove={draw}
                  onMouseUp={stopDraw}
                  onMouseLeave={stopDraw}
                  onTouchStart={startDraw}
                  onTouchMove={draw}
                  onTouchEnd={stopDraw}
                />
                <div className="canvas-tools">
                  <div className="color-picker-wrap">
                    <span>Color:</span>
                    <input
                      type="color"
                      value={brushColor}
                      onChange={function(e) { setBrushColor(e.target.value); }}
                    />
                  </div>
                  <div className="color-picker-wrap">
                    <span>Size: {brushSize}px</span>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={brushSize}
                      onChange={function(e) { setBrushSize(parseInt(e.target.value)); }}
                      style={{ width: 80 }}
                    />
                  </div>
                  <button onClick={clearCanvas}>Clear</button>
                  <button onClick={saveCanvasAsImage}>Use This Sketch</button>
                </div>
              </div>
              {form.image && form.image.startsWith("data:image/png") && (
                <p style={{ fontSize: 12, color: "var(--success)", marginTop: 8 }}>
                  Sketch saved as item image
                </p>
              )}
            </div>
          ) : (
            <div className="file-upload">
              <input type="file" accept="image/*" onChange={handleImage} />
              <div className="upload-icon">&#128247;</div>
              <p>Click to upload a photo of the item</p>
            </div>
          )}

          {form.image && !useCanvas && (
            <div className="image-preview">
              <img src={form.image} alt="Preview" />
            </div>
          )}
        </fieldset>

        <button
          className="btn btn-primary form-submit"
          onClick={submit}
          disabled={loading}
        >
          {loading ? "Submitting..." : "Report Lost Item"}
        </button>
      </div>

      {toast && <div className={"toast " + toast.type}>{toast.msg}</div>}
    </div>
  );
}

export default Lost;