// What refuses a case, from whichever package beneath, read into one shape: the code; what a refusal tells of it, by name
// (rule: what a refusal tells); and, for a case already signed, why that stops it, or that it is to be tried again.
import type { NotAnOwner } from "@civicsmith/kernel-authority";
import type { KeyAbsent, KeyUnaccepted } from "@civicsmith/kernel-credentials";
import { canonicalJson, type Sha256Hex } from "@civicsmith/kernel-grammar";
import type { ForeignCode, RefusalFact } from "@civicsmith/kernel-ops";
import {
  type HeldState,
  heldStateOf,
  type NotHeld,
  type PreparationUnknown,
  type PreparedByAnother,
  type RecheckDetail,
} from "@civicsmith/slice-case-preparation";
import type { RefusalDetail, SignatureWhy } from "@civicsmith/slice-public-docket";
import type { EditionRefusal } from "@civicsmith/slice-publication";
import type * as C from "../contract.ts";
import { nameOf } from "./declare.ts";
import type { Named } from "./door.ts";
import type { Reason } from "./signings.ts";
import type { State } from "./state.ts";
import { refuse } from "./values.ts";

/** `reason` is why a signing it is found of stops, `null` where nothing was found to have changed: something can't be
 *  asked or read now, or a file is being destroyed. `lost` is a file that the public store doesn't hold, or won't. */
export type Fault<K extends string = string> = {
  readonly code: K;
  readonly facts: readonly RefusalFact[];
  readonly reason: Reason | null;
  readonly lost?: Sha256Hex;
};
export type Judged<T, K extends string> =
  { readonly ok: true; readonly value: T } | { readonly ok: false; readonly fault: Fault<K> };
/** A fault as an act refuses by it, before anything is recorded. */
export const refusedBy = <K extends string>({ code, facts }: Fault<K>) => refuse(code, { facts });

const PREPARATION = nameOf("slice-case-preparation");
const CHECKS = nameOf("slice-case-checks");
const JUDGING = nameOf("slice-case-judging");
const PUBLICATION = nameOf("slice-publication");
const DOCKET = nameOf("slice-public-docket");
const CREDENTIALS = nameOf("kernel-credentials");
const fact = (name: string, value: string | number | null | undefined): readonly RefusalFact[] =>
  value === undefined || value === null ? [] : [{ name, value }];

const reason = (why: C.StoppedBy, more: Partial<Reason> = {}): Reason => ({ why, changed: [], failed: [], ...more });
const NOT_AN_OWNER: Fault<NotAnOwner> = { code: "not_an_owner", facts: [], reason: reason("not_an_owner") };
/** The signer is no owner of the project any more, or no active member. */
export const notAnOwner = NOT_AN_OWNER;

/** The check doesn't stand, or that can't be told. */
export function notHeld(state: HeldState): Fault<NotHeld> {
  const facts = [{ name: "state", code: state.is, owner: PREPARATION }];
  return {
    code: "not_held",
    facts,
    reason: state.is === "void" ? reason("not_held", { changed: state.why }) : null,
  };
}
const UNTOLD: HeldState = { is: "undetermined" };
/** Something of the case that signing must know can't be read. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const unread = (): Fault<NotHeld> => notHeld(UNTOLD);

/** The docket entry that stands in the way. */
const entryFacts = (by: RefusalDetail["by"] | null) => [...fact("case", by?.case), ...fact("entry", by?.entry)];
/** What fails and what is wanted, each once, by its code, with what is told of it; of what the published record would
 *  refuse, its own reason, and after it each docket entry that stands in the way; of a member's words that accuse, each. A check that could not be made found
 *  nothing to fail, so it is none of these. */
function codesOf({ faults = [], wants = [] }: RecheckDetail): ReadonlyMap<string, readonly RefusalFact[]> {
  const failed = new Map<string, readonly RefusalFact[]>();
  const entries = new Set<string>();
  for (const one of faults) {
    if (one.unmade) continue;
    if (one.check === "not_publishable") {
      if (one.why === null) continue;
      const before = failed.get(one.why) ?? [{ name: "why", code: one.why, owner: PUBLICATION }];
      const entry = canonicalJson([one.why, one.by]);
      failed.set(one.why, entries.has(entry) ? before : [...before, ...entryFacts(one.by)]);
      entries.add(entry);
    } else {
      const before = failed.get(one.check) ?? [{ name: "check", code: one.check, owner: JUDGING }];
      const words = one.check === "words_accuse" ? fact("forbidden_word", one.of.words) : [];
      const isTold = words.some(({ value }) => before.some((told) => told.value === value));
      failed.set(one.check, isTold ? before : [...before, ...words]);
    }
  }
  for (const { want } of wants) failed.set(want, [{ name: "want", code: want, owner: CHECKS }]);
  return failed;
}
type PreparedRefusal = PreparationUnknown | NotAnOwner | PreparedByAnother | NotHeld;
/** What `slice/case-preparation` refuses by. */
export function ofPrepared<K extends PreparedRefusal | "case_not_ready">(
  state: State,
  named: Named,
  { code, ...detail }: { readonly code: K } & RecheckDetail,
): Fault<K> {
  const as = (fault: Fault): Fault<K> => fault as Fault<K>;
  switch (code) {
    case "not_held": {
      const stands = detail.state ?? heldStateOf(state.given.preparing, named.project, named.preparation) ?? UNTOLD;
      // Refused all the same, it is held for others: this owner may no longer see all that it rests on, so to them it
      // can't be told.
      const fault = notHeld(stands.is === "held" ? UNTOLD : stands);
      // What the published record would refuse for now alone, and what is wanted, leave it untold and yet are known.
      return as({ ...fault, facts: [...fault.facts, ...[...codesOf(detail).values()].flat()] });
    }
    case "case_not_ready": {
      const codes = codesOf(detail);
      const untold = detail.state?.is === "undetermined";
      const facts = [...codes.values()].flat();
      return {
        code,
        facts: untold ? [{ name: "state", code: "undetermined", owner: PREPARATION }, ...facts] : facts,
        reason: untold ? null : reason("case_not_ready", { failed: [...codes.keys()] }),
      };
    }
    default:
      // Whoever signed prepared the case and had joined, so of a signing any of these says that they are an owner no more.
      return { code, facts: [], reason: reason("not_an_owner") };
  }
}

