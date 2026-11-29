import type { DatabaseSync } from "node:sqlite";
import { betterAuth } from "better-auth";

export const authPath = "/api/auth";

export function createAuth(database: DatabaseSync, baseURL: string, secret: string, seed = false) {
  return betterAuth({
    database,
    baseURL,
    basePath: authPath,
    secret,
    emailAndPassword: { enabled: true, disableSignUp: !seed },
  });
}
