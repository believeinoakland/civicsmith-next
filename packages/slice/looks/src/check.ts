// The judgment of a look given to the log: the one place each refusal of one is made. Pure but for the instant it is
// given as the present.
import { parseSearchLevel, type SearchLevel } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, type JsonValue, type Outcome, parseInstant } from "@civicsmith/kernel-grammar";
import type { CallerClass } from "@civicsmith/kernel-ops";
import type { Actor } from "@civicsmith/kernel-store";
import type {
  LookAuthority,
  LookBound,
  LookChange,
  LookCondition,
  LookDetail,
  LookRefused,
  LookResult,
  LookState,
  LookSubject,
  WebSearchSubject,
} from "../contract.ts";
import { ACT_AUTHORITY_KINDS, LOOK_STATES, oneOf } from "./declare.ts";
import { accept, refuse } from "./outcome.ts";
import {
  isCode,
  isObject,
  type Loose,
  msOf,
  partedOf,
  partFits,
  resultOf,
  said,
  subjectOf,
  webSearchOf,
} from "./shapes.ts";

/** Who looked, and the run an assistant's look was for. */
export type Looker = { readonly by: Actor; readonly class: CallerClass; readonly run: string | null };

/** A look as it is recorded: each part with its own fields alone, its instant in milliseconds beside it, and a present
 *  one the machine could name nothing for already turned to one that could not tell. */
export type Checked = {
  readonly at: Instant;
  readonly ms: number;
  readonly level: SearchLevel;
  readonly authority: LookAuthority;
  readonly subject: LookSubject | WebSearchSubject;
  readonly state: LookState;
  readonly governed: boolean;
  readonly condition: LookCondition | null;
  readonly bound: LookBound | null;
  readonly result: LookResult | null;
  readonly change: LookChange | null;
  readonly detail: LookDetail | null;
};

const CHANGES: readonly LookChange[] = ["first", "unchanged", "changed", "gone"];

/** A bound with its own fields alone, or `null` for a value that is none. */
export function boundOf(value: unknown): LookBound | null {
  if (!isObject(value) || !isCode(value.bound)) return null;
  return typeof value.limit === "number" && Number.isFinite(value.limit) && value.limit > 0
    ? ({ bound: value.bound, limit: value.limit } as LookBound)
    : null;
}

function detailOf(value: unknown): LookDetail | null {
  if (!isObject(value) || !isCode(value.code) || !isObject(value.values)) return null;
  const fits = Object.values(value.values).every(
    (one) => one === null || typeof one === "boolean" || Number.isFinite(one) || isCode(one),
  );
  return fits && partFits(value) && Object.keys(value.values).every((name) => said(name) && isCode(name.toLowerCase()))
    ? ({ code: value.code, values: { ...value.values } } as unknown as LookDetail)
    : null;
}

/** An authority with its own fields alone. A derivation's documents are held in one order, each once, so that two
 *  derivations from the same documents are of one authority. */
// canon:7mz2pk — An absence with no authority behind it is not recordable
export function authorityOf(value: unknown): Outcome<LookAuthority, "authority_unnamed" | "look_malformed"> {
  if (!isObject(value) || typeof value.kind !== "string") return refuse("authority_unnamed");
  const read = authorityRead(value, value.kind);
  return read.ok && !partFits(read.value) ? refuse("look_malformed") : read;
}

function authorityRead(value: Loose, kind: string): Outcome<LookAuthority, "authority_unnamed" | "look_malformed"> {
  const named = (id: unknown, made: LookAuthority): Outcome<LookAuthority, "authority_unnamed"> =>
    said(id) ? accept(made) : refuse("authority_unnamed");
  if (oneOf(ACT_AUTHORITY_KINDS, kind)) return named(value.act, { kind, act: value.act as Id<string> });
  const document = value.document as Id<string>;
  switch (kind) {
    case "link":
    case "extraction":
      return named(document, { kind, document });
    case "capture": {
      if (document !== null) return named(document, { kind, document });
      const project = (value.project ?? null) as Id<string> | null;
      const failed = { kind, document: null, project } as const;
      return project === null ? accept(failed) : named(project, failed);
    }
    case "derivation": {
      if (!Array.isArray(value.from) || value.from.length === 0) return refuse("look_malformed");
      if (!value.from.every(said)) return refuse("authority_unnamed");
      return accept({ kind, from: [...new Set(value.from as Id<string>[])].sort() });
    }
    default:
      return refuse("look_malformed");
  }
}

