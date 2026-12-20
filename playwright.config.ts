import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4197";
export default defineConfig({
  testDir: "tests/e2e",
  workers: process.env.CI ? 3 : 1,
  timeout: 150000,
  expect: { timeout: 30000 },
  use: { baseURL },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        channel: process.env.CI ? undefined : "chrome",
      },
    },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "vite preview --host 127.0.0.1 --port 4197 --strictPort",
    url: baseURL,
    reuseExistingServer: false,
  },
});
