// @ts-check
const { defineConfig } = require("@playwright/test");

module.exports = defineConfig({
  testDir: "./",
  testMatch: "*.spec.js",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    baseURL: "http://localhost:5500",
  },
  webServer: {
    command: "npx http-server . -p 5500",
    url: "http://localhost:5500",
    reuseExistingServer: !process.env.CI,
  },
});
