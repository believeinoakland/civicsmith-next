// The programs, as data: what the contract says of each, the hosts its container may reach, the size of that container,
// and how its image gets it. Pure, and read on every side: by the client, by the Worker and in the container. How each is
// driven is an adapter's, in `container/programs/`; a program added later is a row here and an adapter there.

import type { ProgramFacts, ProgramLimits } from "../contract.ts";

/** A host a program may call by HTTPS: its name, or `*.` and a name for any host under it; and, where the host serves
 *  more than the program needs, the paths it may call: one path, or, ending in `/`, every path under it. */
export interface Reach {
  readonly host: string;
  readonly paths?: readonly string[];
}

/** How the image gets the program: a package of a public registry, held to its lockfile in `container/locks/`; another
 *  public image; or a file the provider gives, which who builds the image puts in place. */
export type Source = "npm" | "pypi" | "image" | "supplied";

export interface ProgramRow extends ProgramFacts {
  readonly reach: readonly Reach[];
  readonly memoryMib: number;
  readonly source: Source;
  /** How long the program itself waits for the member, where that is less than `programLimits.signInMs`. */
  readonly signInMs?: number;
}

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

const BY_FILE = 2 * 1024 * 1024;
/** A prompt that travels as an argument: Linux takes at most 128 KiB in one. */
const BY_ARGUMENT = 120_000;

/** Every use of a program, and what its sign-in renews by, passes these hosts; its telemetry and its updates go
 *  elsewhere, and are not let out. */
const stated: readonly (Omit<ProgramRow, "program"> & { readonly program: string })[] = [
  {
    program: "copilot",
    provider: "GitHub",
    name: "Copilot CLI",
    version: "1.0.129",
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    // The sign-in GitHub gives the program can also read and write the member's repositories and gists, so only what
    // signing in and Copilot itself need of github.com is reached.
    reach: [
      { host: "github.com", paths: ["/login/"] },
      { host: "api.github.com", paths: ["/copilot_internal/"] },
      { host: "api.githubcopilot.com", paths: COPILOT_PATHS },
      { host: "api.individual.githubcopilot.com", paths: COPILOT_PATHS },
      { host: "api.business.githubcopilot.com", paths: COPILOT_PATHS },
      { host: "api.enterprise.githubcopilot.com", paths: COPILOT_PATHS },
    ],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "grok-build",
    provider: "xAI",
    name: "Grok Build",
    version: "1.0.116",
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [{ host: "auth.x.ai" }, { host: "cli-chat-proxy.grok.com" }],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "vibe",
    provider: "Mistral",
    name: "Mistral Vibe",
    version: "3.2.7",
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "uses-refused",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [
      { host: "auth.mistral.ai" },
      { host: "api.mistral.ai" },
      { host: "chat.mistral.ai", paths: ["/api/v1/code/"] },
    ],
    memoryMib: 1024,
    source: "pypi",
  },
  {
    program: "hermes",
    provider: "Nous Research",
    name: "Hermes Agent",
    version: "0.19.0",
    signInEnds: "code-shown",
    modelNeeded: true,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [{ host: "portal.nousresearch.com" }, { host: "inference-api.nousresearch.com" }],
    memoryMib: 1024,
    source: "pypi",
  },
  {
    program: "mmx",
    provider: "MiniMax",
    name: "MiniMax CLI",
    version: "1.0.31",
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: false,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [
      { host: "account.minimax.io" },
      { host: "api.minimax.io", paths: ["/anthropic/v1/messages", "/v1/token_plan/"] },
    ],
    memoryMib: 512,
    source: "npm",
  },
  {
    program: "claude-code",
    provider: "Anthropic",
    name: "Claude Code",
    version: "2.1.355",
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "read", answers: "read", toolsOff: "read" },
    reach: [{ host: "api.anthropic.com" }, { host: "claude.ai" }, { host: "platform.claude.com" }],
    memoryMib: 2048,
    source: "npm",
  },
  {
    program: "qwen-code",
    provider: "Alibaba",
    name: "Qwen Code",
    version: "0.31.0",
    signInEnds: "page-only",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [{ host: "auth.qwen.ai" }, { host: "api.qwen.ai" }],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "codebuddy",
    provider: "Tencent",
    name: "CodeBuddy Code",
    version: "2.191.3",
    signInEnds: "page-only",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [{ host: "www.codebuddy.ai" }],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "trae",
    provider: "ByteDance",
    name: "TRAE CLI",
    version: null,
    signInEnds: "page-only",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "container-only",
    known: { signIn: "reported", answers: "reported", toolsOff: "reported" },
    reach: [{ host: "*.trae.ai" }, { host: "*.trae.cn" }],
    memoryMib: 1024,
    source: "supplied",
  },
  {
    program: "ollama",
    provider: "Ollama",
    name: "Ollama",
    version: "0.40.25",
    signInEnds: "page-only",
    modelNeeded: true,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [{ host: "ollama.com" }],
    memoryMib: 512,
    source: "image",
  },
  {
    program: "cursor",
    provider: "Cursor",
    name: "Cursor SDK",
    version: "1.6.1",
    signInEnds: "page-only",
    modelNeeded: true,
    promptBytes: BY_FILE,
    inPieces: false,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "read", answers: "read", toolsOff: "read" },
    reach: [{ host: "api2.cursor.sh" }, { host: "api.cursor.com" }],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "amp",
    provider: "Amp",
    name: "Amp CLI",
    version: "0.0.1797955246",
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: false,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "reported", answers: "read", toolsOff: "read" },
    reach: [{ host: "ampcode.com" }],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "devin",
    provider: "Cognition",
    name: "Devin CLI",
    version: null,
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "container-only",
    known: { signIn: "reported", answers: "reported", toolsOff: "reported" },
    reach: [{ host: "*.devin.ai" }, { host: "server.codeium.com" }],
    memoryMib: 1024,
    source: "supplied",
  },
  {
    program: "tabnine",
    provider: "Tabnine",
    name: "Tabnine CLI",
    version: null,
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: false,
    statesUse: true,
    toolsOff: "container-only",
    known: { signIn: "reported", answers: "reported", toolsOff: "reported" },
    reach: [{ host: "*.tabnine.com" }],
    memoryMib: 1024,
    signInMs: 5 * 60_000,
    source: "supplied",
  },
  {
    program: "kilo",
    provider: "Kilo",
    name: "Kilo CLI",
    version: "7.10.0",
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "read", answers: "run", toolsOff: "run" },
    reach: [
      { host: "uts.kiloapps.io" },
      { host: "uts-feed.kiloapps.io" },
      { host: "ai-gateway.kilo.ai" },
      { host: "api.kilo.ai" },
    ],
    memoryMib: 1024,
    source: "npm",
  },
  {
    program: "gemini",
    provider: "Google",
    name: "Gemini CLI",
    version: "0.74.1",
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_FILE,
    inPieces: true,
    statesUse: true,
    toolsOff: "none-offered",
    known: { signIn: "run", answers: "run", toolsOff: "run" },
    reach: [
      { host: "oauth2.googleapis.com" },
      { host: "www.googleapis.com", paths: ["/oauth2/"] },
      { host: "cloudcode-pa.googleapis.com" },
    ],
    memoryMib: 1024,
    signInMs: 5 * 60_000,
    source: "npm",
  },
  {
    program: "antigravity",
    provider: "Google",
    name: "Antigravity CLI",
    version: null,
    signInEnds: "code-pasted",
    modelNeeded: false,
    promptBytes: BY_ARGUMENT,
    inPieces: false,
    statesUse: true,
    toolsOff: "container-only",
    known: { signIn: "read", answers: "reported", toolsOff: "reported" },
    reach: [
      { host: "oauth2.googleapis.com" },
      { host: "www.googleapis.com", paths: ["/oauth2/"] },
      { host: "cloudcode-pa.googleapis.com" },
      { host: "daily-cloudcode-pa.googleapis.com" },
    ],
    memoryMib: 1024,
    source: "supplied",
  },
  {
    program: "muse",
    provider: "Meta",
    name: "Muse Code",
    version: null,
    signInEnds: "code-shown",
    modelNeeded: false,
    promptBytes: BY_ARGUMENT,
    inPieces: true,
    statesUse: false,
    toolsOff: "container-only",
    known: { signIn: "reported", answers: "reported", toolsOff: "reported" },
    reach: [{ host: "auth.meta.com" }, { host: "*.meta.ai" }],
    memoryMib: 1024,
    source: "supplied",
  },
];

