import { createAuth } from "./auth.ts";
import { config } from "./config.ts";
import { openDatabase } from "./db.ts";

if (process.env.NODE_ENV === "production") {
  throw new Error("Seeding is disabled in production.");
}

const origin = new URL(config.BETTER_AUTH_URL);
if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname)) {
  throw new Error("Seeding requires a local auth origin.");
}

const database = openDatabase(config.DATABASE_URL);

try {
  const auth = createAuth(database, origin.origin, config.BETTER_AUTH_SECRET, true);
  await auth.api.signUpEmail({
    body: { email: "test@test.com", password: "Pa$$w0rd!", name: "Developer" },
  });
  console.log("Development account created.");
} finally {
  database.close();
}
