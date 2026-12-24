// What an action rests on, whom it speaks to, and whether it may claim that an office broke a norm.
import { isCalendarDate } from "@civicsmith/found-civil-time";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import {
  type BreachStands,
  breachStands,
  type DeterminationId,
  SUCCESS_ID,
  type SuccessId,
} from "@civicsmith/slice-determinations";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { holderOf } from "@civicsmith/substrate-organisations";
import type * as C from "../contract.ts";
import type { ActionActId, Addressee, AddresseeAsked, BasisAsked, BasisShown } from "../contract.ts";
import type { Action, Override, To } from "./action.ts";
import { ACTION_MAX, ACTION_TEXT_MAX } from "./limits.ts";
import { accept, type Judged, refuse, refuseOf } from "./outcome.ts";
import type { Eyes, Sight } from "./sight.ts";
import type { ActionState } from "./state.ts";
import { BASIS } from "./tables.ts";
import { plain } from "./values.ts";
import { asDay, dayNow } from "./when.ts";
import { judged, keepText, nameOf, own, type Text } from "./words.ts";
import type { Basis } from "./write.ts";

// ---- whom it speaks to ----

/** An addressee judged, its texts still to be kept. */
export type Spoken = {
  readonly is: To["is"];
  readonly entity: EntityId | null;
  readonly texts: Readonly<Partial<Record<"role" | "name" | "described" | "why", Text>>>;
};

/** The entity named, held to what its place takes: an office, or somebody that is no person. */
// canon:01a54q — An action is addressed to a role, never to a private individual
// canon:dw24zk — The addressee comes from the record's register of offices, never from a typed name
export function partyJudged(
  { state, ctx }: Eyes,
  id: string,
  office: boolean,
): Judged<EntityId, "entity_unknown" | C.AddresseeRefused> {
  const read = entityOf(state.given.entities, ctx, id);
  if (!read.ok) return refuseOf("entity_unknown", [id]);
  const fits = office ? read.value.kind === "office" : read.value.kind !== "person";
  return fits ? accept(read.value.id) : refuseOf("addressee_refused", [id]);
}

// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
export function spokenTo(
  eyes: Eyes,
  asked: AddresseeAsked,
): Judged<Spoken, "entity_unknown" | C.AddresseeRefused | C.TextMalformed> {
  const { state } = eyes;
  const role = (given: string): Text | null => {
    const words = nameOf(state, given, ACTION_TEXT_MAX.name);
    return words === null ? null : own(words);
  };
  switch (asked.is) {
    case "office": {
      const office = partyJudged(eyes, asked.office, true);
      return office.ok ? accept({ is: "office", entity: office.value, texts: {} }) : office;
    }
    case "press": {
      const outlet = partyJudged(eyes, asked.outlet, false);
      if (!outlet.ok) return outlet;
      const [as, name] = [role(asked.role), asked.name === null ? undefined : role(asked.name)];
      if (as === null || name === null) return refuse("text_malformed");
      return accept({
        is: "press",
        entity: outlet.value,
        texts: { role: as, ...(name === undefined ? {} : { name }) },
      });
    }
    case "organization":
    case "civic_team": {
      const of = partyJudged(eyes, asked.of, false);
      if (!of.ok) return of;
      const as = role(asked.role);
      return as === null ? refuse("text_malformed") : accept({ is: asked.is, entity: of.value, texts: { role: as } });
    }
    case "audience": {
      const described = judged(asked.described, ACTION_TEXT_MAX.note);
      return described.ok ? accept({ is: "audience", entity: null, texts: { described: described.value } }) : described;
    }
    case "undetermined": {
      const why = judged(asked.why, ACTION_TEXT_MAX.note);
      return why.ok ? accept({ is: "undetermined", entity: null, texts: { why: why.value } }) : why;
    }
  }
}

export function keepSpoken(tx: Transaction, action: string | null, act: ActionActId, { is, texts }: Spoken): To {
  const named = Object.fromEntries(
    Object.entries(texts).map(([part, text]) => [part, keepText(tx, action, act, `to_${part}`, text)]),
  );
  return { is, ...(is === "press" ? { name: null } : {}), ...named } as To;
}

