import { byAcp } from "../acp.mts";
import { type Adapter, byCommand, byShell, pageIn, type Run } from "../adapter.mts";

const CONFIG = JSON.stringify({
  autoupdate: false,
  share: "disabled",
  // It else has another model name the conversation, and sends it the prompt.
  agents: { title: { disabled: true } },
  permissions: [{ action: "*", resource: "*", effect: "deny" }],
});

/** It has its sign-in in the database its conversations are in too, and can write it out alone and read it in again. */
const CREDENTIALS = "credentials.json";
const WRITES =
  'umask 077; opencode auth export opencode > "$1.new" && grep -q \'"access"\' "$1.new" && { cmp -s "$1.new" "$1" || mv "$1.new" "$1"; }';
const written = (run: Run): Promise<boolean> => byShell(run, WRITES, `${run.home}/${CREDENTIALS}`);
/** Its log tells of each renewal, and holds no token. Writing the sign-in out may renew it too, and a token renewed by two
 *  at once may end it, so it is written out only once the program that answers has renewed it. */
const NOT_RENEWED =
  'n=$(grep -c \'message="credential updated"\' "$2" 2>/dev/null); [ "${n:-0}" = "$(cat "$1.seen" 2>/dev/null || echo 0)" ]';
const LOG = ".local/share/opencode/log/opencode.log";
const renews = (run: Run): Promise<boolean> =>
  byShell(
    run,
    `${NOT_RENEWED} || { ${WRITES} && echo "$n" > "$1.seen"; }`,
    `${run.home}/${CREDENTIALS}`,
    `${run.home}/${LOG}`,
  );
const readIn = (run: Run): Promise<boolean> => byShell(run, 'opencode auth import "$1"', `${run.home}/${CREDENTIALS}`);

export const adapter: Adapter = {
  version: ["opencode", "--version"],
  keeps: [CREDENTIALS],
  files: {
    ".config/opencode/opencode.json": CONFIG,
    // Without this each command starts a server that goes on without it.
    ".config/opencode/service.json": JSON.stringify({ disabled: true }),
  },
  // A member who is signed out is else answered by a free model, as nobody.
  env: { OPENCODE_DISABLE_FREE_MODELS: "1" },

  async signIn(run) {
    const under = await byCommand(
      run,
      { argv: ["opencode", "auth", "login", "opencode", "--method", "device"] },
      (text) => {
        const page = pageIn(text, "opencode.ai");
        const code = text.match(/Enter code: (\S+)/)?.[1];
        return page === null || code === undefined ? null : { page, codeToType: code };
      },
    );
    if (under === null) return null;
    return {
      ...under,
      async finish(typeCode) {
        const now = await under.finish(typeCode);
        return now === "done" && !(await written(run)) ? "refused" : now;
      },
    };
  },

  async *answer(run, ask) {
    if (!(await readIn(run))) {
      yield { kind: "failed", code: "program-failed" };
      return;
    }
    const model = ask.model === null || ask.model.includes("/") ? ask.model : `opencode/${ask.model}`;
    yield* byAcp(run, { argv: ["opencode", "acp"] }, { ...ask, model }, { cachedApart: true });
  },
  renews,

  signOut: async (run) =>
    (await readIn(run)) &&
    (await byShell(
      run,
      `opencode auth logout opencode "$(opencode auth export opencode | sed -n 's/.*"id": "\\([^"]*\\)".*/\\1/p')"`,
    )),
};