/** The catalog's names are made ids here, and nowhere else. */
export const rows = stated as readonly ProgramRow[];

export const rowOf = (program: string): ProgramRow | undefined => rows.find((r) => r.program === program);

/** The bytes a prompt and its instructions come to. */
export const askBytes = (ask: { readonly prompt: string; readonly instructions: string }): number =>
  new TextEncoder().encode(ask.prompt).length + new TextEncoder().encode(ask.instructions).length;

export const programCatalog: readonly ProgramFacts[] = rows.map(
  ({ reach: _r, memoryMib: _m, source: _s, signInMs: _t, ...facts }) => facts,
);

export const programLimits: ProgramLimits = {
  nameChars: 512,
  codeChars: 8192,
  modelBytes: 128,
  signInMs: 10 * 60_000,
  answerMs: 15 * 60_000,
  silenceMs: 5 * 60_000,
  idleMs: 10 * 60_000,
};

/** Whether a program's container may send a request to `url`. */
export function mayReach(program: string, url: URL): boolean {
  const row = rowOf(program);
  if (row === undefined || url.protocol !== "https:" || url.port !== "" || url.username !== "" || url.password !== "") {
    return false;
  }
  // A server may read an encoded slash as one, and so another path than the one judged here.
  const plain = !/%2f|%5c/i.test(url.pathname);
  return row.reach.some(
    ({ host, paths }) =>
      (host.startsWith("*.") ? url.hostname.endsWith(host.slice(1)) : url.hostname === host) &&
      (paths === undefined ||
        (plain && paths.some((path) => (path.endsWith("/") ? url.pathname.startsWith(path) : url.pathname === path)))),
  );
}
