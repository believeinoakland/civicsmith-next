// What the packages beneath are told of what the team sent and what came back, by the readers the composition root hands
// them. Each finds its actions by an index, and reads each under the call's own sight where it is given one.
import { type DateTime, localDay, type When } from "@civicsmith/found-civil-time";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql } from "@civicsmith/kernel-store";
import type { AsJson, EntityId } from "@civicsmith/substrate-entities";
import { obligationOf } from "@civicsmith/substrate-obligations";
import type * as C from "../contract.ts";
import { addressedTo, type Naming } from "./derive.ts";
import { Eyes } from "./eyes.ts";
import { asHappened } from "./fold.ts";
import { type HeldAction, type HeldEntry, heldAction, lettersOf, restsHeld, spanOf } from "./held.ts";
import { actionsNaming, mayGoOut } from "./judged.ts";
import { kindNow, listOf } from "./kinds.ts";
import { readAs } from "./letters.ts";
import { State, sightInto } from "./state.ts";
import { ENTRY, NAMED, STANDING } from "./tables.ts";
import { accept } from "./values.ts";

/** The actions that name one of these things in one of these ways, each with its project. */
const naming = (state: State, things: readonly string[], how: readonly Naming[]): readonly Row[] =>
  state.rows(
    sql`SELECT DISTINCT s.action, s.project, s.n FROM ${NAMED} m JOIN ${STANDING} s ON s.action = m.action WHERE m.thing IN (SELECT value FROM json_each(${JSON.stringify(things)})) AND m.how IN (SELECT value FROM json_each(${JSON.stringify(how)})) ORDER BY s.n`,
  );
/** An action with the eyes of a call on it, for each of those that the call may see: of any other nothing is read. */
const seenBy = (state: State, ctx: CallContext, actions: readonly Row[]): readonly Eyes[] =>
  actions.flatMap(({ action, project }) => {
    const sight = sightInto(state, ctx, project as Id<string> | null);
    const held = sight === null ? null : heldAction(state, String(action));
    return (held === null ? null : Eyes.on(state, ctx, held)) ?? [];
  });
/** The entries that count, in the order they happened. */
const standing = (held: HeldAction): readonly HeldEntry[] =>
  [...lettersOf(held)].sort(asHappened).flatMap(({ entry }) => held.entries.find((one) => one.entry === entry) ?? []);
/** What an action asked: the first thing sent that stands, and each that says it is a request. A reminder asks nothing new. */
// canon:yref5t — A body's duty to respond is triggered by the team's own request
const asksOf = (held: HeldAction): readonly HeldEntry[] =>
  standing(held)
    .filter(({ says }) => says.is === "sent")
    .filter(({ says }, at) => at === 0 || says.stage === "request");
/** What of an action asked for an answer to be looked at again. */
const appealsOf = (held: HeldAction): readonly HeldEntry[] =>
  standing(held).filter(({ says }) => says.is === "sent" && says.stage === "reconsideration");
/** The moment something may first have happened, as far as its date tells; else when it was recorded. */
function happenedAt(one: HeldEntry): Instant {
  const from = one.letter.earliest ?? one.letter.latest;
  return from === null ? one.at : instantAt(from, "millisecond");
}
/** A date that may be written as an instant, as a date-time. */
const dated = (at: AsJson<When>): AsJson<DateTime> =>
  typeof at === "string" ? { value: at.replace("Z", ""), precision: "second", zone: "UTC" } : at;
/** Whether a date may fall within these days, both among them; an open or unknown end leaves it in. */
function fallsWithin(at: AsJson<When>, from: string | null, to: string | null): boolean {
  const { earliest, latest } = spanOf(at as When);
  const { zone } = dated(at);
  const day = (moment: number | null) =>
    moment === null ? null : localDay(`${new Date(moment).toISOString().slice(0, 19)}Z`, zone);
  // The last moment is the first one after the date.
  const [first, last] = [day(earliest), day(latest === null ? null : latest - 1000)];
  return (
    (to === null || typeof first !== "string" || first <= to) &&
    (from === null || typeof last !== "string" || last >= from)
  );
}

