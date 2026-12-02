import { Route, Routes } from "react-router-dom";
import About from "./pages/About";
import ApplyCandidate from "./pages/ApplyCandidate";
import Chat from "./pages/Chat";
import Confirm from "./pages/Confirm";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Chat />} />
      <Route path="/about" element={<About />} />
      <Route path="/auth/login" element={<Login />} />
      <Route path="/auth/signup" element={<Signup />} />
      <Route path="/auth/confirm" element={<Confirm />} />
      <Route path="/apply-candidate" element={<ApplyCandidate />} />
      <Route path="*" element={<Chat />} />
    </Routes>
  );
}
