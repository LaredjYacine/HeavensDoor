import { useEffect } from "react";
import { Link } from "react-router-dom";

const ICON = "/static/dist/icon.png";

const TECH: [string, string][] = [
  ["API Framework", "FastAPI"],
  ["Agent Orchestration", "LangGraph + LangChain"],
  ["LLM Providers", "Groq · Hugging Face Inference Endpoints"],
  ["Vector Embeddings", "fastembed (BAAI/bge-small-en-v1.5)"],
  ["Database", "Supabase (Postgres + RPC search functions)"],
  ["Task Queue / Cache", "Celery · Redis (Upstash)"],
  ["Fallback Model", "Fine-tuned model hosted on Gradio"],
  ["Retry Logic", "Tenacity"],
];

export default function About() {
  useEffect(() => {
    document.title = "About — Heaven's Door";
    document.body.classList.add("about-page");
    return () => {
      document.body.classList.remove("about-page");
      document.title = "Heaven's Door";
    };
  }, []);

  return (
    <>
      <Link className="back-link" to="/">
        &larr; Back to chat
      </Link>

      <header className="about-hero">
        <Link to="/" className="icon-link">
          <img className="brand-logo" src={ICON} alt="Heaven's Door logo" />
        </Link>
        <h1>About Heaven's Door</h1>
        <p className="about-sub">An AI-powered recruitment matching engine, built for recruiters.</p>
      </header>

      <main className="about-main">
        <section className="card">
          <h2>What is Heaven's Door?</h2>
          <p>
            Heaven's Door connects <strong>candidates</strong> and <strong>job postings</strong> using a hybrid
            search-and-reasoning pipeline. It combines vector similarity search, full-text (BM25) search, and a
            tool-using AI agent to understand vague <em>or</em> highly specific hiring queries and return relevant
            matches — so you can ask in plain English instead of crafting precise SQL filters.
          </p>
        </section>

        <section className="card">
          <h2>Why recruiters use it</h2>
          <div className="grid">
            <div className="tile">
              <h3>Smart, hybrid search</h3>
              <p>
                Semantic meaning + keyword precision are merged for stronger recall across jobs and candidate
                profiles.
              </p>
            </div>
            <div className="tile">
              <h3>Agentic reasoning</h3>
              <p>
                The agent picks the right tool per query: exact job titles, candidate-by-role, hybrid search, or
                schema lookups — automatically.
              </p>
            </div>
            <div className="tile">
              <h3>Async &amp; scalable</h3>
              <p>
                Queries run as background jobs (Celery/Redis), so long searches never block the response, and the
                system scales with demand.
              </p>
            </div>
            <div className="tile">
              <h3>Reliable by design</h3>
              <p>
                Automatic retries with backoff, a fine-tuned fallback model, dead-letter queue for failures, and
                rate-limited endpoints.
              </p>
            </div>
          </div>
        </section>

        <section className="card">
          <h2>Example queries you can ask</h2>
          <div className="examples">
            <code>Find me a remote frontend role</code>
            <code>Show candidates who prefer a data engineer role</code>
            <code>List full-stack jobs requiring Python and React</code>
            <code>What jobs match someone with strong communication and leadership skills?</code>
          </div>
          <p className="note">Phrase it like you would to a colleague — Heaven's Door figures out the rest.</p>
        </section>

        <section className="card">
          <h2>How it works</h2>
          <ol className="steps">
            <li>
              <strong>You ask</strong> in your own words — <code>POST /agent</code>
            </li>
            <li>
              <strong>Deduplication:</strong> each request is keyed so retries don't create duplicate jobs.
            </li>
            <li>
              <strong>Agent runs:</strong> a LangGraph agent decides whether to match jobs, match candidates, run a
              hybrid search, or answer generally.
            </li>
            <li>
              <strong>You get the result:</strong> poll <code>GET /result</code> with the returned job id until it
              resolves.
            </li>
            <li>
              <strong>Failures are handled:</strong> retried with backoff, then moved to a dead-letter queue for
              inspection.
            </li>
          </ol>
        </section>

        <section className="card">
          <h2>Technology behind it</h2>
          <table>
            <thead>
              <tr>
                <th>Layer</th>
                <th>Technology</th>
              </tr>
            </thead>
            <tbody>
              {TECH.map(([layer, tech]) => (
                <tr key={layer}>
                  <td>{layer}</td>
                  <td>{tech}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="card">
          <h2>API quick reference</h2>
          <pre>{"POST /agent?query=<your question>&idempotency_id=<optional key>"}</pre>
          <pre>
            {`{
  "job_id": "celery-task-id",
  "status": "202 Accepted",
  "idempotency_key": "generated-or-provided-uuid",
  "message": "job Submitted go to /result"
}`}
          </pre>
          <pre>{"GET /result?job_id=<job_id from above>"}</pre>
          <pre>
            {`{
  "job_id": "celery-task-id",
  "state": "SUCCESS | PENDING | FAILURE",
  "result": "..."
}`}
          </pre>
        </section>

        <section className="card cta">
          <Link className="cta-btn" to="/">
            Start chatting with Heaven's Door
          </Link>
        </section>
      </main>
    </>
  );
}
