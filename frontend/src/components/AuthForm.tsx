import { FormEvent, ReactNode, useState } from "react";

interface Props {
  title: string;
  buttonLabel: string;
  onSubmit: (email: string, password: string) => Promise<string | void>;
  minLength?: number;
  footer: ReactNode;
}

/** Shared email/password card used by Login and Signup. */
export default function AuthForm({ title, buttonLabel, onSubmit, minLength, footer }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      const msg = await onSubmit(email, password);
      if (msg) setSuccess(msg);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-card">
      <h2>{title}</h2>
      <form onSubmit={submit}>
        <label htmlFor="email">Email</label>
        <input
          type="email"
          id="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          type="password"
          id="password"
          required
          minLength={minLength}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <div className="spinner" style={{ display: busy ? "block" : "none" }} />
        <button type="submit" disabled={busy}>
          {buttonLabel}
        </button>
        <div className="error" style={{ display: error ? "block" : "none" }}>
          {error}
        </div>
        <div className="success" style={{ display: success ? "block" : "none" }}>
          {success}
        </div>
      </form>
      <p>{footer}</p>
    </div>
  );
}
