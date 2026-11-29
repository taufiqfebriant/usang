import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...(cloudflare.ignorePatterns ?? []), "**/routeTree.gen.ts"],
  options: { typeAware: false },
  jsPlugins: [{ name: "usang", specifier: "./oxlint-plugin-usang.mjs" }],
  rules: { "usang/no-source-comments": "error" },
  overrides: [
    {
      files: ["apps/api/src/seed.ts"],
      rules: { "no-console": ["error", { allow: ["log"] }] },
    },
    {
      files: ["apps/web/src/routes/__root.tsx"],
      rules: { "unicorn/text-encoding-identifier-case": "off" },
    },
  ],
});