/** Whom an action speaks to as the call reads it, with whoever holds the office today. */
// canon:mfvt1j — Offices are addressed by their role, showing who holds the office that day, never a person
export function addresseeShown(sight: Sight, { said, entity }: Pick<Action, "said" | "entity">): Addressee {
  const { to } = said;
  if (to.is === "audience") return { is: "audience", described: sight.text(to.described) };
  if (to.is === "undetermined") return { is: "undetermined", why: sight.text(to.why) };
  if (entity === null) throw new TypeError("action: an addressee is held without its entity");
  if (to.is === "press")
    return { is: "press", role: sight.text(to.role), outlet: entity, name: sight.textOrNone(to.name) };
  if (to.is !== "office") return { is: to.is, role: sight.text(to.role), of: entity };
  const { state, ctx } = sight.eyes;
  const held = holderOf(state.given.organisations, ctx, entity, plain<never>(asDay(state, dayNow(state))));
  return { is: "office", office: entity, heldBy: held.ok ? held.value.holder : null };
}

// ---- what it rests on ----

export const basisHeld = (state: ActionState, action: string): readonly Basis[] =>
  state.rows(sql`SELECT * FROM ${BASIS} WHERE action = ${action} ORDER BY n`).map(basisRead);
const basisRead = (row: Row): Basis => ({
  kind: String(row.kind) as Basis["kind"],
  target: String(row.target),
  as: String(row.as_what) as Basis["as"],
});

/** Judges what an action is to rest on: each thing held, seen and named once. */
// canon:gvzb94 — An action uses five kinds of link, from a closed list
export function basisJudged(
  eyes: Eyes,
  asked: readonly BasisAsked[],
): Judged<readonly Basis[], C.BasisRefused | C.TooMany> {
  if (asked.length > ACTION_MAX.rests) return refuseOf("too_many", ["rests"]);
  const rests: Basis[] = [];
  for (const { on, as } of asked) {
    const [kind, target] = Object.entries(on)[0] as [Basis["kind"], string];
    if (kind === "determination" && eyes.determination(target) === null)
      return refuseOf("determination_unknown", [target]);
    if (kind === "question" && !eyes.question(target)) return refuseOf("question_unknown", [target]);
    if (kind === "success" && !(target.startsWith(`${SUCCESS_ID.prefix}-`) && eyes.thing(target)))
      return refuseOf("success_unknown", [target]);
    if (kind === "document" && eyes.document(target) === null) return refuseOf("document_unknown", [target]);
    if (rests.some((one) => one.target === target)) return refuseOf("too_many", [target]);
    rests.push({ kind, target, as });
  }
  return accept(rests);
}

/** Whether a determination finds a breach now, asked with no sight, since a gate never turns on who asks. */
export const breachOf = (state: ActionState, determination: string): BreachStands =>
  breachStands(state.given.determinations, determination as DeterminationId) ?? { is: "undetermined" };

export function basisShown(sight: Sight, rests: readonly Basis[]): readonly BasisShown[] {
  const { eyes } = sight;
  return rests.flatMap(({ kind, target, as }): BasisShown[] => {
    const isSeen =
      kind === "determination"
        ? eyes.determination(target) !== null
        : kind === "question"
          ? eyes.question(target)
          : eyes.thing(target);
    if (sight.seen(target, true, isSeen) === null) return [];
    if (kind === "determination")
      return [{ on: { determination: target as DeterminationId, breach: breachOf(eyes.state, target) }, as }];
    if (kind === "success") return [{ on: { success: target as SuccessId }, as }];
    if (kind === "question") return [{ on: { question: target as QuestionId }, as }];
    return [{ on: { document: target as never }, as }];
  });
}

/** What moved under an action, of the determinations it rests on that the call may see. */
// canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed
export function movedUnder(
  eyes: Eyes,
  action: Pick<Action, "claims" | "id">,
): { readonly code: C.BasisMovedCode; readonly determination: string } | null {
  for (const { kind, target } of basisHeld(eyes.state, action.id)) {
    if (kind !== "determination" || eyes.determination(target) === null) continue;
    const { is } = breachOf(eyes.state, target);
    if (is === "undetermined") return { code: "basis_undetermined", determination: target };
    if (is === "superseded") return { code: "basis_superseded", determination: target };
    if (is === "no_breach" && action.claims) return { code: "breach_not_found", determination: target };
  }
  return null;
}

