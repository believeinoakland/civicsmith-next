import { type Adapter, byLines, byPasting, together } from "../adapter.mts";
import { runLines } from "../run-lines.mts";

/** The one word refuses every tool. */
const CONFIG = JSON.stringify({ autoupdate: false, share: "disabled", permission: "deny" });

export const adapter: Adapter = {
  version: ["mimo", "--version"],
  keeps: [".local/share/mimocode/auth.json"],
  files: { ".config/mimocode/mimocode.json": CONFIG },
  env: { MIMOCODE_DISABLE_AUTOUPDATE: "1", MIMOCODE_DISABLE_LSP_DOWNLOAD: "1", MIMOCODE_DISABLE_CRON: "1" },

  signIn: (run) => byPasting(run, { argv: ["mimo", "auth", "login", "--provider", "xiaomi"] }, null),

  async *answer(run, ask) {
    const argv = ["mimo", "run", "--format=json", ...(ask.model === null ? [] : [`--model=${ask.model}`])];
    yield* byLines(run, { argv }, together(ask), runLines());
  },

  signOut: null,
};
