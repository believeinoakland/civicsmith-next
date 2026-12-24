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

/** What a sign-in, the rules of the member's organization and an answer need of Factory's host, by the calls Droid was
 *  seen to make. The same host serves the member's sessions, automations, files and connected apps. */
const FACTORY_PATHS = [
  "/api/cli/",
  "/api/feature-flags",
  "/api/organization/managed-settings",
  "/api/billing/limits",
  "/api/llm/",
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
  // The same hosts serve the account's balance, its notifications and its conversations.
  "deepseek-harness": [
    { host: "platform.deepseek.com", paths: ["/auth-api/v0/dsh/", "/auth-api/v0/users/logout"] },
    { host: "api.deepseek.com", paths: ["/models", "/anthropic/v1/messages"] },
  ],
  "kimi-code": [
    { host: "auth.kimi.com", paths: ["/api/oauth/"] },
    { host: "api.kimi.com", paths: ["/coding/v1/models", "/coding/v1/me", "/coding/v1/chat/completions"] },
  ],
  // Its list of models is asked for by nobody in particular.
  opencode: [
    {
      host: "opencode.ai",
      paths: ["/console/auth/", "/console/api/user", "/console/api/orgs", "/console/api/v2/config", "/inference/"],
    },
    { host: "models.opencode.ai" },
  ],
  "poe-code": [
    {
      host: "api.poe.com",
      paths: ["/token", "/v1/models", "/v1/responses", "/v1/chat/completions"],
    },
  ],
  // The provider's documents name the others of its hosts: one for each place, and one for some organizations.
  droid: [
    { host: "api.workos.com", paths: ["/user_management/authorize/device", "/user_management/authenticate"] },
    { host: "api.factory.ai", paths: FACTORY_PATHS },
    { host: "api.eu.factory.ai", paths: FACTORY_PATHS },
    { host: "prem.factory.ai", paths: FACTORY_PATHS },
    { host: "prem.eu.factory.ai", paths: FACTORY_PATHS },
  ],
  junie: [{ host: "ingrazzio-cloud-prod.labs.jb.gg" }],
  // By their published sources, these three.
  "step-code": [
    { host: "platform.stepfun.com", paths: ["/api/stdhttp/v1/cli-login/"] },
    { host: "api.stepfun.com", paths: ["/step_plan/v1/"] },
  ],
  // What its page gives has the key in it, so its sign-in calls nobody.
  "mimo-code": [
    { host: "api.xiaomimimo.com", paths: ["/v1/"] },
    { host: "token-plan-cn.xiaomimimo.com" },
    { host: "token-plan-ams.xiaomimimo.com" },
    { host: "token-plan-sgp.xiaomimimo.com" },
  ],
  // The same host serves the member's team and what it keeps there.
  oz: [
    {
      host: "app.warp.dev",
      paths: ["/api/v1/oauth/", "/api/v1/agent/", "/proxy/", "/client/login", "/graphql/v2", "/ai/"],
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
