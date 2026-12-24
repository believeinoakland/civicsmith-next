import { byAcp } from "../acp.mts";
import { type Adapter, type Fields, fields, PAGE_MS, type Run, soon } from "../adapter.mts";
import { asking, freePort } from "../chat.mts";

const CREDENTIALS = ".dsh/.credentials.yaml";
/** The sign-in's name in the file of credentials, where the program keeps secrets of its own server's beside it. */
const SIGN_IN = "deepseek-account-platform/default:";

/** The parts of it that are tools, each of which its other parts do without. */
const TOOLS =
  "tool-bash tool-jobs tool-fs tool-fs-search tool-skill tool-agent-team tool-subagent-control tool-subagent tool-subagent-fork tool-workflow tool-todo tool-goal tool-web".split(
    " ",
  );
/** The model it takes itself where none is named, which it takes with a key alone unless it is told so. */
const MODEL = "deepseek-flash";
const patch = (model: string): string =>
  [
    `- id: acp\n  config:\n    provider: deepseek-account\n    model: ${JSON.stringify(model)}\n`,
    ...TOOLS.map((id) => `- id: ${id}\n  disabled: true\n`),
  ].join("");

/** What it is told of whoever asks, as its own page tells it. */
const CLIENT = { version: "1", locale: "en", timezoneOffsetSeconds: 0 };

/** Its own local server, which alone signs in and out: what each of the account's calls answers; null when it is not up.
 *  Its address has a key in it, which is the server's own and no provider's. */
async function serve(
  run: Run,
): Promise<{ readonly origin: string; call(method: string, args?: object): Promise<Fields> } | null> {
  const port = await freePort();
  const program = run.start({ argv: ["dsh", "web", "--no-open", `--port=${port}`] }).listen();
  const page = await program.until((text) => text.match(/http:\/\/\S+\?token=\S+/)?.[0] ?? null, PAGE_MS);
  if (page === null) return null;
  const { origin } = new URL(page);
  const entered = await fetch(page, { redirect: "manual" });
  await entered.body?.cancel();
  const cookie = entered.headers.getSetCookie().map((c) => c.split(";")[0]);
  return {
    origin,
    async call(method, args = {}) {
      const { said } = await asking(`${origin}/api/account/${method}`, {
        method: "POST",
        headers: { cookie: cookie.join("; "), origin },
        body: { type: "client-request", rpcId: "1", method: `account/${method}`, payload: { args } },
      });
      return fields(fields(said.result).value);
    },
  };
}

/** Has what the member brought go to the program's server as their browser would have brought it. Whatever address it is,
 *  only what the provider added to it is sent, and to that server alone. */
const BRINGS = `tr -cd '[:graph:]' | sed 's/^[^?]*?//; s/["\\\\]//g; s#.*#url = "'"$1"'/oauth/callback?&"#' | curl -q -s -f -o /dev/null --noproxy '*' -K -`;

export const adapter: Adapter = {
  version: ["dsh", "--version"],
  keeps: [CREDENTIALS],
  env: { DSH_TELEMETRY_DISABLED: "1" },

  async signIn(run) {
    const server = await serve(run);
    if (server === null) return null;
    await server.call("startSignIn", { client: CLIENT, callbackOrigin: server.origin, loginSource: "web" });
    const attempt = async () => fields((await server.call("getState")).attempt);
    for (const over = Date.now() + PAGE_MS; Date.now() < over; ) {
      const { phase, authorizeUrl } = await attempt();
      if (typeof authorizeUrl === "string") {
        return {
          page: authorizeUrl,
          codeToType: null,
          async finish(typeCode) {
            const brings = run.start({ argv: ["/bin/sh", "-c", BRINGS, "sh", server.origin] });
            if (!(await typeCode(brings))) return "waiting";
            brings.feed("");
            await brings.exited;
            const ended = await soon(async () => {
              const now = (await attempt()).phase;
              return now === "succeeded"
                ? "done"
                : now === "exchanging" || now === "committing"
                  ? "waiting"
                  : "refused";
            });
            // It was given and is taken: there is nothing more to wait for.
            return ended === "done" ? "done" : "refused";
          },
        };
      }
      if (phase !== "initializing") return null;
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
    return null;
  },

  async *answer(run, ask) {
    const file = await run.write("work/patch.yml", patch(ask.model ?? MODEL));
    let said = false;
    const command = { argv: ["dsh", "--profile", "acp", "--patch", file] };
    for await (const heard of byAcp(run, command, { ...ask, model: null })) {
      if (heard.kind === "text") said = true;
      // When its provider refuses the sign-in, it takes that out of the file and says that the turn ended well.
      const isEmpty = heard.kind === "done" && !said;
      yield isEmpty ? { kind: "failed", code: await whyEmpty(run) } : heard;
    }
  },

  async signOut(run) {
    const server = await serve(run);
    return server !== null && (await server.call("signOut", { client: CLIENT })).status === "signed-out";
  },
};

const whyEmpty = async (run: Run): Promise<"signed-out" | "program-failed"> =>
  (await run.holds(CREDENTIALS, SIGN_IN)) ? "program-failed" : "signed-out";
