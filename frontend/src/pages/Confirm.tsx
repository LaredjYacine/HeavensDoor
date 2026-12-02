import { SimpleHeader } from "../components/Header";

export default function Confirm() {
  return (
    <>
      <SimpleHeader />
      <div className="confirm-card">
        <h2>Email confirmed successfully</h2>
        <p>Your email has been verified. You can now sign in.</p>
        <button
          onClick={() => {
            window.location.href = "/auth/login";
          }}
        >
          Go to login
        </button>
      </div>
    </>
  );
}
