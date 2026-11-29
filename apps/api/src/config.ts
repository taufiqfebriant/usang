import { z } from "zod";

export const config = z
  .object({
    BETTER_AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    DATABASE_URL: z.string().regex(/^file:.+/),
    API_PORT: z.coerce.number().int().min(1).max(65_535),
  })
  .parse(process.env);
