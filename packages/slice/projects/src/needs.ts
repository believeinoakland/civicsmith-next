// A need of a condition as it is asked and as it is kept: its shape, its one spelling, and its key. Pure, but for what
// it is told of the flow it names.

import { compareDecimals, decimalText, parseDecimal } from "@civicsmith/found-calc";
import type { AsData } from "@civicsmith/intake-file-safety";
import {
  canonicalJson,
  type GradeLetter,
  type Id,
  type JsonValue,
  type Outcome,
  sha256,
} from "@civicsmith/kernel-grammar";
import type { ProgressionKey } from "@civicsmith/substrate-calendar";
import { ENTITY_KINDS, type EntityId, RELATION_KINDS } from "@civicsmith/substrate-entities";
import { type Phase, STAGE_FAMILIES } from "@civicsmith/substrate-money";
import type * as C from "../contract.ts";
import type { NeedHeld } from "./acts.ts";
import { accept, dayAtFault, facts, refuse, twiceIn } from "./values.ts";

const LETTERS: readonly GradeLetter[] = ["A", "B", "C", "D"];
const PHASES: Readonly<Record<Phase, true>> = { proposed: true, adopted: true, adjusted: true, actual: true };

type Amount = C.AmountWanted;
/** An amount in its one spelling, or the name of what is wrong with it. */
function amountOf(asked: AsData<Amount>): Outcome<Amount, "at_fault", { readonly field: string }> {
  const wrong = (field: string) => refuse("at_fault", { field });
  const [min, max] = [asked.min, asked.max].map((bound) => (bound === null ? null : parseDecimal(bound)));
  if (asked.min === null && asked.max === null) return wrong("amount");
  if (asked.min !== null && !min) return wrong("min");
  if (asked.max !== null && !max) return wrong("max");
  if (min && max && compareDecimals(min, max) > 0) return wrong("max");
  if (!/^[A-Z]{3}$/.test(asked.currency)) return wrong("currency");
  if (asked.kind !== null && !Object.hasOwn(STAGE_FAMILIES, asked.kind)) return wrong("kind");
  if (asked.phase !== null && !Object.hasOwn(PHASES, asked.phase)) return wrong("phase");
  const day = dayAtFault(asked.from, asked.to);
  if (day !== null) return wrong(day);
  return accept({ ...asked, min: min ? spelled(decimalText(min)) : null, max: max ? spelled(decimalText(max)) : null });
}
/** A number's one spelling: no zero that changes nothing, before it or after it. */
function spelled(text: string): string {
  const [, sign = "", whole = "", part = ""] = /^([+-]?)0*(\d*)\.?(\d*?)0*$/.exec(text) ?? [];
  const digits = `${whole === "" ? "0" : whole}${part === "" ? "" : `.${part}`}`;
  return sign === "-" && digits !== "0" ? `-${digits}` : digits;
}

/** Takes a need as it was asked and its place in the list, and returns it in its one spelling, but for the order of its
 *  stages, or refuses it, the facts naming its place and what of it is wrong. */
export function needOf(asked: AsData<C.Need>, position: number) {
  const wrong = (field: string) => refuse("need_malformed", facts({ position, field: { code: field } }));
  const letter = (one: string | null) => one === null || LETTERS.includes(one as GradeLetter);
  if (asked.needs === "evidence") {
    if (asked.capture === null && asked.connection === null) return wrong("letter");
    if (!letter(asked.capture) || (asked.capture as string | null) === "D") return wrong("capture");
    return letter(asked.connection) ? accept(asked as C.Need) : wrong("connection");
  }
  if (!Number.isInteger(asked.share) || asked.share < 1 || asked.share > 100) return wrong("share");
  if (!letter(asked.letter)) return wrong("letter");
  if (asked.stages.length === 0 || twiceIn(asked.stages).length > 0) return wrong("stages");
  if (asked.through !== null && !(RELATION_KINDS as readonly string[]).includes(asked.through)) return wrong("through");
  if (asked.ofKind !== null && !(ENTITY_KINDS as readonly string[]).includes(asked.ofKind)) return wrong("of_kind");
  if (asked.amount === null) return accept(asked as C.Need);
  const amount = amountOf(asked.amount);
  return amount.ok
    ? accept({ ...(asked as Extract<C.Need, { needs: "flow" }>), amount: amount.value })
    : wrong(amount.field);
}

/** The need with its key: the same while it says the same. The key is made of the stages in an order of their own, so
 *  that neither the order given nor a flow defined anew in another makes another need of it. */
export function keyed(need: C.Need): NeedHeld {
  const says = need.needs === "flow" ? { ...need, stages: need.stages.toSorted() } : need;
  const key = `need-${sha256(canonicalJson(says as unknown as JsonValue)).slice(0, 24)}` as C.NeedKey;
  // The fields are picked, so that nothing else that was given is kept.
  return need.needs === "evidence"
    ? { key, needs: need.needs, question: need.question, capture: need.capture, connection: need.connection }
    : { key, ...need };
}
/** A flow's need whose progression and stages were found, in the definition's order. */
export const inOrder = (
  need: Extract<C.Need, { needs: "flow" }>,
  progression: ProgressionKey,
  of: EntityId,
  stages: readonly string[],
): C.Need => ({ ...need, progression, of, stages: stages.filter((stage) => need.stages.includes(stage)) });

/** The questions that needs name, each once: of what a condition names, what the record holds. */
export const questionsIn = (needs: readonly NeedHeld[]): readonly Id<string>[] => [
  ...new Set(needs.flatMap((need) => (need.needs === "evidence" ? [need.question] : []))),
];
