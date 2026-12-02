/// <reference types="vitest" />
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const API = "http://localhost:8000";

// Built files are served by FastAPI from /static/dist
export default defineConfig({
  plugins: [react()],
  base: "/static/dist/",
  build: {
    outDir: "../src/heavensdoor/app/static/dist",
    emptyOutDir: true,
  },
  server: {
    proxy: {
      // API calls only; page routes (GET) are handled by the SPA in dev
      "/auth/me": API,
      "/auth/sign_up": API,
      "/auth/apply_candidate": API,
      "/auth/login": {
        target: API,
        bypass: (req) => (req.method === "GET" ? "/index.html" : undefined),
      },
      "/v2": API,
      "/agent": API,
      "/result": API,
    },
  },
  test: { environment: "node" },
});
