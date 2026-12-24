import { byAcp } from "../acp.mts";
import { type Adapter, byPasting } from "../adapter.mts";

const CREDENTIALS = ".local/share/mimocode/auth.json";

/** The names under which it keeps a sign-in, one for each place of the provider's that serves a plan, and one for its
 *  accounts without. */
const PROVIDERS = ["xiaomi-token-plan-cn", "xiaomi-token-plan-ams", "xiaomi-token-plan-sgp", "xiaomi"] as const;

/** The one word refuses every tool. No other provider answers in the plan's place, its free one among them. */
const CONFIG = JSON.stringify({
  autoupdate: false,
  permission: "deny",
  enabled_providers: PROVIDERS,
});

/** Written by its published source: the program's own host gives it to nobody here. */
export const adapter: Adapter = {
  version: ["mimo", "--version"],
  keeps: [CREDENTIALS],
  files: { ".config/mimocode/mimocode.json": CONFIG },
  // Nothing of the environment's or of other programs' is taken for its own.
  env: { MIMOCODE_MIMO_ONLY: "true", MIMOCODE_DISABLE_AUTOUPDATE: "true" },

  // It ends as if well when it was given nothing it can use.
  signIn: (run) =>
    byPasting(run, { argv: ["mimo", "auth", "login", "--provider", "xiaomi"] }, () => run.settled(CREDENTIALS)),

  async *answer(run, ask) {
    let { model } = ask;
    for (const provider of PROVIDERS)
      if (model !== null && !model.includes("/") && (await run.holds(CREDENTIALS, `"${provider}"`))) {
        model = `${provider}/${model}`;
      }
    yield* byAcp(run, { argv: ["mimo", "acp"] }, { ...ask, model }, { cachedApart: true, statesEnd: false });
  },

  // It signs out only at a terminal, by a choice from a list.
  signOut: null,
};
