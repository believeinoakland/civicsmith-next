// What the record holds that bears on each respect in which two sides may differ. It is the record's own, shown with
// what states it, and answers nothing for the member.

import { isEstablished } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { entityOf, referencesIn } from "@civicsmith/substrate-entities";
import { reconcile } from "@civicsmith/substrate-money-sums";
import { normOf } from "@civicsmith/substrate-norms";
import type { Respect, RespectFact, Side, Unstated } from "../contract.ts";
import { areApart, dateText, isUnstated, type Stated } from "./shown.ts";
import { isPlural, questionIn, thingOf } from "./sides.ts";
import type { Eyes } from "./sight.ts";

type Given = RespectFact["a"];
const NOT_STATED: Unstated = { undetermined: "not_stated" };

/** The entities a document names by a resolution that is established and that nobody disputes. */
// canon:54a6y5 — A pair that needs an unstated date or document kind is not formed on a guess
export function concernsOf({ state, ctx }: Eyes, document: string): readonly Id<string>[] {
  const found = referencesIn(state.given.entities, ctx, document as Id<string>).flatMap((one) =>
    "entity" in one && one.stale === undefined && one.disputed === null && isEstablished(one.grade)
      ? [one.entity as string as Id<string>]
      : [],
  );
  return [...new Set(found)].sort();
}

/** The entities a side concerns, as the record holds them. */
export function entitiesOf(eyes: Eyes, side: Side): readonly Id<string>[] {
  const question = questionIn(side);
  if (question !== null)
    return (eyes.question(question)?.about ?? []).flatMap((one) =>
      "entity" in one ? [one.entity as string as Id<string>] : [],
    );
  if ("passage" in side) return concernsOf(eyes, side.passage.document);
  if ("amount" in side) {
    const { payer = null, payee = null } = eyes.fact(side.amount) ?? {};
    return [payer, payee].flatMap((one) =>
      one?.stated === true && one.entity !== null ? [one.entity as string as Id<string>] : [],
    );
  }
  if (!("rule" in side)) return [];
  const read = normOf(eyes.state.given.norms, eyes.ctx, side.rule.norm);
  const issuer = read.ok ? read.value.issuer : null;
  return issuer !== null && "entity" in issuer ? [issuer.entity as string as Id<string>] : [];
}
export function labelOf({ state, ctx }: Eyes, entity: string): string {
  const read = entityOf(state.given.entities, ctx, entity);
  return read.ok ? read.value.label : entity;
}

/** What of the record's own bears on a respect. That two figures of one precision differ is the conflict itself. */
type Bearing = Exclude<RespectFact["what"], "amount">;
/** The respect each thing the record holds bears on. */
const FACT_RESPECT: Readonly<Record<Bearing, Respect>> = Object.freeze({
  document_date: "time_or_occasion",
  document_kind: "observer_or_method",
  entities: "subject",
  project: "scope",
  standing: "standing",
  rounding: "precision",
  basis: "observer_or_method",
  period: "time_or_occasion",
  kind: "meaning",
  phase: "meaning",
  stage: "meaning",
  currency: "meaning",
  parties: "subject",
});
const fact = (what: Bearing, a: Given, b: Given, same: boolean | null): RespectFact => ({
  respect: FACT_RESPECT[what],
  what,
  a,
  b,
  same: isUnstated(a) || isUnstated(b) ? null : same,
});

/** What the record holds that bears on how two sides differ, but for what neither side states. */
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export async function factsOn(stated: Stated, a: Side, b: Side): Promise<readonly RespectFact[]> {
  const { eyes } = stated;
  const found: RespectFact[] = [];
  const documents = [eyes.documentOf(a), eyes.documentOf(b)] as const;
  if (documents.some((one) => one !== null)) {
    const [one, other] = await Promise.all(
      documents.map(async (document) => (document === null ? NOT_STATED : stated.date(document))),
    );
    const date = (at: 0 | 1, given: typeof one): Given =>
      given === undefined || isUnstated(given)
        ? (given ?? NOT_STATED)
        : { value: dateText(given), from: documents[at] ?? "" };
    if (one !== undefined && other !== undefined) {
      const apart = isUnstated(one) || isUnstated(other) ? null : areApart(one.value, other.value);
      found.push(fact("document_date", date(0, one), date(1, other), apart === null ? null : !apart));
    }
    const kinds = documents.map((document): Given => {
      const kind = document === null ? NOT_STATED : stated.kind(document);
      return isUnstated(kind) ? kind : { value: kind.value, from: document ?? "" };
    });
    const [first = NOT_STATED, second = NOT_STATED] = kinds;
    const same = !isUnstated(first) && !isUnstated(second) && first.value === second.value;
    found.push(fact("document_kind", first, second, same));
  }

  // canon:gkan9r — A resolution records its kind, in three families: dissolved, corrected, genuine
  const settled = [stated.standing(a), stated.standing(b)] as const;
  if (settled[0] !== null && settled[1] !== null) {
    const told = (one: NonNullable<(typeof settled)[0]>, side: Side): Given =>
      isUnstated(one) ? one : { value: one.value, from: one.passage?.document ?? thingOf(side) };
    const isAlike = !isUnstated(settled[0]) && !isUnstated(settled[1]) && settled[0].value === settled[1].value;
    found.push(fact("standing", told(settled[0], a), told(settled[1], b), isAlike));
  }

  const [of, against] = [entitiesOf(eyes, a), entitiesOf(eyes, b)];
  const named = (side: Side, entities: readonly string[]): Given =>
    entities.length === 0
      ? NOT_STATED
      : { value: entities.map((one) => labelOf(eyes, one)).join("; "), from: thingOf(side) };
  const shared = of.filter((one) => against.includes(one)).length;
  const isSame = shared === 0 ? false : shared === of.length && shared === against.length ? true : null;
  found.push(fact("entities", named(a, of), named(b, against), isSame));

  if (isPlural(a, b) && "conclusion" in a && "conclusion" in b) {
    const project = ({ conclusion }: typeof a): Given => ({ value: conclusion.project, from: conclusion.question });
    found.push(fact("project", project(a), project(b), false));
  }
  if ("amount" in a && "amount" in b) {
    const { state, ctx } = eyes;
    const read = await call(state.given.ops, ctx, reconcile, { a: a.amount, b: b.amount });
    const differs = read.ok && read.value.consistent === false ? read.value.differs : [];
    // How settled each is was told above, by its own source, whether or not another dimension differs.
    for (const { dimension, a: one, b: other } of differs)
      if (dimension !== "amount" && dimension !== "standing")
        found.push(fact(dimension, { value: one, from: a.amount }, { value: other, from: b.amount }, false));
  }
  return found.filter((one) => !isUnstated(one.a) || !isUnstated(one.b));
}
