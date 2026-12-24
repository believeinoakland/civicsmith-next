import type { AnswerFailure } from "../../contract.ts";
import { byAcp } from "../acp.mts";
import { type Adapter, byPasting, reasonOf } from "../adapter.mts";
import type { Program } from "../process.mts";

const CREDENTIALS = ".local/share/mimocode/auth.json";

/** The names under which it keeps a sign-in, one for each place of the provider's that serves a plan, and one for its
 *  accounts without. */
const PROVIDERS = ["xiaomi-token-plan-cn", "xiaomi-token-plan-ams", "xiaomi-token-plan-sgp", "xiaomi"] as const;

/** The one word refuses every tool. No other provider answers in the plan's place, its free one among them. */
const CONFIG = JSON.stringify({
  autoupdate: false,
  permission: "deny",
  enabled_providers: PROVIDERS,
  // It else has a model name the conversation in a call of its own, which sends the prompt to the provider once more.
  agent: { title: { disable: true } },
  // At a limit it else tries on in silence without end.
  retry: { rateLimit: { mode: "bounded", maxRetries: 0 } },
});

/** Its log's lines on a turn that failed, and on the refusal behind it. */
const FAILED = /service=session\.processor .*? error=(.*?)(?: stack=.*)?$/m;
const REFUSED = /service=llm .*"statusCode":\d+.*$/gm;

/** How long its log is waited for once a turn has ended: of one with no text it is sure to tell. */
const EMPTY_MS = 2000;
const SAID_MS = 100;

/** Of a turn its provider refused it says that it ended, and nothing else but in its log. */
const whyFailed = async (program: Program, said: boolean): Promise<AnswerFailure | null> => {
  const words = await program.until((text) => text.match(FAILED)?.[1] ?? null, said ? SAID_MS : EMPTY_MS);
  if (words === null) return said ? null : "program-failed";
  const status =
    program.text
      .match(REFUSED)
      ?.at(-1)
      ?.match(/"statusCode":(\d+)/)?.[1] ?? "";
  return reasonOf(`${status} ${words}`);
};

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
    yield* byAcp(
      run,
      { argv: ["mimo", "acp", "--print-logs", "--log-level=ERROR"] },
      { ...ask, model },
      { cachedApart: true, statesEnd: false, whyFailed },
    );
  },

  // It signs out only at a terminal, by a choice from a list.
  signOut: null,
};