export const noneExistsReader: typeof C.noneExistsReader = (handle) => (ctx, asked) => {
  const state = State.of(handle);
  const found = seenBy(state, ctx, naming(state, [asked.of], ["seeks"])).flatMap((eyes) => {
    const { held } = eyes;
    const seeks = held.part("seeks")?.value ?? [];
    const isAsked = seeks.some(
      (one) => one.progression === asked.progression && one.of === asked.of && one.stage === asked.stage,
    );
    if (!isAsked || eyes.tells(asked.of) || kindNow(state, held.kind)?.own !== "records_request") return [];
    const answer = standing(held).find((one) => one.letter.own && one.says.decided?.noneExists === true);
    return answer === undefined ? [] : [{ request: held.action as Id<string>, at: happenedAt(answer) }];
  });
  return found.sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0));
};

/** A request is an action that seeks evidence, made when the first thing sent under it that stands was sent. */
// canon:z0917b — Pursuit record
export const requestsPursued: typeof C.requestsPursued =
  (handle) =>
  async (ctx, { projects, before, limit }) => {
    const state = State.of(handle);
    const actions = state.rows(
      sql`SELECT action, project FROM ${STANDING} WHERE project IN (SELECT value FROM json_each(${JSON.stringify(projects)})) AND sent = 1`,
    );
    const made = seenBy(state, ctx, actions).flatMap(({ held }) => {
      if (kindNow(state, held.kind)?.evidenceSeeking !== true) return [];
      const first = standing(held).find((one) => one.says.is === "sent");
      if (first === undefined) return [];
      const [at, by, of] = [happenedAt(first), first.by, held.action as Id<string>];
      return before !== null && at >= before
        ? []
        : [{ what: "request_made", at, by, project: held.project, of, source: "action" } as const];
    });
    made.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
    const last = made[Math.max(1, limit) - 1];
    return last === undefined ? made : made.filter((one) => one.at >= last.at);
  };

/** Whether a document is of something the team sent that stands. */
const isSent = (state: State, document: string): boolean =>
  state.rows(sql`SELECT 1 FROM ${NAMED} WHERE thing = ${document} AND how = 'sent' LIMIT 1`).length > 0;

// canon:zs5006 — The body's response is evidence, and the team's own act never is
export const ownActsReader: typeof C.ownActsReader = (handle) => {
  const state = State.of(handle);
  return (of) =>
    of.map((id) => {
      if (heldAction(state, id) !== null) return true;
      const [entry] = state.rows(sql`SELECT action FROM ${ENTRY} WHERE entry = ${id}`);
      if (entry === undefined) return isSent(state, id);
      const held = heldAction(state, String(entry.action));
      return held !== null && lettersOf(held).some((one) => one.entry === id && one.is === "sent");
    });
};
// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export const ownSendingCheck: typeof C.ownSendingCheck = (handle) => {
  const state = State.of(handle);
  return (_ctx, document) => (isSent(state, document) ? "team_sending" : null);
};

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
export const actionTimeline: typeof C.actionTimeline = (handle) => {
  const state = State.of(handle);
  return (ctx, { over, from, to }) => {
    // An office is asked for by any id that is read as it.
    const asked = new Set<string>(readAs(state, over as readonly string[] as readonly EntityId[]));
    const eyesOn = seenBy(state, ctx, naming(state, [...asked], ["to", "rests_on", "seeks"]));
    return accept(
      eyesOn.flatMap((eyes) => {
        const { held } = eyes;
        if (!mayGoOut(state, held.action)) return [];
        const concerns = concernedBy(eyes);
        if (!concerns.some((one) => asked.has(one))) return [];
        return standing(held)
          .filter((one) => fallsWithin(one.says.at, from, to))
          .map((one) => ({
            ...{ id: one.entry as Id<string>, lane: "what_we_did" as const, kind: one.says.is },
            ...{ when: dated(one.says.at), cites: [], concerns, source: "team_acts" },
          }));
      }),
    );
  };
};
/** What an action concerns, as far as the call may see it: its addressee, what it rests on and what it seeks. */
function concernedBy(eyes: Eyes): readonly Id<string>[] {
  const { held } = eyes;
  const addressee = addressedTo(held);
  const rests = restsHeld(held).flatMap(({ on, as }) => {
    if (as !== "rests_on") return [];
    if ("determination" in on) return eyes.determination(on.determination)?.determination ?? [];
    if ("success" in on) return eyes.success(on.success) ?? [];
    return eyes.thing("question" in on ? on.question : on.document) ?? [];
  });
  const seeks = (held.part("seeks")?.value ?? []).flatMap((one) => eyes.entity(one.of) ?? []);
  return [...new Set([...(addressee === null ? [] : [addressee as Id<string>]), ...rests, ...seeks])];
}

