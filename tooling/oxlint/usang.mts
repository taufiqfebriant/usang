import type { RuleTester } from "oxlint/plugins-dev";

type OxlintRule = Parameters<RuleTester["run"]>[1];

const tripleSlashReference = /^\/\s*<reference\s+(?:types|path|lib)=("[^"]+"|'[^']+')\s*\/>$/u;
const expectTypeError = /^@ts-expect-error(?:\s|:|$)/u;

export default {
  meta: { name: "usang" },
  rules: {
    "no-source-comments": {
      create(context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              const text = comment.value.trim();
              if (
                comment.type === "Line" &&
                (tripleSlashReference.test(text) || expectTypeError.test(text))
              ) {
                continue;
              }

              context.report({
                loc: comment.loc,
                message: "Use names, types, tests, or documentation instead of source comments.",
              });
            }
          },
        };
      },
    },
  } satisfies Record<string, OxlintRule>,
};
