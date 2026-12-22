import { type Adapter, byCommand, byLines, fields, pageIn, reasonOf, together } from "../adapter.mts";

/** The version its settings are written in, without which it refuses to start. */
const SETTINGS = JSON.stringify({ schema_version: 1 });

export const adapter: Adapter = {
  version: ["muse", "--version"],
  keeps: [".config/muse/auth.json"],
  files: { ".config/muse/settings.json": SETTINGS },
  env: { MUSE_NO_AUTO_UPDATE: "1" },

  signIn: (run) =>
    byCommand(run, { argv: ["muse", "login"] }, (text) => {
      const page = pageIn(text);
      const code = text.match(/\b([A-Z0-9]{4}-[A-Z0-9]{4})\s*\n/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  async *answer(run, ask) {
    const argv = ["muse", "exec", "--json", ...(ask.model === null ? [] : ["--model", ask.model]), "--", together(ask)];
    yield* byLines(run, { argv }, "", ({ payload_type, payload }) => {
      const { text, terminal, reason } = fields(payload);
      if (payload_type === "run.output.delta" && typeof text === "string") return [{ kind: "text", text }];
      if (typeof payload_type !== "string") return [];
      if (payload_type.startsWith("tool.")) return [{ kind: "tool" }];
      if (!payload_type.startsWith("run.terminal.")) return [];
      return [
        terminal === "completed" ? { kind: "done", whole: null } : { kind: "failed", code: reasonOf(String(reason)) },
      ];
    });
  },

  signOut: ["muse", "logout"],
};