/** What refuses an edition by what is published now. */
export function ofEdition(
  code: EditionRefusal,
  { finding, file, by }: RefusalDetail,
): Fault<C.PublishRefused | NotAnOwner> {
  if (code === "signer_not_owner") return NOT_AN_OWNER;
  const facts = [...fact("finding", finding), ...fact("file", file), ...entryFacts(by)];
  if (code === "file_being_destroyed")
    return { code, facts, reason: null, ...(file === undefined ? {} : { lost: file }) };
  return { code, facts, reason: reason(code) };
}

/** What a refusal of an edition's text, or of its signatures, tells. */
type SignedDetail = {
  readonly at?: string | null;
  readonly version?: string;
  readonly faults?: readonly { readonly check: string; readonly words?: string | null }[];
  readonly finding?: string;
  readonly material?: Sha256Hex;
  readonly account?: number;
  readonly file?: Sha256Hex;
  readonly why?: SignatureWhy | KeyUnaccepted | KeyAbsent;
};
const FINAL = [
  "case_format_unknown",
  "case_too_large",
  "case_method_unknown",
  "case_malformed",
  "case_page_differs",
  "team_differs",
  "case_checks_failed",
  "rule_files_outdated",
  "finding_unsigned",
  "evidence_unsigned",
  "signature_refused",
  "key_not_accepted",
] as const satisfies readonly C.PublishRefused[];
type Final = (typeof FINAL)[number];
const isFinal = (code: string): code is Final => (FINAL as readonly string[]).includes(code);

/** What refuses an edition by its own text, its signatures or its key, or by whom it was signed. Any other code is
 *  another package's, of something that could not be asked. */
export function ofSigned<K extends Final | "signer_not_owner" | ForeignCode>(
  code: K,
  { at, version, faults = [], finding, material, account, file, why }: SignedDetail,
): Fault<Final | NotAnOwner | ForeignCode> {
  if (code === "signer_not_owner") return NOT_AN_OWNER;
  if (!isFinal(code)) return { code: code as ForeignCode, facts: [], reason: null };
  const checks = [...new Set(faults.map((one) => one.check))];
  const facts: readonly RefusalFact[] = [
    ...fact("finding", finding),
    ...fact("file", material ?? file),
    ...fact("account", account),
    ...(why === undefined
      ? []
      : [{ name: "why", code: why, owner: code === "key_not_accepted" ? CREDENTIALS : DOCKET }]),
    ...fact("version", version),
    ...fact("part", at),
    ...checks.map((check) => ({ name: "check", code: check, owner: JUDGING })),
    // Which of a member's words are to be written again.
    ...[...new Set(faults.flatMap(({ check, words }) => (check === "words_accuse" ? (words ?? []) : [])))].flatMap(
      (words) => fact("forbidden_word", words),
    ),
  ];
  // A signature that the runtime could not judge was not found to be wrong.
  const untold = code === "signature_refused" && why === "not_judged";
  return { code, facts, reason: untold ? null : reason(code, { failed: checks }) };
}

/** A file the case carries is gone from the team's store, or its bytes are others now. */
export const FILE_GONE: Fault<"file_absent"> = { code: "file_absent", facts: [], reason: reason("file_absent") };
export const THINKING_MOVED: Fault<C.ThinkingJudgedSince> = {
  code: "thinking_judged_since",
  facts: [],
  reason: reason("thinking_judged_since"),
};
/** What stops a signing by itself, whatever is found of its case, as a fault. */
export const faultOf = (over: Reason): Fault<never> => ({ code: over.why as never, facts: [], reason: over });
/** Something can't be asked or read now. */
export const LATER: Fault = { code: "files_unavailable", facts: [], reason: null };