/** What starts a duty that is due by a rule of the profile's, or by none: whether an action's kind is one of those the
 *  rule is stated for, any records request where none is stated; and which of its letters, the appeals where the rule is
 *  on the decision of one, which a law cites as it cites that stage. */
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
function startedBy(state: State, rule: string | null) {
  const { view } = state.given.profiles();
  const rules = rule === null ? [] : listOf(view.deadlines).filter((one) => one.rule === rule);
  const kinds = new Set(rules.map((one) => one.applies_to));
  const isOnAppeal = listOf(view.records_laws)
    .flatMap((law) => listOf(law.stages))
    .some(({ stage, citation }) => stage === "appeal_decision" && rules.some((one) => one.citation === citation));
  return {
    isOf: ({ kind }: HeldAction): boolean =>
      kinds.size === 0 ? kindNow(state, kind)?.own === "records_request" : kinds.has(kind),
    letters: isOnAppeal ? appealsOf : asksOf,
  };
}
// canon:yref5t — A body's duty to respond is triggered by the team's own request
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const requestsSent: typeof C.requestsSent = (handle) => {
  const state = State.of(handle);
  return (ctx, { obligation, from, to, ref }) => {
    const today = state.instant().slice(0, 10);
    const duty = obligationOf(state.given.obligations, ctx, obligation, today);
    if (!duty.ok) return accept([]);
    const { obligor, due } = duty.value.fields;
    const { isOf, letters } = startedBy(state, due.basis === "rule" && "rule" in due ? due.rule : null);
    const actions = seenBy(state, ctx, naming(state, readAs(state, [obligor]), ["to"])).filter(({ held }) =>
      isOf(held),
    );
    return accept(
      actions.flatMap(({ held }) =>
        letters(held).flatMap((one) => {
          if (ref !== null && ref !== one.entry) return [];
          const at = one.receipt?.value.at ?? null;
          // With no receipt recorded its day is not known, and it is told so whatever days are asked for.
          if (ref === null && at !== null && !fallsWithin(at, from, to)) return [];
          // The day is the receipt's, as the document that holds it says.
          const by = one.receipt?.value.held ?? null;
          const readFrom = by !== null && "document" in by && by.document !== null ? { documents: [by.document] } : {};
          return [{ ref: one.entry as Id<string>, when: at === null ? null : dated(at), label: null, ...readFrom }];
        }),
      ),
    );
  };
};

/** An action is restricted to its project, and one of none to nobody. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const actionsResting: typeof C.actionsResting = (handle) => {
  const state = State.of(handle);
  return (documents, within) => [
    ...new Set(
      documents.flatMap((document) =>
        actionsNaming(state, document).flatMap(({ action, project }) =>
          project === null || !within.includes(project) ? [action] : [],
        ),
      ),
    ),
  ];
};
