import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ICON = "/static/dist/icon.png";

export function Brand() {
  return (
    <div className="brand">
      <Link to="/" className="icon-link">
        <img className="brand-logo" src={ICON} alt="Heaven's Door logo" />
      </Link>
      <h1>Heaven's Door</h1>
    </div>
  );
}

/** Minimal header (logo + About) for the auth pages. */
export function SimpleHeader() {
  return (
    <header className="topbar">
      <Link className="about-link" to="/about">
        About
      </Link>
      <Brand />
    </header>
  );
}

/** Full header with auth state (chat + apply pages). */
export function Header({ requireAuth = false }: { requireAuth?: boolean }) {
  const { isAuthed, email, logout } = useAuth({ requireAuth });
  return (
    <header className="topbar">
      <Link className="about-link" to="/about">
        About
      </Link>
      {!isAuthed && (
        <>
          <Link className="auth-user-container" style={{ marginRight: "6rem" }} to="/auth/login">
            Login
          </Link>
          <Link className="auth-user-container" to="/auth/signup">
            Sign up
          </Link>
        </>
      )}
      <Brand />
      {isAuthed && (
        <div id="auth-user" className="auth-user-container" style={{ display: "flex" }}>
          <span id="user-email" className="user-email">
            {email}
          </span>
          <div className="user-dropdown">
            <Link to="/apply-candidate">Apply as Candidate</Link>
            <hr />
            <button id="logoutBtn" onClick={logout}>
              Logout
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
