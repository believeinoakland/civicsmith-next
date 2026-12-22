// The checks capture adds to the record's catalog, each reading its own tables: what a document is held as, and what a
// document must be to be vouched for.
import type { CheckSpec } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { CAPTURE_PATH } from "./bundle.ts";
import { strongest } from "./grade.ts";
import { INFORMATION } from "./ids.ts";
import type { CaptureState } from "./state.ts";
import { DOCUMENT } from "./tables.ts";

const common = {
  invariant: 8,
  appliesTo: [{ type: INFORMATION.name, version: 1 }],
  scopes: ["corpus"],
  readsAcross: [],
} as const;

/** A document holds one large file, its capture, or none where its source is only cited; and no captured text inline,
 *  where the record could not tell it from its own. */
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
// canon:91feyk — Capture
export const captureCheck = (): CheckSpec<"capture_misplaced"> => ({
  ...common,
  name: "information_capture",
  codes: ["capture_misplaced"],
  judge: ({ files }) =>
    files
      .filter((file) => (file.held === "large" ? file.path !== CAPTURE_PATH : file.path !== "bundle.md"))
      .map(({ path }) => ({ code: "capture_misplaced", severity: "error", path })),
});

/** A document is vouched for only at grade B or better, whoever writes the release. A letter lowered since, by a
 *  mark that a result was paid for, is told and is no error: the release was true when it was made. */
// canon:dv0gxq — Release requires Grade B or better on every attesting document
export const releaseCheck = (state: CaptureState): CheckSpec<"release_below_grade"> => ({
  ...common,
  name: "information_release",
  codes: ["release_below_grade"],
  judge: ({ id, fields, replaces }) => {
    if (fields.current_state !== "verified") return [];
    if (state.row(sql`SELECT document FROM ${DOCUMENT} WHERE document = ${id}`) === null) return [];
    if (strongest(state, id).letter !== "C") return [];
    const entering = replaces !== null && String(replaces.state) === "collected";
    return [{ code: "release_below_grade", severity: entering ? "error" : "warning", path: null }];
  },
});
