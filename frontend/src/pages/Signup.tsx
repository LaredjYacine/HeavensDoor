import { Link } from "react-router-dom";
import AuthForm from "../components/AuthForm";
import { SimpleHeader } from "../components/Header";
import { authRequest } from "../lib/api";

export default function Signup() {
  const signup = async (email: string, password: string) => {
    await authRequest("/auth/sign_up", { email, password });
    return "Account created. Check your email to confirm, then sign in.";
  };

  return (
    <>
      <SimpleHeader />
      <AuthForm
        title="Create account"
        buttonLabel="Create account"
        minLength={6}
        onSubmit={signup}
        footer={
          <>
            Already have an account? <Link to="/auth/login">Sign in</Link>
          </>
        }
      />
    </>
  );
}
