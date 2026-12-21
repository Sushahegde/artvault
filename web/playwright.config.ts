import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end tests drive a real browser against the running app.
 * Start both servers first:  backend on :8080 (./mvnw spring-boot:run) and frontend on :3000 (npm run dev).
 */
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
