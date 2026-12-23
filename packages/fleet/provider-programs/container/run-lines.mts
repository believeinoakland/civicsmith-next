// The lines that OpenCode's `run` command prints an answer in, and that of a program made from it.

import { type Fields, fields, type Heard, reasonOf, useApart } from "./adapter.mts";

/** A step that ended for tools goes on in another; one that ended otherwise ends the answer. */
export const runLines =
  () =>
  ({ type, part, error }: Fields): readonly Heard[] => {
    const { text, reason, tokens } = fields(part);
    switch (type) {
      case "text":
        return typeof text === "string" ? [{ kind: "text", text }] : [];
      case "tool_use":
        return [{ kind: "tool" }];
      case "error":
        return [{ kind: "failed", code: reasonOf(JSON.stringify(error ?? "")) }];
      case "step_finish": {
        const { input, output, cache } = fields(tokens);
        const { read, write } = fields(cache);
        const use = useApart(input, read, write, output);
        if (reason === "tool-calls") return [{ kind: "tool" }];
        return [use, { kind: "done", whole: reason === "stop" ? true : reason === "length" ? false : null }];
      }
      default:
        return [];
    }
  };
