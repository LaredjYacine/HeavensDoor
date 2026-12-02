export const backendUrl = (): string => window.BACKEND_URL ?? "";

/** POST the prompt; returns the job id or null. */
export async function postPrompt(
  query: string,
  sessionId: string,
  idempotencyKey: string | null = null,
): Promise<string | null> {
  try {
    const response = await fetch(`${backendUrl()}/v2/agent`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query, session_id: sessionId, idempotency_key: idempotencyKey }),
    });
    if (!response.ok) throw new Error(`Couldn't post the prompt: ${response.status}`);
    const data = await response.json();
    if (data && data.Status === "202 Accepted") return data.job_id as string;
    return null;
  } catch (error) {
    console.error(error);
    return null;
  }
}

/** Parse SSE lines out of `buffer`; returns the remaining buffer and tokens found. */
export function parseSseBuffer(input: string): { rest: string; tokens: string[]; done: boolean } {
  let buffer = input;
  const tokens: string[] = [];
  let done = false;
  let idx: number;
  while ((idx = buffer.indexOf("\n")) !== -1) {
    const line = buffer.slice(0, idx);
    buffer = buffer.slice(idx + 1);
    if (!line.startsWith("data:")) continue;
    const json = line.replace("data:", "").trim();
    if (!json) continue;
    let data: { token?: string; done?: boolean };
    try {
      data = JSON.parse(json);
    } catch (error) {
      console.error(error);
      continue;
    }
    if (data.token !== undefined) tokens.push(data.token);
    if (data.done) {
      done = true;
      break;
    }
  }
  return { rest: buffer, tokens, done };
}

/**
 * Async generator over the result. The server holds each request open (~25s)
 * while the job is pending, so one call normally returns the SSE stream or the
 * final result. A PENDING answer just means that wait timed out; ask again.
 */
export async function* getResultStream(
  jobId: string,
  pollMs = 500,
  maxPolls = 30,
): AsyncGenerator<string> {
  const decoder = new TextDecoder();
  let buffer = "";
  let polls = 0;

  while (polls < maxPolls) {
    polls++;
    const response = await fetch(`${backendUrl()}/v2/result?job_id=${encodeURIComponent(jobId)}`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const contentType = response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const result = await response.json();
      if (result.status === "PENDING" || result.status === "STARTED") {
        await new Promise((r) => setTimeout(r, pollMs));
        continue;
      }
      if (result.status === "202 Accepted" && result.result) yield result.result as string;
      return;
    }

    const reader = response.body!.getReader();
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const parsed = parseSseBuffer(buffer);
      buffer = parsed.rest;
      for (const t of parsed.tokens) yield t;
      if (parsed.done) return;
    }
    return;
  }
}

export async function authRequest(
  path: string,
  body: unknown,
  token?: string,
): Promise<Record<string, any>> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(path, { method: "POST", headers, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || "Request failed");
  return data;
}
