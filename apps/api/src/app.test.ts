import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { createApp } from "./app.ts";
import { createAuth } from "./auth.ts";
import { openDatabase } from "./db.ts";

test("only a signed-in account can read its email", async (t) => {
  const folder = mkdtempSync(join(tmpdir(), "usang-auth-"));
  t.after(() => rmSync(folder, { force: true, recursive: true }));
  const url = pathToFileURL(join(folder, "test.sqlite")).href;
  execFileSync("reylo", ["migrate", "deploy", "--url", url]);
  const database = openDatabase(url);
  const origin = "http://localhost:3000";
  const secret = "test-only-secret-that-is-at-least-32-characters";
  const app = createApp({ database, origin, secret });
  app.addHook("onClose", async () => database.close());
  t.after(() => app.close());

  const email = "operator@example.test";
  const password = "workspace-test-password";
  const credentials = { email, password };
  const auth = createAuth(database, origin, secret, true);
  await auth.api.signUpEmail({ body: { ...credentials, name: "Operator" } });

  const anonymous = await app.inject("/api/v1/me");
  assert.equal(anonymous.statusCode, 401);

  const signup = await app.inject({
    method: "POST",
    url: "/api/auth/sign-up/email",
    headers: { origin },
    payload: { ...credentials, email: "other@example.test", name: "Other" },
  });
  assert.ok(signup.statusCode >= 400 && signup.statusCode < 500);

  const invalid = await app.inject({
    method: "POST",
    url: "/api/auth/sign-in/email",
    headers: { origin },
    payload: { email, password: "incorrect-password" },
  });
  assert.equal(invalid.statusCode, 401);

  const login = await app.inject({
    method: "POST",
    url: "/api/auth/sign-in/email",
    headers: { origin },
    payload: credentials,
  });
  assert.equal(login.statusCode, 200);
  const cookie = login.cookies.find(({ name }) => name === "better-auth.session_token");
  assert.ok(cookie?.httpOnly);
  const headers = { origin, cookie: `${cookie.name}=${cookie.value}` };

  const me = await app.inject({ url: "/api/v1/me", headers });
  assert.equal(me.statusCode, 200);
  assert.equal(me.headers["cache-control"], "no-store");
  assert.deepEqual(me.json(), { email });

  const logout = await app.inject({ method: "POST", url: "/api/auth/sign-out", headers });
  assert.equal(logout.statusCode, 200);
  assert.equal((await app.inject({ url: "/api/v1/me", headers })).statusCode, 401);
});
