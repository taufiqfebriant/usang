---
name: no-comments
description: Audit source comments in a file or diff, preserve required tool directives, and suggest ways to encode important constraints.
disable-model-invocation: true
---

# No comments

Use the files or diff the user names. Otherwise, review the current diff against the merge base with `main`, including staged, unstaged, and new source files. Limit the default review to comments the diff adds or changes.

Start with a read-only review. Report each finding with its file and line, why it matters, and the proposed action:

- Redundant or stale: remove the comment.
- Workaround: identify the underlying problem. Propose a fix or report it as follow-up.
- Constraint or design decision: find what relies on it. Propose a clearer name, type, validation, test, or decision record before removing the comment.
- Required tool directive or license notice: preserve it. Verify what consumes a directive before proposing to remove it. Keep Varlock schema annotations and leave generated files alone.

Apply changes only when the user requests them. Preserve behavior and stay within the requested scope. If removing a comment requires a code change or would lose an important constraint, get approval for the replacement first.

Report what was removed, what was kept, and any unresolved findings.
