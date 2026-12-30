// A small release for these tests, made up by hand, and a plan to install it: a main program, and four members with what the lines of the check and
// the names of a copy's things rest on.
import { type OpenRelease, type ProgramName, type ProgramSettings } from "@civicsmith/dist-bundler";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Plan } from "../contract.ts";
import type { Release } from "../src/check/there.ts";
import { readPlan } from "../src/form.ts";
import { HARBOR, there } from "./world.ts";

/** A plan as the page would send it: to install the copy `harbor`, choosing nothing, but for what is given. */
export const planOf = (over: object = {}): Plan =>
  there(
    readPlan({
      ...{ account: HARBOR, name: "harbor", aiPrograms: [], do: "install", level: "team", place: null },
      ...{ profiles: [], forCopy: false, ...over },
    }),
  );

type Stated = Partial<Omit<ProgramSettings, "program">>;

const provider = { from: "made_in_account", dockerfile: "container/Dockerfile", target: "npm", arguments: {} } as const;
const DIGEST = `sha256:${"0".repeat(64)}`;

const STATED: Partial<Record<ProgramName, Stated>> = {
  main: {
    ...{ calledAs: null, cpuMilliseconds: 40_000, schedules: ["* * * * *"], hasAddress: true },
    bindings: [
      { name: "STORE", needed: true, is: "object", class: "Store" },
      { name: "CAPTURES", needed: true, is: "files", store: "captured" },
      { name: "SEARCH_GATEWAY", needed: false, is: "value", value: "search_gateway" },
    ],
  },
  agent: { bindings: [{ name: "GATEWAY_ID", needed: false, is: "value", value: "ai_gateway" }] },
  "file-scanner": {
    bindings: [
      { name: "SCANNER", needed: true, is: "object", class: "Scanner" },
      { name: "SECURITY_VPC", needed: false, is: "private_network" },
    ],
    containers: [
      {
        ...{ class: "Scanner", images: ["scanner"], shell: false, logs: false },
        ...{ policy: "default", machine: "basic", most: 2 },
      },
    ],
    images: [{ name: "scanner", from: "published", address: `docker.io/civicsmith/scanner@${DIGEST}` }],
  },
  keyholder: {
    bindings: [
      { name: "CLIENT_SECRETS", needed: false, is: "secret", secret: "given" },
      { name: "KEY_STORE", needed: false, is: "value", value: "key_store" },
      { name: "KEY_STORE_TOKEN", needed: false, is: "secret", secret: "given" },
    ],
    images: [{ ...provider, name: "codex", supplied: false, version: "0.1.0" }],
  },
  // As one that this release's main program doesn't call yet.
  "sheet-worker": { calledAs: null },
};

function programOf(program: ProgramName): OpenRelease["programs"][ProgramName] {
  const settings: ProgramSettings = {
    ...{ format: "civicsmith-settings/1", program, module: "worker.js", compatibilityDate: "2026-07-01" },
    ...{ compatibilityFlags: [], cpuMilliseconds: null, subrequests: null, requestLogs: false, schedules: [] },
    ...{ hasAddress: false, calledAs: program.toUpperCase(), bindings: [], containers: [], images: [], gateways: [] },
    interface: null,
    ...STATED[program],
  };
  return {
    settings,
    script: { program, path: "worker.js", kind: "script", sha256: sha256(program), bytes: 1 },
    files: [],
  };
}

/** The release of these tests. `altered` is a file of it that isn't as it was signed. */
export const released = (version: string, altered?: string): Release => ({
  version,
  programs: {
    main: programOf("main"),
    agent: programOf("agent"),
    "ai-tester": programOf("ai-tester"),
    "archive-worker": programOf("archive-worker"),
    browser: programOf("browser"),
    "file-scanner": programOf("file-scanner"),
    keyholder: programOf("keyholder"),
    "ocr-worker": programOf("ocr-worker"),
    "pdf-worker": programOf("pdf-worker"),
    "sheet-worker": programOf("sheet-worker"),
  },
  readAll: async () =>
    altered === undefined ? { ok: true, value: null } : { ok: false, code: "file_altered", file: altered },
});
