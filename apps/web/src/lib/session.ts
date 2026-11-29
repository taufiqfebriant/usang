import { ORPCError, createORPCClient } from "@orpc/client";
import type { ContractRouterClient } from "@orpc/contract";
import { OpenAPILink } from "@orpc/openapi-client/fetch";
import { createTanstackQueryUtils } from "@orpc/tanstack-query";
import { queryOptions } from "@tanstack/react-query";
import { apiV1, apiV1Path } from "@usang/api-contract/v1";
import { createAuthClient } from "better-auth/react";

export const auth = createAuthClient();

const link = new OpenAPILink(apiV1, {
  url: () => new URL(apiV1Path, window.location.origin),
});
const client: ContractRouterClient<typeof apiV1> = createORPCClient(link);
const api = createTanstackQueryUtils(client);
export const sessionOptions = queryOptions({
  queryKey: api.me.key({ type: "query" }),
  queryFn: async ({ signal }) => {
    try {
      return await client.me(undefined, { signal });
    } catch (error) {
      if (error instanceof ORPCError && error.code === "UNAUTHORIZED") {
        return null;
      }
      throw error;
    }
  },
  retry: false,
});
