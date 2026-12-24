import { byAcp } from "../acp.mts";
import { type Adapter, byCommand, pageIn } from "../adapter.mts";

/** The one word refuses every tool, and none is then offered; the same said by a pattern leaves its shell in. */
const CONFIG = JSON.stringify({
  autoupdate: false,
  share: "disabled",
  permission: "deny",
  // It else has a model name the conversation in a call of its own, which sends the provider the prompt's
  // beginning once more.
  agent: { title: { disable: true } },
});

export const adapter: Adapter = {
  version: ["kilo", "--version"],
  keeps: [".local/share/kilo-uts/", ".local/share/kilo/auth.json"],
  files: { ".config/kilo/kilo.json": CONFIG },

  signIn: (run) =>
    byCommand(run, { argv: ["kilo", "account", "login", "--device"] }, (text) => {
      const page = pageIn(text, "uts.kiloapps.io");
      const code = text.match(/\b([A-Z0-9]{4}-[A-Z0-9]{4})\b/)?.[1];
      return page === null || code === undefined ? null : { page, codeToType: code };
    }),

  answer: (run, ask) => byAcp(run, { argv: ["kilo", "acp", "--pure"] }, ask),
  signOut: ["kilo", "account", "logout"],
};
