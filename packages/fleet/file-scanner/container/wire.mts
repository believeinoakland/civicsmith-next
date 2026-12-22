// What the Worker and the two container programs say to each other. The images are built from this folder alone, so
// what both sides must agree on is stated here and the Worker's code takes only these types.

/** Every limit a ClamAV run is told, sent with each run: an image cannot read the Worker's figures, and refuses a run
 *  that leaves one out, so no limit is ever ClamAV's silent default. */
export const LIMIT_NAMES = [
  "fileBytes",
  "totalBytes",
  "files",
  "depth",
  "scanMs",
  "embeddedPeBytes",
  "htmlBytes",
  "scriptBytes",
  "zipTypeBytes",
  "partitions",
  "icons",
  "directoryBytes",
] as const;

export type RunLimits = Readonly<Record<(typeof LIMIT_NAMES)[number], number>>;

/** The figures a render is asked with. */
export const FIGURE_NAMES = ["dpi", "pages", "bytes", "ms", "entries", "directoryBytes"] as const;

export type RenderFigures = Readonly<Record<(typeof FIGURE_NAMES)[number], number>>;

/** One file's result as the scanning image settles it. */
export type EngineResult =
  | { readonly result: "clean" }
  | { readonly result: "found"; readonly findings: readonly string[] }
  | { readonly result: "encrypted"; readonly type: string }
  | {
      readonly result: "unknown";
      readonly cause:
        | { readonly code: "limit-reached"; readonly limit: string }
        | { readonly code: "unopenable"; readonly type: string }
        | { readonly code: "engine-error" };
    }
  /** The run's time was spent on the files before it. */
  | { readonly result: "not-run" };

/** A finished run: ClamAV's version as it states it, null when it states none, and a result by each file's number. */
export interface RunDone {
  readonly ok: true;
  readonly engineVersion: string | null;
  readonly results: Readonly<Record<string, EngineResult>>;
}

/** The set an image holds, null when none, and ClamAV's version. */
export interface SetHeld {
  readonly ok: true;
  readonly set: string | null;
  readonly engineVersion: string | null;
}

/** What `sigtool` says of one signature file. */
export interface FileVerified {
  readonly verified: boolean;
  readonly version: string | null;
  readonly buildTime: string | null;
}

export interface FilesVerified {
  readonly ok: true;
  readonly files: Readonly<Record<string, FileVerified>>;
}

/** What the updater did: the files of the complete set, and those that differ from the ones it was handed. */
export type Updated =
  | { readonly ok: true; readonly files: readonly string[]; readonly changed: readonly string[] }
  | { readonly ok: false; readonly code: "mirror-refused"; readonly said: string };

/** A render's particulars, sent as the headers of its answer. */
export const VIEW_HEADERS = {
  digest: "x-digest",
  pages: "x-pages",
  sourcePages: "x-source-pages",
  sourcePagesExact: "x-source-pages-exact",
} as const;

/** A render refused by the image. */
export type RenderRefused =
  | { readonly ok: false; readonly code: "encrypted" | "time-limit" | "figures-missing" }
  | {
      readonly ok: false;
      readonly code: "not-renderable";
      readonly cause:
        | "not-a-pdf"
        | "not-an-office-document"
        | "directory-over-limit"
        | "conversion-failed"
        | "no-pages";
    }
  | { readonly ok: false; readonly code: "render-failed"; readonly cause: "drawing-failed" | "first-page-over-limit" };
