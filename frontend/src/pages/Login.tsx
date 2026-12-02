import { Link } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { SimpleHeader } from "../components/Header";
import { TOKEN_KEY } from "../hooks/useAuth";
import { authRequest } from "../lib/api";

export default function Login() {
  const login = async (email: string, password: string) => {
    const data = await authRequest("/auth/login", { email, password });
    const token = data.access_token || data.session?.access_token;
    if (token) localStorage.setItem(TOKEN_KEY, token);
    setTimeout(() => {
      window.location.href = "/";
    }, 800);
    return "Logged in successfully. Redirecting...";
  };

  return (
    <>
      <SimpleHeader />
      <AuthForm
        title="Sign in"
        buttonLabel="Sign in"
        onSubmit={login}
        footer={
          <>
            Don't have an account? <Link to="/auth/signup">Create one</Link>
          </>
        }
      />
    </>
  );
}
