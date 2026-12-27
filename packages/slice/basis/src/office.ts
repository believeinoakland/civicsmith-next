// The form of the answer whether a conclusion is a finding against an office: no, or yes with its parts.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type {
  OfficeAnswer,
  OfficeAnswerMalformed,
  OfficeAnswerMissing,
  OfficeAnswerPart,
  OfficeSaid,
} from "../contract.ts";
import { accept, asId, asRow, field, hasLineBreak, type Row } from "./values.ts";

export const OFFICE_TEXT_MAX = 2000;

type Wrong = { readonly part: OfficeAnswerPart | null; readonly size: number | null };
type Read<T> = Outcome<T, OfficeAnswerMalformed, Wrong>;
const wrong = (part: OfficeAnswerPart | null, size: number | null = null) =>
  ({ ok: false, code: "office_answer_malformed", part, size }) as const;
const holdsOnly = (row: Row, names: readonly string[]): boolean =>
  Object.keys(row).every((name) => names.includes(name));

/** The legs a part names, in the order given, each once. */
function legsIn(value: unknown, part: OfficeAnswerPart): Read<readonly string[]> {
  const isKey = (one: unknown): boolean => typeof one === "string" && one !== "";
  if (!Array.isArray(value) || !value.every(isKey) || new Set(value).size < value.length) return wrong(part);
  return accept(value as readonly string[]);
}
function textIn(value: unknown, part: OfficeAnswerPart): Read<string> {
  const line = typeof value === "string" ? value.trim() : "";
  const size = [...line].length;
  if (size > OFFICE_TEXT_MAX) return wrong(part, size);
  return !/[^\s\p{Cc}\p{Cf}]/u.test(line) || hasLineBreak(line) ? wrong(part) : accept(line);
}
function saidIn(value: unknown, part: "cause" | "effect"): Read<OfficeSaid | null> {
  if (value === null) return accept(null);
  const row = asRow(value);
  if (row === null || !holdsOnly(row, ["says", "legs"])) return wrong(part);
  const says = textIn(field(row, "says"), part);
  if (!says.ok) return says;
  const legs = legsIn(field(row, "legs"), part);
  return legs.ok ? accept({ says: says.value, legs: legs.value }) : legs;
}

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export function readOfficeAnswer(
  value: unknown,
): Outcome<OfficeAnswer, OfficeAnswerMissing | OfficeAnswerMalformed, Wrong> {
  const row = asRow(value);
  const against = row === null ? null : field(row, "against");
  if (row === null || typeof against !== "boolean")
    return { ok: false, code: "office_answer_missing", part: null, size: null };
  if (!against) return holdsOnly(row, ["against"]) ? accept({ against }) : wrong(null);
  if (!holdsOnly(row, ["against", "office", "duty", "applied", "did", "cause", "effect", "action"])) return wrong(null);
  const office = asId(field(row, "office"), "ENT");
  if (office === null) return wrong("office");
  const duty = legsIn(field(row, "duty"), "duty");
  if (!duty.ok) return duty;
  const applied = field(row, "applied");
  if (typeof applied !== "boolean") return wrong("duty");
  const did = legsIn(field(row, "did"), "did");
  if (!did.ok) return did;
  if (did.value.length === 0) return wrong("did");
  const cause = saidIn(field(row, "cause"), "cause");
  if (!cause.ok) return cause;
  const effect = saidIn(field(row, "effect"), "effect");
  if (!effect.ok) return effect;
  const action = textIn(field(row, "action"), "action");
  if (!action.ok) return action;
  return accept({
    ...{ against, office, duty: duty.value, applied, did: did.value },
    ...{ cause: cause.value, effect: effect.value, action: action.value },
  });
}
