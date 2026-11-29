import { oc } from "@orpc/contract";
import { z } from "zod";

export const apiV1Path = "/api/v1";

export const apiV1 = {
  me: oc
    .route({ method: "GET", path: "/me" })
    .output(z.object({ email: z.email() }))
    .errors({ UNAUTHORIZED: {} }),
};
