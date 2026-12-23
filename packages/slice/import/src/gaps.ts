// What a finding lacks, or what its check does not show of it, that whoever accepts it must state: its own, the case's
// and that of whatever lies beneath it. One thing that many findings lack has one name.
import { sha256 } from "@civicsmith/kernel-grammar";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { CaseCheck, FindingCheck, Missing } from "@civicsmith/tool-case-checker";
import type { Caveat, Gap, GapKey, NotCome, PublisherShown } from "../contract.ts";
import { GAPS_SHOWN, PATHS_SHOWN } from "./limits.ts";
import type { ImportState } from "./state.ts";
import { FINDING_GAP, GAP } from "./tables.ts";
import { json, written } from "./values.ts";

/** A leg on an edition this team published, by the finding that has it. */
export type OursLeg = Omit<Extract<Caveat, { readonly code: "rests_on_ours" }>, "code" | "key">;
/** What a finding is made from that its check does not say: the findings its legs rest on, and its legs on ours. */
export type Beneath = { readonly beneath: readonly string[]; readonly ours: readonly OursLeg[] };

const nameOf = (value: unknown): GapKey => sha256(`gap\n${written(value)}`).slice(0, 32) as GapKey;

/** The gaps of one edition as they are found, each once by its name. */
class Found {
  readonly gaps = new Map<GapKey, Gap>();
  readonly #paths = new Map<GapKey, Set<string>>();
  readonly #causeOf: (path: string) => NotCome;
  constructor(causeOf: (path: string) => NotCome) {
    this.#causeOf = causeOf;
  }

  /** Takes in something missing: files that did not come are one gap for each part and cause. */
  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  missing(one: Missing): GapKey {
    if (one.code !== "file_missing") return this.keep(one);
    const { code, part, path } = one;
    const cause = this.#causeOf(path);
    const gap = nameOf({ code, part, cause });
    const paths = this.#paths.get(gap) ?? new Set();
    this.#paths.set(gap, paths.add(path));
    const first = [...paths].slice(0, PATHS_SHOWN);
    this.gaps.set(gap, { gap, is: { code, part, cause, files: paths.size, first } });
    return gap;
  }
  keep(is: Exclude<Gap["is"], { readonly code: "file_missing" }>): GapKey {
    const gap = nameOf(is);
    this.gaps.set(gap, { gap, is });
    return gap;
  }
}

/** Every gap of an edition, and the names of those each finding has, by its key in the document. */
// canon:hb48e3 — A team accepts finding by finding or the whole case in one act, and never a finding that did not recreate
// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
export function gapsOf(
  check: CaseCheck,
  shown: PublisherShown,
  beneath: ReadonlyMap<string, Beneath>,
  causeOf: (path: string) => NotCome,
): { readonly gaps: readonly Gap[]; readonly of: ReadonlyMap<string, ReadonlySet<GapKey>> } {
  const found = new Found(causeOf);
  const ofCase = check.missing.map((one) => found.missing(one));
  // canon:bdshj6 — A package from another team proves integrity, not authorship
  if (
    shown === "publisher_unread" ||
    shown === "publisher_other_team" ||
    shown === "address_of_the_case" ||
    shown === "signature_not_held"
  )
    ofCase.push(found.keep({ code: "publisher_not_shown", why: shown }));
  const own = new Map(
    check.findings.map((one) => [one.finding, ownGaps(found, one, beneath.get(one.finding)?.ours ?? [])]),
  );
  const of = new Map(
    check.findings.map(({ finding }) => [
      finding,
      new Set([...ofCase, ...[...reachable(finding, beneath)].flatMap((key) => own.get(key) ?? [])]),
    ]),
  );
  return { gaps: [...found.gaps.values()], of };
}
function ownGaps(
  found: Found,
  { finding, missing, unconfirmed }: FindingCheck,
  ours: readonly OursLeg[],
): readonly GapKey[] {
  const gaps = missing.map((one) => found.missing(one));
  for (const one of unconfirmed)
    if (one.code === "key_revoked" || one.code === "edition_not_checked") gaps.push(found.keep(one));
  // canon:a51ta6 — Each team keeps its own accepted body of work
  for (const leg of ours) gaps.push(found.keep({ code: "rests_on_ours", key: finding, ...leg }));
  return gaps;
}
/** A finding and every one beneath it, each once. */
function reachable(finding: string, beneath: ReadonlyMap<string, Beneath>): ReadonlySet<string> {
  const all = new Set([finding]);
  for (const key of all) for (const next of beneath.get(key)?.beneath ?? []) all.add(next);
  return all;
}

// ---- as they are held ----

export const gapRead = (row: Row): Gap => ({ gap: String(row.gap) as GapKey, is: json(row.said) });
export const gapsHeld = (state: ImportState, edition: string, finding: string): readonly Gap[] =>
  state
    .rows(
      sql`SELECT g.* FROM ${FINDING_GAP} f JOIN ${GAP} g ON g.edition = f.edition AND g.n = f.n WHERE f.edition = ${edition} AND f.finding = ${finding} ORDER BY g.n`,
    )
    .map(gapRead);
export function gapsShown(
  state: ImportState,
  edition: string,
  finding: string,
): { all: number; first: readonly Gap[] } {
  const all = Number(
    state.row(sql`SELECT count(*) AS n FROM ${FINDING_GAP} WHERE edition = ${edition} AND finding = ${finding}`)?.n ??
      0,
  );
  const first = state
    .rows(
      sql`SELECT g.* FROM ${FINDING_GAP} f JOIN ${GAP} g ON g.edition = f.edition AND g.n = f.n WHERE f.edition = ${edition} AND f.finding = ${finding} ORDER BY g.n LIMIT ${GAPS_SHOWN}`,
    )
    .map(gapRead);
  return { all, first };
}
export const isCaveat = (is: Gap["is"]): is is Caveat =>
  ["publisher_not_shown", "key_revoked", "edition_not_checked", "rests_on_ours"].includes(is.code);
