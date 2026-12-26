// The checks the core registers with `kernel/record` for the norm bundle: its declaration is one the core's own act
// wrote, it is never revised but to take out what an expunged document said, and no other norm supersedes the norm it supersedes. The gate runs them on every write
// and the audit on every held bundle, through the core's own handle, so they are fed the same input wherever they run.
import type { CheckSpec, CheckSubject } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { NORM_TYPE, PACKAGE_NAME } from "./declare.ts";
import { isObject, text } from "./shapes.ts";
import type { NormsState } from "./state.ts";
import { NORM } from "./tables.ts";

const STAMP = [{ type: NORM_TYPE, version: 1 }] as const;

/** The declaration's file read as JSON, or `null` where it is absent or unreadable. */
function declaration(subject: CheckSubject): { readonly [key: string]: unknown } | null {
  const held = subject.text("norm.json");
  if (held === null) return null;
  try {
    const parsed: unknown = JSON.parse(held);
    return isObject(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** The bundle holds `norm.json`, naming a citation, a kind, an issuer, a held state, a period and a reason. */
// canon:81e72d — A declaration names a citation, a kind and an issuer, each required
export const normFormed: CheckSpec<"norm_malformed"> = {
  name: "norm_formed",
  invariant: 2,
  appliesTo: STAMP,
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["norm_malformed"],
  judge: (subject) => {
    const held = declaration(subject);
    const formed =
      held !== null &&
      typeof held.citation === "string" &&
      typeof held.kind === "string" &&
      isObject(held.issuer) &&
      isObject(held.held) &&
      isObject(held.period) &&
      typeof held.reason === "string";
    return formed ? [] : [{ code: "norm_malformed", severity: "error", path: "norm.json" }];
  },
};

/** The operation by which a norm's bundle is written without what it read from a document since expunged. */
export const TAKE_EXPUNGED = "take_expunged";

/** Whether the write is that operation's, which the record lets change nothing else (`Revising`). */
const takesExpunged = ({ writer }: CheckSubject): boolean =>
  writer.writer === "mechanical" && writer.operation.owner === PACKAGE_NAME && writer.operation.name === TAKE_EXPUNGED;

/** A norm bundle is only ever created: a revision of one is refused, but where it takes out what an expunged document
 *  said. */
// canon:d369t4 — A declaration is never edited; a correction is a new norm that supersedes it, both naming the link
export const normNeverRevised: CheckSpec<"norm_revised"> = {
  name: "norm_never_revised",
  invariant: 2,
  appliesTo: STAMP,
  scopes: ["meaning"],
  readsAcross: [],
  codes: ["norm_revised"],
  judge: (subject) =>
    subject.replaces === null || takesExpunged(subject)
      ? []
      : [{ code: "norm_revised", severity: "error", path: "norm.json" }],
};

/** No other norm supersedes the norm this one supersedes. */
// canon:w039b7 — A norm is superseded by at most one norm
// canon:3ztqd4 — Each fact has one owner, and the one-owner rule is a check at the record's gate
export function supersededOnce(state: NormsState): CheckSpec<"norm_superseded_twice"> {
  return {
    name: "norm_superseded_once",
    invariant: 2,
    appliesTo: STAMP,
    scopes: ["meaning"],
    readsAcross: [],
    codes: ["norm_superseded_twice"],
    judge: (subject) => {
      const held = declaration(subject);
      if (held === null || typeof held.supersedes !== "string") return [];
      const others = state
        .rows(sql`SELECT id FROM ${NORM} WHERE supersedes = ${held.supersedes}`)
        .filter((row) => text(row.id) !== subject.id);
      return others.length === 0 ? [] : [{ code: "norm_superseded_twice", severity: "error", path: "norm.json" }];
    },
  };
}
