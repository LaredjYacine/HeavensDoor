import { describe, expect, it } from "vitest";
import { parseSseBuffer } from "./api";

describe("parseSseBuffer", () => {
  it("extracts tokens and keeps partial lines", () => {
    const r = parseSseBuffer('data: {"token":"Hi","done":false}\ndata: {"tok');
    expect(r.tokens).toEqual(["Hi"]);
    expect(r.rest).toBe('data: {"tok');
    expect(r.done).toBe(false);
  });

  it("stops at done", () => {
    const r = parseSseBuffer('data: {"token":"!","done":true}\n');
    expect(r.tokens).toEqual(["!"]);
    expect(r.done).toBe(true);
  });

  it("ignores non-data lines", () => {
    const r = parseSseBuffer(": ping\n");
    expect(r.tokens).toEqual([]);
  });
});
