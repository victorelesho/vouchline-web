import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const { version } = JSON.parse(
  readFileSync(new URL("./package.json", import.meta.url), "utf8"),
) as {
  version: string;
};

// The dev port must match the backend's WEB_ORIGIN, so it is fixed and never silently changed.
export default defineConfig({
  plugins: [react()],
  define: { __APP_VERSION__: JSON.stringify(version) },
  server: { port: 30701, strictPort: true },
  test: {
    environment: "jsdom",
    globals: false,
    // A placeholder address for tests only; no request ever leaves the test process.
    env: { VITE_API_URL: "http://localhost:3000" },
    setupFiles: ["./src/test/setup.ts"],
    include: ["src/**/*.spec.{ts,tsx}"],
    // Screens load as separate chunks, and the first visit to a heavy one is slow when many test files run at once.
    testTimeout: 30_000,
  },
});
