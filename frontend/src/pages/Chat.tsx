import { marked } from "marked";
import { CSSProperties, KeyboardEvent, FormEvent, useEffect, useRef, useState } from "react";
import { Header } from "../components/Header";
import { getResultStream, postPrompt } from "../lib/api";

interface Message {
  id: number;
  role: "User" | "assistant";
  text: string;
}

const PINNED: CSSProperties = {
  position: "fixed",
  bottom: "20px",
  left: "50%",
  transform: "translateX(-50%)",
  display: "flex",
  justifyContent: "center",
  zIndex: 1000,
};

function getSessionId(): string {
  let id = localStorage.getItem("chat_session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("chat_session_id", id);
  }
  return id;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function scrollToBottom() {
  window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
}

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [typing, setTyping] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [prompt, setPrompt] = useState("");
  const lock = useRef(false);
  const nextId = useRef(1);
  const sessionId = useRef(getSessionId());
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages, typing]);

  useEffect(() => {
    if (!busy) inputRef.current?.focus();
  }, [busy]);

  const updateAssistant = (id: number, text: string) =>
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, text } : m)));

  const submit = async (e?: FormEvent) => {
    e?.preventDefault();
    if (lock.current) return;
    const query = prompt.trim();
    if (!query) return;

    lock.current = true;
    setBusy(true);
    setMessages((prev) => [...prev, { id: nextId.current++, role: "User", text: query }]);
    setTyping(true);
    setPrompt("");

    try {
      const jobId = await postPrompt(query, sessionId.current, null);
      if (!jobId) return;

      // Typewriter: tokens are queued, characters are revealed every 10ms.
      let queue = "";
      let shown = "";
      let streamDone = false;
      let assistantId: number | null = null;

      const typer = (async () => {
        while (!streamDone || queue.length > 0) {
          if (queue.length === 0) {
            await sleep(10);
            continue;
          }
          shown += queue[0];
          queue = queue.slice(1);
          if (assistantId !== null) updateAssistant(assistantId, shown);
          await sleep(10);
        }
      })();

      for await (const token of getResultStream(jobId)) {
        if (!token || token === "[DONE]") continue;
        if (assistantId === null) {
          assistantId = nextId.current++;
          const id = assistantId;
          setTyping(false);
          setMessages((prev) => [...prev, { id, role: "assistant", text: "" }]);
        }
        queue += token;
      }
      streamDone = true;
      await typer;
      if (assistantId !== null) updateAssistant(assistantId, shown);
      setPinned(true);
    } finally {
      setTyping(false);
      lock.current = false;
      setBusy(false);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  };

  return (
    <>
      <Header />
      <main id="chat" aria-live="polite">
        {messages.map((m) =>
          m.role === "User" ? (
            <div key={m.id} className="message User">
              {m.text}
            </div>
          ) : (
            <div
              key={m.id}
              className="message assistant"
              dangerouslySetInnerHTML={{ __html: marked.parse(m.text) as string }}
            />
          ),
        )}
        {typing && (
          <div id="typing-indicator" className="message assistant typing-indicator">
            <span></span>
            <span></span>
            <span></span>
          </div>
        )}
      </main>

      <div className="user_prompt" style={pinned ? PINNED : undefined}>
        <form id="myform" onSubmit={submit}>
          <textarea
            ref={inputRef}
            className="prompt"
            id="prompt"
            placeholder={busy ? "Heaven is thinking..." : "Chat with Heaven"}
            value={prompt}
            disabled={busy}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </form>
      </div>
    </>
  );
}
