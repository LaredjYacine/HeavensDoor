import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

export const TOKEN_KEY = "access_token";

export function useAuth(options: { requireAuth?: boolean } = {}) {
  const navigate = useNavigate();
  const [token] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [email, setEmail] = useState<string>("");

  useEffect(() => {
    if (!token) {
      if (options.requireAuth) navigate("/auth/login");
      return;
    }
    fetch("/auth/me", { headers: { Authorization: `Bearer ${token}` } })
      .then(async (res) => {
        if (!res.ok) throw new Error("Not authenticated");
        const data = await res.json();
        const user = data.user;
        setEmail(user.email || user.user_metadata?.email || "User");
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        window.location.href = "/auth/login";
      });
  }, [token, options.requireAuth, navigate]);

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    window.location.href = "/";
  };

  return { token, email, isAuthed: !!token, logout };
}
