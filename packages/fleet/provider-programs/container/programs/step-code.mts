import { byAcp } from "../acp.mts";
import { type Adapter, PAGE_MS, soon } from "../adapter.mts";

const CREDENTIALS = ".stepcode/auth.json";

/** At a limit of the plan's it else tries on in silence for ten minutes, or for as long as its provider names. */
const CONFIG = "[retry]\nrateLimitMaxRetries = 0\n";

export const adapter: Adapter = {
  version: ["step", "--version"],
  keeps: [CREDENTIALS, ".stepcode/step-login.json"],
  files: { ".stepcode/config.toml": CONFIG },

  // It signs in from a screen of its own, whose first choice is its plan.
  async signIn(run) {
    const program = run.start({ argv: ["step", "login", "--no-browser"], terminal: true }).listen();
    const asks = "Select a login method";
    if ((await program.until((text) => (text.includes(asks) ? true : null), PAGE_MS)) === null) return null;
    program.write("1");
    const address = /https:\/\/\S+\/cli-login-remote\?flow_id=[\w.-]+/;
    const page = await program.until((text) => text.match(address)?.[0] ?? null, PAGE_MS);
    if (page === null) return null;
    return {
      page,
      codeToType: null,
      finish: () =>
        soon(async () => {
          // It is written before the program looks whether the account has a plan, and stays on its screen where it has none.
          if (await run.settled(CREDENTIALS)) return "done";
          // Refused, it goes back to its choices.
          return program.text.lastIndexOf(asks) > program.text.lastIndexOf(page) ? "refused" : "waiting";
        }),
    };
  },

  answer(run, ask) {
    const argv = [
      "step",
      "--mode",
      "acp",
      "--no-tools",
      "--no-extensions",
      "--no-skills",
      "--no-context-files",
      "--no-update-check",
      ...(ask.model === null ? [] : ["--model", ask.model]),
    ];
    return byAcp(run, { argv }, { ...ask, model: null }, { statesEnd: false });
  },

  signOut: ["step", "logout"],
};
