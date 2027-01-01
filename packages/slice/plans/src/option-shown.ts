// An option as it is read: what it states as far as the call may see it, what it rests on, what became of it, the marks
// on it and what it needs prepared.
import type { Instant } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import type { Actor } from "@civicsmith/kernel-store";
import { holderAt } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import { groundOf, liveOf } from "./matters.ts";
import { basisShown, dateShown } from "./option-dates.ts";
import {
  type MatterHeld,
  type OptionHeld,
  type OriginHeld,
  type PlanRows,
  type PreparationHeld,
  type StatesHeld,
  type ToHeld,
  thingTaken,
} from "./rows.ts";
import { type Door, type Eyes, marksStanding, Withheld, wholeEyes } from "./sight.ts";
import { writtenAt, writtenOrNone } from "./words.ts";

// ---- what it serves ----

/** The matters of the plan that an option serves, in the plan's order: those the door sees, and those it doesn't. One
 *  taken off is served no more. */
export function serving({ rows, eyes }: Door, serves: readonly string[]) {
  const seen: MatterHeld[] = [];
  const unseen: MatterHeld[] = [];
  for (const matter of rows.matters)
    if (serves.includes(matter.matter)) (eyes.seesMatter(matter) ? seen : unseen).push(matter);
  return { seen, unseen };
}
/** The support a matter gives, the weakest first. */
const WEAKEST_FIRST: readonly C.MatterSupport[] = ["hypothetical", "undetermined", "short", "established"];
/** How what an option rests on stands: the weakest of its live matters that the door sees. */
// canon:0yfne9 — A premise not yet established is not bias: an option resting on a suspected matter is listed, shown as suspected
// canon:tz8j21 — Bias is factored out of the action options, and a hunch is never shown as an option's support
export async function supportOf(door: Door, serves: readonly string[]): Promise<C.OptionSupport> {
  const live = serving(door, serves).seen.filter((matter) => liveOf(door, matter));
  const given = await Promise.all(live.map((matter) => groundOf(door, matter)));
  return WEAKEST_FIRST.find((support) => given.some((one) => one.support === support)) ?? "none_live";
}

// ---- whom it would address ----

/** The entity an addressee names, `null` for an audience or nobody yet. */
export function entityOfTo(
  to: ToHeld | NonNullable<C.OptionAsked["to"] | C.OptionProposal["states"]["to"]>,
): string | null {
  if (to.is === "office") return to.office;
  if (to.is === "press") return to.outlet;
  return to.is === "organization" || to.is === "civic_team" ? to.of : null;
}
/** Whether a door sees whom an option would address. */
export function seesTo({ rows, eyes }: Door, to: ToHeld): boolean {
  const id = entityOfTo(to);
  return id === null || eyes.sees({ kind: "entity", id }, rows);
}
type EntityId = Extract<C.OptionTo, { readonly is: "office" }>["office"];
type HolderNow = { readonly holder: EntityId | null; readonly removed: readonly RemovedNote[] };
/** Who holds an office on the team's day, or `null` where the record names nobody that the call may see; and what the call
 *  is told went of who held it. */
export const holderNow = (eyes: Eyes, office: string): Promise<HolderNow> =>
  eyes.once(`holder ${office}`, async () => {
    const { state, ctx } = eyes;
    const value = state.today();
    const zone = state.given.zone();
    const untold = { holder: null, removed: [] };
    if (value === null || zone === null) return untold;
    const held = await call(state.given.ops, ctx, holderAt, { office, at: { value, precision: "day", zone } });
    return held.ok ? { holder: held.value.holder, removed: held.value.removed } : untold;
  });
// canon:01a54q — An action is addressed to a role, never to a private individual
async function toShown(door: Door, held: ToHeld, withheld: Withheld): Promise<C.OptionTo | null> {
  const to = toNamed(door, held, withheld);
  if (to?.is !== "office") return to;
  const { holder } = await holderNow(door.eyes, to.office);
  return { ...to, heldBy: holder === null || !door.eyes.tellsOfSource(holder) ? holder : withheld.of(null) };
}
type OptionPut = Extract<C.PutByAct, { readonly option: object }>["option"];
/** Whom an option is to address, but for who holds an office now. */
function toNamed(door: Door, to: ToHeld, withheld: Withheld): OptionPut["to"] {
  const { rows, eyes } = door;
  if (!seesTo(door, to)) {
    withheld.note();
    return null;
  }
  switch (to.is) {
    case "office":
      return { is: to.is, office: to.office as EntityId };
    case "press": {
      const { is, role, outlet, name } = to;
      const words = { role: writtenAt(rows, eyes, role), name: writtenOrNone(rows, eyes, name) };
      return { is, outlet: outlet as EntityId, ...words };
    }
    case "audience":
      return { is: to.is, described: writtenAt(rows, eyes, to.described) };
    case "undetermined":
      return { is: to.is, why: writtenAt(rows, eyes, to.why) };
    default:
      return { is: to.is, role: writtenAt(rows, eyes, to.role), of: to.of as EntityId };
  }
}

// ---- where it came from, and what became of it ----

// canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
function originShown(rows: PlanRows, origin: OriginHeld, act: C.PlanActId): C.OptionOrigin {
  if (origin.from === "member") return { from: "member", adopted: null };
  const { proposal, uptake, run, instructions } = origin;
  if (!origin.machine) return { from: "member", adopted: { proposal, uptake } };
  const { by, at } = rows.act(act);
  return { from: "assistant", proposal, run, instructions, uptake, adoptedBy: by as Actor, adoptedAt: at };
}
function decidedShown(rows: PlanRows, eyes: Eyes, act: C.PlanActId | null): C.OptionShown["decided"] {
  if (act === null) return null;
  const { by, at, why } = rows.act(act);
  return { by: by as Actor, at, why: writtenOrNone(rows, eyes, why) };
}

type OptionMark = Extract<C.PlanMark, { readonly option: C.OptionId }>;
const ON_OPTIONS: ReadonlySet<C.PlanMark["marks"]> = new Set<OptionMark["marks"]>(["date_changed", "premise_changed"]);
/** The marks on an option that stand for a door, as they are held. */
export const marksOn = ({ rows, eyes }: Door, option: string) =>
  marksStanding(rows, eyes).filter(({ marks, which }) => ON_OPTIONS.has(marks) && which === option);
/** Those marks as they are read. One that stands and that the call is not given is told as something withheld. */
function marksShown(door: Door, option: C.OptionId, withheld: Withheld): readonly OptionMark[] {
  const { rows, eyes } = door;
  const given = marksOn(door, option);
  if (marksOn({ ...door, eyes: wholeEyes(eyes) }, option).length > given.length) withheld.note();
  return given.map(({ reply, marks, act }) => ({
    because: reply as OptionMark["because"],
    at: rows.act(act).at,
    marks: marks as OptionMark["marks"],
    option,
  }));
}

/** The slot in which the act that lists an item of preparation says what it is. */
export const NEEDED = "says";
export function preparationShown(rows: PlanRows, eyes: Eyes, { item, option, stands }: PreparationHeld): C.Preparation {
  const { by, at } = rows.act(item);
  const taken = rows.takenLast(thingTaken({ preparation: item }));
  return {
    ...{ item, stands, at },
    option: option as C.OptionId,
    says: writtenAt(rows, eyes, { act: item, slot: NEEDED }),
    with: taken === null ? null : { member: rows.act(taken.act).by as Actor, by: taken.by },
    by: by as Actor,
  };
}

type Stated = Pick<C.OptionShown, "summary" | "detail" | "category" | "tier" | "lobbies" | "takesUp">;
/** What an option states, beside the matters it serves, whom it addresses and its dates, as a door reads it. */
function statedShown({ rows, eyes }: Door, states: StatesHeld, withheld: Withheld): Stated {
  const restores = states.lobbies?.restores ?? null;
  const norm = restores === null || eyes.sees({ kind: "norm", id: restores }, rows) ? restores : withheld.of(null);
  return {
    summary: writtenAt(rows, eyes, states.summary),
    detail: writtenOrNone(rows, eyes, states.detail),
    category: states.category,
    // canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
    tier: states.tier ?? (states.category === "legal" ? "undetermined" : null),
    lobbies: states.lobbies === null ? null : { restores: norm as NonNullable<Stated["lobbies"]>["restores"] },
    takesUp: states.takesUp,
  };
}
/** What an act stated of an option, at whatever time (`stated`), as a door may see it now. A matter taken off since is told by its
 *  id to who sees what it was about. */
export function optionPut(door: Door, states: StatesHeld, stated: Instant, withheld: Withheld): OptionPut {
  const { rows, eyes } = door;
  const seen = withheld.among(states.serves, (id) => eyes.sees({ kind: "matter", id }, rows));
  return {
    ...statedShown(door, states, withheld),
    serves: seen as OptionPut["serves"],
    to: states.to === null ? null : toNamed(door, states.to, withheld),
    dates: states.dates.map((date) => ({
      date: date.date,
      says: writtenAt(rows, eyes, date.says),
      basis: basisShown(door, date, stated, withheld).basis,
    })),
  };
}

/** An option as a door reads it. Who wrote it, and when, is told of what it states now; `withheld` is the whole plan's. */
// canon:d5dve9 — Option
export async function optionShown(
  door: Door,
  held: OptionHeld,
  plan: Withheld = new Withheld(),
): Promise<C.OptionShown> {
  const { rows, eyes } = door;
  const withheld = new Withheld(plan);
  const { option, states, written } = held;
  const { seen, unseen } = serving(door, states.serves);
  if (unseen.length > 0) withheld.note();
  const [to, support] = await Promise.all([
    states.to === null ? null : toShown(door, states.to, withheld),
    supportOf(door, states.serves),
  ]);
  const action = rows.actionOf(held);
  const { by, at } = rows.act(written);
  return {
    option,
    ...statedShown(door, states, withheld),
    serves: seen.map(({ matter }) => matter),
    to,
    dates: states.dates.map((date) => dateShown(door, held, date, withheld)),
    support,
    disposition: rows.dispositionOf(held),
    decided: decidedShown(rows, eyes, held.decided),
    origin: originShown(rows, held.origin, held.act),
    action: action === null ? null : (withheld.of(eyes.action(action))?.action ?? null),
    marks: marksShown(door, option, withheld),
    preparation: rows.preparation
      .filter((item) => item.option === option)
      .map((item) => preparationShown(rows, eyes, item)),
    by: by as Actor,
    at,
    // Last, since every part above may note it.
    withheld: withheld.is,
  };
}
