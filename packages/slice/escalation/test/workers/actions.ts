// What the cases do with actions: one that claims a breach, its letters, replies, silences and dates; and how an
// escalation is moved along by them.
import type { Id } from "@civicsmith/kernel-grammar";
import { type Transaction, transact } from "@civicsmith/kernel-store";
import type { ActionId, EntryId } from "@civicsmith/slice-action";
import type { ClockHeld } from "@civicsmith/slice-action-dates";
import {
  type ActionOpening,
  type ActionSays,
  type ActionWrite,
  actionOf,
  type EntryKept,
  openAction,
  writeAction,
} from "@civicsmith/slice-action-keeping";
import { id, TIPS, value, type Who, type World } from "@civicsmith/world";
import {
  type AttachAsked,
  answerStage,
  attachAction,
  type EscalationShown,
  type Evaluation,
  evaluateResponse,
  type Stage,
} from "../../contract.ts";
import { type Breach, wrote } from "./breaches.ts";
import { ABOVE, actionsOf, datesOf } from "./world.ts";

export const day = (text: string) => ({ value: text, precision: "day", zone: "America/Halifax" }) as const;
const SILENT = {
  ...{ asks: null, copied: [], partners: [], contact: null, press: null, confidential: false, stake: null },
  ...{ laws: [], claimsBreach: true, override: null, tier: "undetermined", seeks: [], replyOwed: true },
} as const;

type Answer = { readonly ok: true; readonly value: unknown } | { readonly ok: false; readonly code: string };
/** Runs an act as the package that writes actions does, in a transaction of its own. */
async function acting<R extends Answer>(w: World, who: Who, work: (tx: Transaction, ctx: never) => R): Promise<R> {
  const ctx = await w.as(who);
  const by = { producedBy: { component: ABOVE.name, version: "0.1.0" }, actor: ctx.caller };
  return transact(w.holds(ABOVE).store, by as never, ((tx: Transaction) => work(tx, ctx as never)) as never) as R;
}
type Opening = Partial<ActionSays> & { readonly project?: Id<string> | null; readonly kind?: string };
/** A member starts an action to the office that acted, claiming its breach, but for what a case says otherwise. */
export async function started(
  w: World,
  { office, determination }: Pick<Breach, "office" | "determination">,
  { project = TIPS, kind = "other", ...says }: Opening = {},
  who: Who = "ann",
): Promise<ActionId> {
  const made = await acting(w, who, (tx, ctx) => ({
    ok: true as const,
    value: openAction(actionsOf(w).writing, tx, ctx, {
      ...({ project, kind, follows: null, step: null, from: null } as Omit<ActionOpening, "says">),
      says: {
        ...{ name: wrote("The lease of the pier"), to: { is: "office", office: id(office) as never } },
        ...SILENT,
        rests: [{ on: { determination }, as: "rests_on" }],
        ...says,
      } as ActionSays,
    }),
  }));
  return value(made).action;
}
export const written = async (w: World, action: ActionId, write: ActionWrite, who: Who = "ann") =>
  value(await acting(w, who, (tx, ctx) => writeAction(actionsOf(w).writing, tx, ctx, action, write)));
const ENTRY: EntryKept = {
  ...{ is: "sent", at: day("2026-12-01"), by: null, held: null, note: null, stage: null, answers: null },
  ...{ spokenBy: null, receipt: null, saidBy: null, came: null, decided: null, fee: null, pressure: null },
};
/** Records a letter, a reply or a silence of a day. */
export async function recorded(
  w: World,
  action: ActionId,
  is: EntryKept["is"],
  on: EntryKept["at"] | string,
  given: Partial<EntryKept> = {},
): Promise<EntryId> {
  const own = is === "received" ? ({ saidBy: "addressee", came: "to_us" } as const) : {};
  const at = typeof on === "string" ? day(on) : on;
  const { entry } = await written(w, action, { write: "entry", entry: { ...ENTRY, is, at, ...own, ...given } });
  if (entry === null) throw new TypeError("no entry was made");
  return entry;
}
export const takenBack = (w: World, action: ActionId, entry: EntryId) =>
  written(w, action, { write: "take_back", entry, why: wrote("It was another letter.") });
/** A member says something else of an action. */
export async function said(
  w: World,
  action: ActionId,
  set: Extract<ActionWrite, { write: "says" }>["set"],
  says: Partial<ActionSays>,
) {
  const { seen } = value(actionOf(actionsOf(w).held, await w.as("ann"), action));
  return written(w, action, { write: "says", set, says, seen, why: null });
}
/** States a date of an action, as it stands. */
export function dated(
  w: World,
  action: ActionId,
  stands: ClockHeld["stands"],
  given: { readonly on?: string; readonly owedBy?: ClockHeld["owedBy"]; readonly entry?: EntryId } = {},
): ClockHeld["clock"] {
  const dates = datesOf(w);
  const clock = `CLOCK-2026-${String(dates.held.length).padStart(16, "a")}` as ClockHeld["clock"];
  const { on = "2026-12-10", owedBy = "them", entry = null } = given;
  const due = { due: day(on), basisKind: "commitment", lawSet: false, statedBy: "body" };
  const held = {
    ...{
      clock,
      action,
      entry,
      says: { act: "a", words: "An answer", drafted: null },
      basis: null,
      due,
      owedBy,
      stands,
    },
    ...{ lawSets: false, law: null, metOn: null, why: null, step: null, proposed: null, statedBy: "ann" },
    ...{ at: "2026-12-01T12:00:00.000Z", reminder: null, withheld: false },
  } as unknown as ClockHeld;
  dates.held = [...dates.held, held];
  return clock;
}
export function restated(w: World, clock: ClockHeld["clock"], stands: ClockHeld["stands"]) {
  const dates = datesOf(w);
  dates.held = dates.held.map((one) => (one.clock === clock ? { ...one, stands } : one));
}

// ---- moving an escalation ----

/** The platform ends a storage operation that never yields, as acts one after the other in a case are. */
export const breathe = () => new Promise((go) => setTimeout(go, 0));

export const attaching = (one: EscalationShown, action: string, given: Partial<AttachAsked> = {}): AttachAsked => ({
  ...{ escalation: one.escalation, action, purpose: null, norms: [] },
  reason: wrote("It presses the same breach."),
  ...given,
});
export async function attached(
  w: World,
  one: EscalationShown,
  action: string,
  given: Partial<AttachAsked> = {},
  who: Who = "ann",
) {
  await breathe();
  return (await w.done(who, attachAction, attaching(one, action, given))).escalation;
}
export const answering = (one: EscalationShown, to: string, answer: "advance" | "decline" = "advance") => ({
  ...{ escalation: one.escalation, seen: one.seen, answer, to },
  reason: wrote(`We ${answer} it.`),
});
export async function answered(
  w: World,
  one: EscalationShown,
  to: Stage,
  answer: "advance" | "decline" = "advance",
  who: Who = "ann",
) {
  await breathe();
  return (await w.done(who, answerStage, answering(one, to, answer))).escalation;
}
export const judging = (one: EscalationShown, found: Evaluation, responses: readonly string[] = one.unjudged) => ({
  ...{ escalation: one.escalation, seen: one.seen, found, responses },
  reason: wrote(`It is ${found}.`),
});
export async function judged(
  w: World,
  one: EscalationShown,
  found: Evaluation,
  responses: readonly string[] = one.unjudged,
  who: Who = "ann",
) {
  await breathe();
  return (await w.done(who, evaluateResponse, judging(one, found, responses))).escalation;
}
