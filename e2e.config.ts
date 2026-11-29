import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { web } from "@e2e-dev/web";
import type { E2EConfig } from "e2e";

const byteplus = createOpenAICompatible({
  name: "byteplus",
  baseURL: "https://ark.ap-southeast.bytepluses.com/api/v3",
  apiKey: () => {
    if (!process.env.ARK_API_KEY) {
      throw new Error("Set ARK_API_KEY to run BytePlus agent steps.");
    }
    return process.env.ARK_API_KEY;
  },
});
const account = { username: "operator@example.test", password: "local-e2e-fixture-password" };

export default {
  agents: {
    default: {
      model: byteplus.chatModel("seed-2-0-lite-260428"),
    },
  },
  targets: [
    {
      engine: web(),
      app: {
        url: "http://127.0.0.1:0",
        command: {
          executable: "node",
          cwd: "apps/api",
          args: ["--import", "reylo/register", "scripts/e2e-app.ts", "{port}"],
          env: { E2E_EMAIL: account.username, E2E_PASSWORD: account.password },
          log: ".e2e/logs/app.log",
        },
      },
    },
  ],
  credentials: { operator: account },
} satisfies E2EConfig;
