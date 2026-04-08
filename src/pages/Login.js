import { useState } from "react";
import { useNavigate } from "react-router-dom";

function Login() {
  var [user, setUser] = useState({ name: "", reg: "", phone: "" });
  var [loading, setLoading] = useState(false);
  var [toast, setToast] = useState(null);
  var [errors, setErrors] = useState({});
  var nav = useNavigate();

  function showToast(msg, type) {
    setToast({ msg: msg, type: type || "success" });
    setTimeout(function() { setToast(null); }, 3000);
  }

  function handleChange(field) {
    return function(e) {
      setUser(function(prev) { return { ...prev, [field]: e.target.value }; });
      if (errors[field]) setErrors(function(prev) { return { ...prev, [field]: "" }; });
    };
  }

  function validate() {
    var newErrors = {};
    if (!user.name.trim()) newErrors.name = "Name is required";
    if (!user.reg.trim()) newErrors.reg = "Register number is required";
    if (!user.phone.trim()) newErrors.phone = "Phone is required";
    else if (!/^\d{10}$/.test(user.phone.trim())) newErrors.phone = "Enter valid 10-digit number";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }

  function login() {
    if (!validate()) {
      showToast("Please fix the errors", "error");
      return;
    }

    setLoading(true);
    setTimeout(function() {
      localStorage.setItem("user", JSON.stringify(user));
      showToast("Logged in successfully!", "success");
      setTimeout(function() { nav("/dashboard"); }, 1000);
      setLoading(false);
    }, 600);
  }

  return (
    <div className="login-page">
      <div className="login-left">
        <h2>Your campus,<br />your <span>community</span></h2>
        <p>Log in to report lost items, claim found ones, and help connect your campus.</p>
      </div>

      <div className="login-right">
        <div className="login-box">
          <h3>Welcome</h3>
          <p>Enter your details to continue</p>

          <fieldset style={{ marginTop: 24 }}>
            <legend>Your Info</legend>

            <div className="form-group">
              <label>Full Name <span className="req">*</span></label>
              <input
                placeholder="Your full name"
                value={user.name}
                onChange={handleChange("name")}
                onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
                onMouseOut={function(e) { e.target.style.borderColor = errors.name ? "var(--danger)" : "var(--border)"; }}
                style={{ borderColor: errors.name ? "var(--danger)" : "var(--border)" }}
              />
              {errors.name && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.name}</p>}
            </div>

            <div className="form-group">
              <label>Register Number <span className="req">*</span></label>
              <input
                placeholder="e.g. 22BCE1234"
                value={user.reg}
                onChange={handleChange("reg")}
                onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
                onMouseOut={function(e) { e.target.style.borderColor = errors.reg ? "var(--danger)" : "var(--border)"; }}
                style={{ borderColor: errors.reg ? "var(--danger)" : "var(--border)" }}
              />
              {errors.reg && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.reg}</p>}
            </div>

            <div className="form-group">
              <label>Phone Number <span className="req">*</span></label>
              <input
                placeholder="10-digit mobile number"
                value={user.phone}
                onChange={handleChange("phone")}
                onMouseOver={function(e) { e.target.style.borderColor = "var(--accent)"; }}
                onMouseOut={function(e) { e.target.style.borderColor = errors.phone ? "var(--danger)" : "var(--border)"; }}
                style={{ borderColor: errors.phone ? "var(--danger)" : "var(--border)" }}
              />
              {errors.phone && <p style={{ color: "var(--danger)", fontSize: 12, marginTop: 4 }}>{errors.phone}</p>}
            </div>
          </fieldset>

          <button
            className="btn btn-primary form-submit"
            onClick={login}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </div>
      </div>

      {toast && <div className={"toast " + toast.type}>{toast.msg}</div>}
    </div>
  );
}

export default Login;