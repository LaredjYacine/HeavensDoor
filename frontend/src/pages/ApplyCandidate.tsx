import { ChangeEvent, FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { Header } from "../components/Header";
import { useAuth } from "../hooks/useAuth";
import { authRequest } from "../lib/api";

const INITIAL = {
  skills: "",
  prefered_job_role: "",
  location: "",
  contact: "",
  work_type: "Full-Time",
  experience_years: "",
  education_levels: "",
  certification_skills: "",
  certification_providers: "",
  job_position_name: "",
  languages: "",
  is_remote_eligible: "true",
};
type Form = typeof INITIAL;

export default function ApplyCandidate() {
  const { token } = useAuth({ requireAuth: true });
  const [form, setForm] = useState<Form>(INITIAL);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const set =
    (key: keyof Form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      await authRequest(
        "/auth/apply_candidate",
        {
          skills: form.skills,
          degrees: "",
          education_institutions: form.education_levels,
          professional_comapany_names: "",
          certification_skills: form.certification_skills,
          certification_providers: form.certification_providers,
          job_position_name: form.job_position_name,
          prefered_job_role: form.prefered_job_role,
          languages: form.languages,
          location: form.location,
          contact: form.contact,
          is_remote_eligible: form.is_remote_eligible === "true",
          Name: form.job_position_name,
        },
        token ?? undefined,
      );
      setSuccess("Application submitted successfully!");
      setForm(INITIAL);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const text = (key: keyof Form, label: string, placeholder: string, required = false) => (
    <>
      <label htmlFor={key}>{label}</label>
      <input
        type="text"
        id={key}
        required={required}
        placeholder={placeholder}
        value={form[key]}
        onChange={set(key)}
      />
    </>
  );

  return (
    <>
      <Header requireAuth />
      <div className="apply-card">
        <h2>Apply as Candidate</h2>
        <form onSubmit={submit}>
          {text("skills", "Skills", "e.g. Python, React, AWS", true)}
          {text("prefered_job_role", "Preferred Job Role", "e.g. Software Engineer", true)}
          {text("location", "Location", "e.g. Algiers, DZ", true)}
          {text("contact", "Contact", "e.g linked-in Github", true)}

          <label htmlFor="work_type">Work Type</label>
          <select id="work_type" value={form.work_type} onChange={set("work_type")}>
            <option value="Full-Time">Full-Time</option>
            <option value="Part-Time">Part-Time</option>
            <option value="Contract">Contract</option>
            <option value="Remote">Remote</option>
          </select>

          {text("experience_years", "Experience (Years)", "e.g. 3 To 5 Ans")}
          {text("education_levels", "Education Level", "e.g. Licence (LMD), Bac + 3")}
          {text("certification_skills", "Certification Skills", "e.g. AWS, Azure")}
          {text("certification_providers", "Certification Providers", "e.g. Coursera, Udemy")}
          {text("job_position_name", "Job Position Name", "e.g. Senior Developer")}
          {text("languages", "Languages", "e.g. English, French, Arabic")}

          <label htmlFor="is_remote_eligible">Remote Eligible</label>
          <select id="is_remote_eligible" value={form.is_remote_eligible} onChange={set("is_remote_eligible")}>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>

          <div className="spinner" style={{ display: busy ? "block" : "none" }} />
          <button type="submit" disabled={busy}>
            Submit Application
          </button>
          <div className="error" style={{ display: error ? "block" : "none" }}>
            {error}
          </div>
          <div className="success" style={{ display: success ? "block" : "none" }}>
            {success}
          </div>
        </form>
        <p>
          Already applied? <Link to="/">Back to chat</Link>
        </p>
      </div>
    </>
  );
}