// ---- claiming a breach ----

/** The ground given for a claim with no determination, judged. */
export type Ground = {
  readonly kind: "legal_deadline" | "irreversible_act";
  readonly day: string | null;
  readonly texts: Readonly<Record<string, Text>>;
};
// canon:5b700g — Without a determination, an act asserting a breach proceeds only on one of two grounds, with the member's reason
export function groundJudged(
  state: ActionState,
  asked: C.OverrideGroundAsked,
): Judged<Ground, C.TextMalformed | C.DayMalformed> {
  const read = (given: C.Wording, most: number) => judged(given, most);
  if (asked.ground === "legal_deadline") {
    const cites = read(asked.cites, ACTION_TEXT_MAX.name);
    if (!cites.ok) return cites;
    if (!isCalendarDate(asked.day) || asked.day < dayNow(state)) return refuse("day_malformed");
    return accept({ kind: asked.ground, day: asked.day, texts: { cites: cites.value } });
  }
  const [what, when] = [read(asked.what, ACTION_TEXT_MAX.long), read(asked.when, ACTION_TEXT_MAX.name)];
  if (!what.ok) return what;
  return when.ok ? accept({ kind: asked.ground, day: null, texts: { what: what.value, when: when.value } }) : when;
}

/** Whether what an action is to rest on, or a ground, carries a claim of a breach. */
// canon:7tkt9r — A sentence asserting a breach as the team's finding needs a live noncompliant determination
// canon:6k13t3 — An override without one of the two grounds is refused, naming the two grounds
// canon:e75rf0 — An action asserting a breach is addressed to an office, and one about a person's statutory duty to the office that enforces it
export function claimRefused(
  state: ActionState,
  to: To["is"],
  rests: readonly Basis[],
  hasGround: boolean,
): Judged<true, C.BreachUngrounded | C.BreachNeedsOffice> {
  if (to !== "office") return refuse("breach_needs_office");
  const isLive = rests.some(({ kind, target }) => kind === "determination" && breachOf(state, target).is === "live");
  return isLive || hasGround ? accept(true) : refuseOf("breach_ungrounded", ["legal_deadline", "irreversible_act"]);
}

export function keepGround(
  tx: Transaction,
  action: string | null,
  act: ActionActId,
  { kind, day, texts }: Ground,
): Override["ground"] {
  const refs = Object.fromEntries(
    Object.entries(texts).map(([part, text]) => [part, keepText(tx, action, act, `override_${part}`, text)]),
  );
  return { ground: kind, ...(day === null ? {} : { day }), ...refs } as Override["ground"];
}

// canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
// canon:mpqwbt — An action sent on the override grounds may join its escalation once a determination is made, the override staying in its history
export function overrideShown(sight: Sight, action: Action, rests: readonly Basis[]): C.OverrideShown | null {
  const { override } = action.said;
  if (override === null) return null;
  const { ground, reason, by, at } = override;
  const { state } = sight.eyes;
  return {
    ground:
      ground.ground === "legal_deadline"
        ? { ground: ground.ground, cites: sight.text(ground.cites), day: ground.day }
        : { ground: ground.ground, what: sight.text(ground.what), when: sight.text(ground.when) },
    reason: sight.text(reason),
    by,
    at,
    carriedSince: rests.some(({ kind, target }) => kind === "determination" && breachOf(state, target).is === "live"),
  };
}

/** What everything prepared from an action says of what it rests on, as the call may see that. */
// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
// canon:hy2tqr — Everything resting on accepted findings names them, with that team's identity and declared stake
export function disclosuresOf(
  eyes: Eyes,
  override: C.OverrideShown | null,
  rests: readonly Basis[],
): readonly C.Disclosure[] {
  const said: C.Disclosure[] = override === null ? [] : [{ discloses: "override", ...override }];
  for (const { kind, target } of rests) {
    const determination = kind === "determination" ? eyes.determination(target) : null;
    for (const finding of determination?.rests ?? []) {
      if (finding.from === "held") said.push({ discloses: "checked_not_published", checkedAt: finding.checkedAt });
      if (finding.from === "accepted") said.push({ discloses: "another_team", rests: plain<never>(finding) });
    }
  }
  return said;
}
