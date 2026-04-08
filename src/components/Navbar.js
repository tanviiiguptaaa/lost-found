import { Link, NavLink, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const logout = () => {
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" id="navbar-brand">
        <span className="dot"></span>
        Lost &amp; Found
      </Link>

      <div className="navbar-links">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/dashboard">Browse</NavLink>
        <NavLink to="/lost">Report Lost</NavLink>
        <NavLink to="/found">Report Found</NavLink>

        {user ? (
          <button
            onClick={logout}
            className="btn btn-outline btn-sm"
            style={{ marginLeft: 8 }}
          >
            Logout ({user.name})
          </button>
        ) : (
          <NavLink to="/login" className="nav-login">Login</NavLink>
        )}
      </div>
    </nav>
  );
}

export default Navbar;