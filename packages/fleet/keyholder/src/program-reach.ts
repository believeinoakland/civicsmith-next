// Where each provider's own program may go, and the names by which its container asks the keyholder for its sign-in.
// Pure, and read on both sides: by the program host's Worker, by its containers and by the keyholder.

import type { ProgramReach } from "../contract.ts";

/** What Copilot itself needs of a host of its provider's: the models, and an answer of one. The same hosts serve GitHub's
 *  remote tools and its agents, which act on the member's repositories. */
const COPILOT_PATHS = [
  "/meta",
  "/models",
  "/models/",
  "/chat/completions",
  "/responses",
  "/responses/",
  "/v1/messages",
] as const;

/** What Amp's own package names for a sign-in and an answer. The same host serves its threads' files and pages, its
 *  webhooks and its workspaces' members. */
const AMP_PATHS = [
  "/api/auth/",
  "/api/internal",
  "/api/thread-actors",
  "/api/thread-actors/",
  "/api/threads/",
  "/api/user-actor-credentials",
] as const;

/** Every use of a program, and what its sign-in renews by, passes these hosts; its telemetry and its updates go
 *  elsewhere, and are not let out. */
export const programReach: Readonly<Record<string, readonly ProgramReach[]>> = Object.freeze({
  // The sign-in GitHub gives the program can also read and write the member's repositories and gists, so only what
  // signing in and Copilot itself need of github.com is reached.
  copilot: [
    { host: "github.com", paths: ["/login/"] },
    { host: "api.github.com", paths: ["/copilot_internal/"] },
    { host: "api.githubcopilot.com", paths: COPILOT_PATHS },
    { host: "api.individual.githubcopilot.com", paths: COPILOT_PATHS },
    { host: "api.business.githubcopilot.com", paths: COPILOT_PATHS },
    { host: "api.enterprise.githubcopilot.com", paths: COPILOT_PATHS },
  ],
  "grok-build": [{ host: "auth.x.ai" }, { host: "cli-chat-proxy.grok.com" }],
  vibe: [
    { host: "auth.mistral.ai" },
    { host: "api.mistral.ai" },
    { host: "chat.mistral.ai", paths: ["/api/v1/code/"] },
  ],
  hermes: [{ host: "portal.nousresearch.com" }, { host: "inference-api.nousresearch.com" }],
  mmx: [
    { host: "account.minimax.io" },
    { host: "api.minimax.io", paths: ["/anthropic/v1/messages", "/v1/token_plan/"] },
  ],
  // The same host serves the member's conversations.
  "claude-code": [
    { host: "api.anthropic.com" },
    { host: "claude.ai", paths: ["/oauth/"] },
    { host: "platform.claude.com" },
  ],
  "qwen-code": [{ host: "auth.qwen.ai" }, { host: "api.qwen.ai" }],
  codebuddy: [{ host: "www.codebuddy.ai" }],
  ollama: [{ host: "ollama.com" }],
  // The sign-in and most requests; and an agent's. What serves its search of code is not let out.
  cursor: [{ host: "api2.cursor.sh" }, { host: "api5.cursor.sh" }, { host: "*.api5.cursor.sh" }],
  amp: [{ host: "ampcode.com", paths: AMP_PATHS }],
  devin: [{ host: "*.devin.ai" }, { host: "server.codeium.com" }],
  tabnine: [{ host: "*.tabnine.com" }],
  kilo: [
    { host: "uts.kiloapps.io" },
    { host: "uts-feed.kiloapps.io" },
    { host: "ai-gateway.kilo.ai" },
    { host: "api.kilo.ai" },
  ],
  gemini: [
    { host: "oauth2.googleapis.com" },
    { host: "www.googleapis.com", paths: ["/oauth2/"] },
    { host: "cloudcode-pa.googleapis.com" },
  ],
  antigravity: [
    { host: "oauth2.googleapis.com" },
    { host: "www.googleapis.com", paths: ["/oauth2/"] },
    { host: "cloudcode-pa.googleapis.com" },
    { host: "daily-cloudcode-pa.googleapis.com" },
  ],
  muse: [{ host: "auth.meta.com" }, { host: "*.meta.ai" }],
  // The sign-in OpenAI gives the program can also read the member's conversations, by other paths of the same host.
  codex: [
    { host: "auth.openai.com", paths: ["/api/accounts/deviceauth/", "/oauth/"] },
    {
      host: "chatgpt.com",
      paths: ["/backend-api/codex/", "/backend-api/wham/accounts/check", "/backend-api/wham/settings/user"],
    },
  ],
  // By its source: its sign-in, the key it makes of it for the plan, and the plan's models. The same hosts serve the
  // member's payments, sites and remote devices.
  zcode: [
    {
      host: "zcode.z.ai",
      paths: [
        "/api/v1/oauth/cli/",
        "/api/v1/zcode-plan/anthropic/",
        "/api/v1/off-peak/anthropic/",
        "/api/v1/highspeed/anthropic/",
        "/api/v1/ultra-zai/anthropic/",
      ],
    },
    {
      host: "api.z.ai",
      paths: ["/api/auth/z/login", "/api/biz/customer/getCustomerInfo", "/api/biz/v1/organization/", "/api/anthropic/"],
    },
  ],
});

export const programDoor = Object.freeze({
  // No name of a public network, so it leads nowhere where the door is not.
  host: "keyholder.internal",
  files: "/files",
  file: "/file",
  code: "/code",
  headers: Object.freeze({ signIn: "x-sign-in", member: "x-member", holder: "x-holder" }),
});

export const isProgram = (name: unknown): name is string =>
  typeof name === "string" && Object.hasOwn(programReach, name);

/** Whether a program may send a request to `url`. */
export function mayReach(program: string, url: URL): boolean {
  if (
    !isProgram(program) ||
    url.protocol !== "https:" ||
    url.port !== "" ||
    url.username !== "" ||
    url.password !== ""
  ) {
    return false;
  }
  // A server may read an encoded slash as one, and so another path than the one judged here.
  const plain = !/%2f|%5c/i.test(url.pathname);
  return (programReach[program] ?? []).some(
    ({ host, paths }) =>
      (host.startsWith("*.") ? url.hostname.endsWith(host.slice(1)) : url.hostname === host) &&
      (paths === undefined ||
        (plain && paths.some((path) => (path.endsWith("/") ? url.pathname.startsWith(path) : url.pathname === path)))),
  );
}
