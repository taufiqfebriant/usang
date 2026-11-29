import { spawn } from "node:child_process";
import { randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { migrate } from "reylo";
import { z } from "zod";
import { createApp } from "../src/app.ts";
import { createAuth } from "../src/auth.ts";
import { openDatabase } from "../src/db.ts";

const port = z.coerce.number().int().min(1).max(65_535).parse(process.argv[2]);
const { E2E_EMAIL: email, E2E_PASSWORD: password } = z
  .object({ E2E_EMAIL: z.email(), E2E_PASSWORD: z.string().min(8) })
  .parse(process.env);
const directory = await mkdtemp(join(tmpdir(), "usang-e2e-"));

try {
  const url = pathToFileURL(join(directory, "test.sqlite")).href;
  const origin = `http://127.0.0.1:${port}`;
  const secret = randomBytes(32).toString("hex");
  await migrate({ url });
  const database = openDatabase(url);
  const app = createApp({ database, origin, secret });
  app.addHook("onClose", async () => database.close());

  try {
    await createAuth(database, origin, secret, true).api.signUpEmail({
      body: { email, password, name: "Test Operator" },
    });
    const apiUrl = await app.listen({ host: "127.0.0.1", port: 0 });
    const web = spawn(
      process.execPath,
      ["node_modules/vite/bin/vite.js", "--host", "127.0.0.1", "--port", String(port)],
      {
        cwd: new URL("../../web/", import.meta.url),
        env: { PATH: process.env.PATH, HOME: process.env.HOME, API_PROXY_TARGET: apiUrl },
        stdio: "inherit",
      },
    );
    const stop = () => web.kill();
    process.once("SIGTERM", stop);
    process.once("SIGINT", stop);
    try {
      const [code] = await once(web, "exit");
      if (code) {
        process.exitCode = code;
      }
    } finally {
      process.off("SIGTERM", stop);
      process.off("SIGINT", stop);
    }
  } finally {
    await app.close();
  }
} finally {
  await rm(directory, { recursive: true, force: true });
}
