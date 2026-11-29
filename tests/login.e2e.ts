import { setTimeout as holdVideoFrame } from "node:timers/promises";
import { describe, test } from "@e2e-dev/web";
import { credentials, expect } from "e2e";

describe("authentication", () => {
  test("signs in and shows the signed-in account", async ({ app, browser, screen }) => {
    const account = credentials.user("operator");
    await app.open("/login");

    await screen.getByLabel("Email address").fill(account.username);
    await screen.getByLabel("Password", { exact: true }).fill(account.password);
    await screen.getByRole("button", "Sign in").tap();

    await expect(browser).toHaveURL("/");
    await expect(screen.getByRole("heading", "Workspace")).toBeVisible();
    await expect(screen.getByText(account.username, { exact: true })).toBeVisible();

    if (process.env.E2E_RECORD_VIDEO === "1") {
      await holdVideoFrame(1500);
    }
  });
});
