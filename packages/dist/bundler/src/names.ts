// The programs of a release, and where each file of one is.
import type { MemberName, ProgramName, Signed } from "../contract.ts";

export const MEMBER_NAMES: readonly MemberName[] = Object.freeze([
  "agent",
  "ai-tester",
  "archive-worker",
  "browser",
  "file-scanner",
  "keyholder",
  "ocr-worker",
  "pdf-worker",
  "sheet-worker",
]);

export const PROGRAM_NAMES: readonly ProgramName[] = Object.freeze(["main", ...MEMBER_NAMES] as const);

/** A script's name, in its program's folder and as it is uploaded. */
export const SCRIPT = "worker.js";
export const SETTINGS = "settings.json";
export const MAKING = "making.json";
export const LICENCES = "licences.txt";
/** The folders of a program that hold the interface's files, and those its images are made from. */
export const INTERFACE = "interface";
export const IMAGES = "images";

/** The files that belong to no program: the list of every other, the statement made of it, and the notice. */
export const LIST = "release.json";
export const STATEMENT = "statement.txt";
export const NOTICE = "notice.json";
export const signatureOf = (signed: Signed): string => `signatures/${signed}.sig`;

/** Every file that a completed release's list does not name. */
export const BESIDE: readonly string[] = Object.freeze([
  LIST,
  STATEMENT,
  NOTICE,
  ...(["main", "statement", "notice"] satisfies Signed[]).map(signatureOf),
]);

/** A path the statement can state: its own marks (a colon, a comma, a space, a line) are in none, and no step leads up. */
export const isStatable = (path: string): boolean =>
  path.split("/").every((step) => /^[A-Za-z0-9._@$+~()[\]-]+$/.test(step) && step !== "." && step !== "..");
