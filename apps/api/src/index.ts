import { createApp } from "./app.ts";
import { config } from "./config.ts";
import { openDatabase } from "./db.ts";

const database = openDatabase(config.DATABASE_URL);
const app = createApp({
  database,
  origin: config.BETTER_AUTH_URL,
  secret: config.BETTER_AUTH_SECRET,
  logger: true,
});

app.addHook("onClose", async () => database.close());
await app.listen({ port: config.API_PORT, host: "127.0.0.1" });