/** Judges what a look says of itself, whoever made it: a state against its condition, its change and its result. */
export function claimRefused(
  given: Pick<Checked, "state" | "governed" | "condition" | "change" | "result">,
  machine: boolean,
): Exclude<LookRefused, "look_malformed" | "authority_unnamed" | "run_owed" | "run_not_theirs" | "run_words"> | null {
  const { state, condition, change, result } = given;
  const definite = state === "present" || state === "looked_absent";
  // canon:d42v49 — An unreachable source and a governed look are different facts, and a governed look takes no definite state
  if (given.governed && definite) return "governed_definite";
  // canon:4wqggq — A captured page that is only an application shell is "looked, indeterminate", never present
  // canon:k02as2 — A shell's match never reads "unchanged"
  if (condition === "application_shell" && (state !== "looked_indeterminate" || change === "unchanged"))
    return "shell_misread";
  // canon:6wqsfr — "No reader exists" is recorded as a condition of its own, and never as a look that found nothing
  if ((condition === "source_unreachable" || condition === "no_reader") && state !== "looked_indeterminate")
    return "condition_misread";
  if (condition === "text_undetermined" && definite) return "condition_misread";
  if (change !== null && (change === "gone") !== (state === "looked_absent")) return "change_misread";
  // canon:m8ym60 — A look recorded as present names what it found, or is refused
  if (state === "present" && result === null && !machine) return "present_unnamed";
  if (state === "looked_absent" && result !== null) return "absent_named";
  return null;
}

/** Judges a look given to the log, and returns it as it is recorded, or why it is not. */
// canon:cxrek2 — One log, one shape for every level, and one place where a row is appended
export function checkLook(given: unknown, looker: Looker, nowMs: number): Outcome<Checked, LookRefused> {
  if (!isObject(given)) return refuse("look_malformed");
  const at = parseInstant(given.at);
  const level = parseSearchLevel(given.level);
  const search = webSearchOf(given.subject);
  const subject = search ?? subjectOf(given.subject);
  const optional = <T>(value: unknown, read: (value: unknown) => T | null): T | null | undefined =>
    value === null ? null : (read(value) ?? undefined);
  const condition = optional(given.condition, (one) =>
    isCode(one) && one !== "nothing_named" ? (one as LookCondition) : null,
  );
  const bound = optional(given.bound, boundOf);
  const result = optional(given.result, resultOf);
  const change = optional(given.change, (one) => (oneOf(CHANGES, one) ? one : null));
  const detail = optional(given.detail, detailOf);
  // canon:arfq6z — What each level's looks record
  const overtold = search !== null && [result, change, bound, detail].some((part) => part !== null);
  if (
    !at.ok ||
    msOf(at.value) > nowMs ||
    !level.ok ||
    subject === null ||
    !oneOf(LOOK_STATES, given.state) ||
    typeof given.governed !== "boolean" ||
    condition === undefined ||
    bound === undefined ||
    result === undefined ||
    change === undefined ||
    detail === undefined ||
    overtold ||
    (search !== null && level.value !== "internet")
  )
    return refuse("look_malformed");
  const authority = authorityOf(given.authority);
  if (!authority.ok) return authority;
  const machine = looker.class === "assistant";
  const run = authority.value.kind === "run" ? authority.value.act : null;
  // canon:xsbbax — A machine's look for a run is recorded under the run, and its "present" with nothing named is indeterminate
  // canon:arfq6z — What each level's looks record
  if (machine ? run === null || run !== looker.run : search !== null && run === null) return refuse("run_owed");
  // canon:x2ecqv — A member's own search, view or read is not an observation
  if (run !== null && !machine && looker.class !== "scheduler") return refuse("run_not_theirs");
  // canon:arfq6z — What each level's looks record
  // canon:d7c9f2 — The observation log records where a search went, and is never a transcript
  if (run !== null && (subject.kind === "described" || (subject.kind === "reference" && level.value === "internet")))
    return refuse("run_words");
  const claimed = { state: given.state, governed: given.governed, condition, change, result };
  const refused = claimRefused(claimed, machine && search === null);
  if (refused !== null) return refuse(refused);
  // A search that was refused is not one that found nothing, and one that could not tell says why.
  // canon:arfq6z — What each level's looks record
  if (search !== null && (condition !== null) !== (given.state === "looked_indeterminate"))
    return refuse("condition_misread");
  const unnamed = given.state === "present" && result === null;
  return accept({
    ...claimed,
    ...(unnamed ? { state: "looked_indeterminate" as const, condition: "nothing_named" as const } : {}),
    at: at.value,
    ms: msOf(at.value),
    level: level.value,
    authority: authority.value,
    subject,
    bound,
    detail,
  });
}

/** What of a checked look tells it from another handed over under the same message: everything but what stands apart from
 *  its row, which is compared where it is still held. */
export function withoutWords(look: Checked): JsonValue {
  const { subject, result } = partedOf(look);
  return { ...look, subject, result } as unknown as JsonValue;
}
