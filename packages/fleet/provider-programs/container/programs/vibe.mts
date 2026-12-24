import { Acp, byAcp } from "../acp.mts";
import { type Adapter, fields, orMoment, PAGE_MS } from "../adapter.mts";

/** The switch for its tools leaves eight of them offered to the model all the same; each is refused by a permission of
 *  its own. */
const REFUSED = [
  "bash",
  "read_file",
  "write_file",
  "edit",
  "grep",
  "skill",
  "task",
  "todo",
  "web_fetch",
  "web_search",
  "run_typescript",
  "search_tool_functions",
  "wait",
  "ask_user_question",
];

const CONFIG = [
  "enable_telemetry = false",
  "enable_update_checks = false",
  "enable_auto_update = false",
  "enable_connectors = false",
  "enable_mcp = false",
  "enable_notifications = false",
  'disabled_tools = ["*"]',
  "[session_logging]",
  "enabled = false",
  // It else has a model name the conversation in a call of its own, which sends the prompt to the provider once more.
  "generate_titles = false",
  ...REFUSED.flatMap((tool) => [`[tools.${tool}]`, 'permission = "never"']),
  "",
].join("\n");

const DELEGATED = "browser-auth-delegated";

export const adapter: Adapter = {
  version: ["vibe", "--version"],
  keeps: [".vibe/oidc_tokens.json", ".vibe/auth_mechanism.json"],
  files: { ".vibe/config.toml": CONFIG },
  env: { VIBE_TOKEN_STORE: "file", VIBE_CLI_OIDC_FLOW: "device" },

  // Its command signs in only on a screen of its own; the protocol hands the page over.
  async signIn(run) {
    const acp = new Acp(run, { argv: ["vibe-acp"] });
    const step = (action: object) =>
      acp.call("authenticate", { methodId: DELEGATED, _meta: action }).then((v) => fields(fields(v._meta)[DELEGATED]));
    try {
      await acp.initialize({ _meta: { [DELEGATED]: true } });
      const { attemptId, signInUrl, userCode } = await Promise.race([
        step({ action: "start" }),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error("no page")), PAGE_MS).unref()),
      ]);
      if (typeof signInUrl !== "string") return null;
      let stands: "done" | "waiting" | "refused" = "waiting";
      const ended = step({ action: "complete", attemptId }).then(
        (v) => {
          stands = v.status === "completed" ? "done" : "refused";
        },
        () => {
          stands = "refused";
        },
      );
      return {
        page: signInUrl,
        codeToType: typeof userCode === "string" ? userCode : null,
        async finish() {
          await orMoment(ended);
          return stands;
        },
      };
    } catch {
      return null;
    }
  },

  answer: (run, ask) => byAcp(run, { argv: ["vibe-acp"] }, ask),
  signOut: ["vibe", "logout"],
};
