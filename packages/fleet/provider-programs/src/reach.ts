// Where each provider's own program may go, and the names by which its container asks the keyholder for its sign-in.
// Pure, and read on both sides: by the containers and by the keyholder, whose door judges by it.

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

/** What Droid was seen to need of its provider's hosts to sign in and to answer. */
const DROID_PATHS = [
  "/api/cli/whoami",
  "/api/feature-flags",
  "/api/llm/",
  "/api/organization/managed-settings",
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
  // By its source. The same host serves the account's payments, notices and exported conversations.
  "deepseek-harness": [{ host: "platform.deepseek.com", paths: ["/auth-api/v0/dsh/"] }, { host: "api.deepseek.com" }],
  // The host its key is taken at, by what it was seen to call there.
  junie: [
    { host: "ingrazzio-cloud-prod.labs.jb.gg", paths: ["/api/feature-flags/", "/auth/reset", "/v1/", "/v1beta1/"] },
  ],
  // Its site outside mainland China, on which the member signs in.
  "kimi-code": [{ host: "auth.kimi.ai" }, { host: "api.kimi.ai", paths: ["/coding/"] }],
  // Its console, its models, and the list of them. The host serves shared conversations beside them.
  opencode: [{ host: "opencode.ai", paths: ["/console/", "/zen/"] }, { host: "models.opencode.ai" }],
  "poe-code": [{ host: "api.poe.com" }],
  // Its site outside mainland China: a sign-in by its command, and the plan's models.
  "step-code": [
    { host: "platform.stepfun.ai", paths: ["/api/stdhttp/v1/cli-login", "/api/stdhttp/v1/cli-login/"] },
    { host: "api.stepfun.ai", paths: ["/step_plan/"] },
  ],
  // Its pages are opened by the member's browser alone; the program is given the address of its models by the sign-in.
  "mimo-code": [
    { host: "api.xiaomimimo.com" },
    { host: "token-plan-cn.xiaomimimo.com" },
    { host: "token-plan-ams.xiaomimimo.com" },
    { host: "token-plan-sgp.xiaomimimo.com" },
  ],
  // Its sign-in's host serves others' sign-ins too. Its provider's are those its network page names, which also keep the
  // member's sessions, automations and connectors.
  droid: [
    { host: "api.workos.com", paths: ["/user_management/authorize/device", "/user_management/authenticate"] },
    { host: "api.factory.ai", paths: DROID_PATHS },
    { host: "api.eu.factory.ai", paths: DROID_PATHS },
    { host: "prem.factory.ai", paths: DROID_PATHS },
    { host: "prem.eu.factory.ai", paths: DROID_PATHS },
  ],
  // By its source: its sign-in gives a token that it trades at Google's service for others' sign-ins too, once when the
  // member signs in and then each time it is renewed. Where that service refuses, it asks by its provider's own host.
  oz: [
    { host: "app.warp.dev" },
    { host: "rtc.app.warp.dev" },
    { host: "securetoken.googleapis.com", paths: ["/v1/token"] },
    { host: "identitytoolkit.googleapis.com", paths: ["/v1/accounts:signInWithCustomToken"] },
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
