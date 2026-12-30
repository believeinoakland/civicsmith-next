// A small release for these tests, made up by hand, and a plan to install it: a main program, and four members with what
// the lines of the check and the names of a copy's things rest on.
import type { OpenRelease, ProgramName, ProgramSettings, ReleasedFile } from "@civicsmith/dist-bundler";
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

export type Stated = Partial<Omit<ProgramSettings, "program">>;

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

/** The files of a program beside its script, each its text by its place. */
const FILES: Partial<Record<ProgramName, Readonly<Record<string, string>>>> = {
  main: { "data.bin": "data", "interface/index.html": "<p>the page</p>", "interface/program/app.js": "let page;" },
};
const kindOf = (path: string): ReleasedFile["kind"] => (path.startsWith("interface/") ? "interface" : "module_data");

/** The release of these tests. `altered` is a file of it that isn't as it was signed, and `more` states its programs
 *  anew. */
export function released(version: string, altered?: string, more: typeof STATED = {}): Release {
  const bytes = new Map<string, Uint8Array>();
  const fileOf = (program: ProgramName, path: string, kind: ReleasedFile["kind"], text: string): ReleasedFile => {
    const written = new TextEncoder().encode(text);
    bytes.set(`${program}/${path}`, written);
    return { program, path, kind, sha256: sha256(written), bytes: written.length };
  };
  const programOf = (program: ProgramName): OpenRelease["programs"][ProgramName] => ({
    settings: {
      ...{ format: "civicsmith-settings/1", program, module: "worker.js", compatibilityDate: "2026-07-01" },
      ...{ compatibilityFlags: [], cpuMilliseconds: null, subrequests: null, requestLogs: false, schedules: [] },
      ...{ hasAddress: false, calledAs: program.toUpperCase(), bindings: [], containers: [], images: [], gateways: [] },
      interface: null,
      ...STATED[program],
      ...more[program],
    },
    script: fileOf(program, "worker.js", "script", `// ${program} of ${version}`),
    files: Object.entries(FILES[program] ?? {}).map(([path, text]) => fileOf(program, path, kindOf(path), text)),
  });
  const refused = (file: string) => ({ ok: false, code: "file_altered", file }) as const;
  return {
    version,
    statement: sha256(version),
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
    read: async ({ program, path }) => {
      const file = `${program}/${path}`;
      return file === altered ? refused(file) : { ok: true, value: there(bytes.get(file)) };
    },
    readAll: async () => (altered === undefined ? { ok: true, value: null } : refused(altered)),
  };
}
