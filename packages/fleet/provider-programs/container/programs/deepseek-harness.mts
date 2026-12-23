import { parsed } from "../../src/wire.ts";
import {
  type Adapter,
  byLines,
  fields,
  type Heard,
  type Run,
  reasonOf,
  shell,
  together,
  useApart,
} from "../adapter.mts";
import { freePort } from "../chat.mts";

const SIGN_IN_MS = 60_000;

/** The rows of its answering profile that would offer the model a tool, wait for a person, or ask a model for more than
 *  the answer. */
const OFF = [
  "tool-bash",
  "tool-jobs",
  "tool-fs",
  "tool-fs-search",
  "tool-skill",
  "tool-workflow",
  "workflow-ptc",
  "tool-agent-team",
  "tool-subagent-control",
  "tool-subagent",
  "tool-subagent-fork",
  "tool-todo",
  "tool-goal",
  "tool-web",
  "web-search-deepseek",
  "web-deepseek-api",
  "mcp-resources",
  "plan-mode",
  "user-questions",
  "session-title-llm",
];
/** Rows of the same that keep and use the sign-in; without them it knows only a key of its environment. */
const ON = ["credentials", "authorization", "deepseek-account"];

const patchOf = (model: string | null): string =>
  JSON.stringify([
    ...OFF.map((id) => ({ id, disabled: true })),
    ...ON.map((id) => ({ id, disabled: false })),
    { id: "agent-default-model", config: { provider: "deepseek-account", model: model ?? "deepseek-flash" } },
  ]);

/** Its local server, by which alone it signs a person in: to its own page's calls it answers what its account does. */
async function serve(run: Run) {
  const port = await freePort();
  const origin = `http://127.0.0.1:${port}`;
  const program = run.start({ argv: ["dsh", "--profile", "web", "--no-open", "--port", String(port)] }).listen();
  const entry = await program.until(
    (text) => text.match(/http:\/\/127\.0\.0\.1:\d+\/\S*token=\S+/)?.[0] ?? null,
    SIGN_IN_MS,
  );
  if (entry === null) return null;
  // The address it prints lets whoever opens it into the server, and into nothing else.
  const { headers } = await fetch(entry, { redirect: "manual" });
  const cookie = headers.getSetCookie().map((one) => one.split(";")[0]);
  const call = async (method: string, args: object) => {
    const response = await fetch(`${origin}/api/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json", cookie: cookie.join("; "), origin },
      body: JSON.stringify({ type: "client-request", rpcId: "1", method, payload: { args } }),
    });
    return fields(fields(fields(parsed(await response.text())).result).value);
  };
  return { origin, call };
}

/** Asks its server for the address the provider sent the member's browser to, so that it takes the code in it. The
 *  address is one of that server's or is not asked for, and is in no list of processes. */
const BRING = [
  "page=$(tr -d '\\r\\n')",
  'case "$page" in *[\\"\\\\]*) exit 1;; "$1/oauth/callback?"*) ;; *) exit 1;; esac',
  `printf 'url = "%s"\\n' "$page" | curl -q -s -o /dev/null --max-time 60 -K -`,
].join("; ");

const ENDED: Readonly<Record<string, "done" | "refused">> = {
  succeeded: "done",
  cancelled: "refused",
  expired: "refused",
  failed: "refused",
};

export const adapter: Adapter = {
  version: ["dsh", "--version"],
  keeps: [".dsh/.credentials.yaml"],
  env: { DSH_TELEMETRY_DISABLED: "1" },

  async signIn(run) {
    const server = await serve(run);
    if (server === null) return null;
    const { origin, call } = server;
    const attempt = async () => fields((await call("account/getState", {})).attempt);
    await call("account/startSignIn", {
      client: { version: "1.0.0", locale: "en", timezoneOffsetSeconds: 0 },
      callbackOrigin: origin,
      loginSource: "web",
    });
    for (const over = Date.now() + SIGN_IN_MS; Date.now() < over; await pause()) {
      const { authorizeUrl, phase } = await attempt();
      if (typeof phase === "string" && ENDED[phase] !== undefined) return null;
      if (typeof authorizeUrl !== "string") continue;
      return {
        page: authorizeUrl,
        codeToType: null,
        async finish(typeCode) {
          const bringing = run.start({ argv: shell(BRING, origin) });
          if (!(await typeCode(bringing))) {
            await bringing.kill();
            return "waiting";
          }
          bringing.feed("");
          if ((await bringing.exited) !== 0) return "refused";
          for (const late = Date.now() + SIGN_IN_MS; Date.now() < late; await pause()) {
            const ended = ENDED[String((await attempt()).phase)];
            if (ended !== undefined) return ended;
          }
          return "refused";
        },
      };
    }
    return null;
  },

  async *answer(run, ask) {
    const patch = await run.write("work/patch.yml", patchOf(ask.model));
    const argv = ["dsh", "--profile", "headless", "--patch", patch, "--approval-policy", "never", "--json", "-"];
    yield* byLines(run, { argv }, together(ask), ({ type, usage, reason, text, message }): readonly Heard[] => {
      switch (type) {
        case "tool_call":
          return [{ kind: "tool" }];
        case "status": {
          const { inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens } = fields(usage);
          return inputTokens === undefined
            ? []
            : [useApart(inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens)];
        }
        case "error":
          return [{ kind: "failed", code: whyOf(String(message)) }];
        case "final": {
          const { kind } = fields(reason);
          if (kind !== "completed" && kind !== "max-tokens") {
            return [{ kind: "failed", code: whyOf(JSON.stringify(reason)) }];
          }
          // What it says before is cut at a length of its own; this is the answer whole.
          return [
            { kind: "text", text: String(text) },
            { kind: "done", whole: kind === "completed" },
          ];
        }
        default:
          return [];
      }
    });
  },

  // It signs out only from its own page.
  signOut: null,
};

const whyOf = (said: string) =>
  /ACCOUNT_(?:SIGN_IN_REQUIRED|TOKEN_INVALID)/.test(said)
    ? "signed-out"
    : /MODEL_UNSUPPORTED|CLIENT_UPGRADE_REQUIRED/.test(said)
      ? "model-refused"
      : reasonOf(said);

const pause = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 200));
