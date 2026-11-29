import type { DatabaseSync } from "node:sqlite";
import { OpenAPIHandler } from "@orpc/openapi/fastify";
import { implement } from "@orpc/server";
import { apiV1, apiV1Path } from "@usang/api-contract/v1";
import { fromNodeHeaders } from "better-auth/node";
import Fastify from "fastify";
import { authPath, createAuth } from "./auth.ts";
import getUserEmail from "./queries/get-user-email.sql";

export function createApp({
  database,
  origin,
  secret,
  logger = false,
}: {
  database: DatabaseSync;
  origin: string;
  secret: string;
  logger?: boolean;
}) {
  const app = Fastify({ logger });
  const auth = createAuth(database, origin, secret);
  const api = implement(apiV1).$context<{ headers: Headers }>();
  const router = api.router({
    me: api.me.handler(async ({ context, errors }) => {
      const session = await auth.api.getSession({ headers: context.headers });
      if (!session) {
        throw errors.UNAUTHORIZED();
      }

      const user = getUserEmail.runSync(database, { id: session.user.id });
      if (!user) {
        throw errors.UNAUTHORIZED();
      }
      return user;
    }),
  });
  const handler = new OpenAPIHandler(router);

  app.route({
    method: ["GET", "POST"],
    url: `${authPath}/*`,
    handler: async (request, reply) => {
      const url = new URL(origin);
      const [pathname, query] = request.url.split("?", 2);
      url.pathname = pathname;
      url.search = query ?? "";
      const response = await auth.handler(
        new Request(url, {
          method: request.method,
          headers: fromNodeHeaders(request.headers),
          body: request.method === "POST" ? JSON.stringify(request.body) : undefined,
        }),
      );

      for (const [name, value] of response.headers) {
        if (name !== "set-cookie") {
          reply.header(name, value);
        }
      }
      const cookies = response.headers.getSetCookie();
      if (cookies.length) {
        reply.header("set-cookie", cookies);
      }
      return reply.code(response.status).send(response.body ? await response.text() : null);
    },
  });

  app.all(`${apiV1Path}/*`, async (request, reply) => {
    reply.header("cache-control", "no-store");
    const { matched } = await handler.handle(request, reply, {
      prefix: apiV1Path,
      context: { headers: fromNodeHeaders(request.headers) },
    });
    return matched ? reply : reply.code(404).send({ message: "Not found" });
  });

  return app;
}
