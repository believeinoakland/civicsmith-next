// What the record holds of what a leg rests on, where a member who concludes is asked whether the conclusion is a
// finding against an office: the reader that fills `registerOfficeFinder` of `slice/citing`, which depends on no
// dimension. Everything is read as the call sees it, so what it may not see is neither found nor hinted at.
import type { Extent } from "@civicsmith/found-passages";
import { extentRelation, readExtent } from "@civicsmith/found-passages";
import { passageText, type TextKeeping } from "@civicsmith/intake-text";
import {
  type DimensionsReader,
  FIND_PAGE_MAX,
  type FindCursor,
  findIn,
  recordedAtIn,
} from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageName } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { OfficeFinder, OfficeFound, OfficeWords } from "@civicsmith/slice-citing";
import { type Contents, contentNamed } from "@civicsmith/slice-content";
import { type CitedPassage, type Entities, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf, MONEY_PACKAGE, type Money, type MoneyFact } from "@civicsmith/substrate-money";
import {
  type BindingBasis,
  bindingTurnsOn,
  binds,
  type NormBindings,
  whomItBinds,
} from "@civicsmith/substrate-norm-binding";
import { NORMS_PACKAGE, type Norm, type Norms, normOf, portionOf, portionsOf } from "@civicsmith/substrate-norms";
import {
  heldUses,
  OBLIGATIONS_PACKAGE,
  type Obligation,
  type Obligations,
  obligationOf,
  occurrenceAt,
} from "@civicsmith/substrate-obligations";
import { type Organisations, officeReadAs, type Sector, sectorsFor } from "@civicsmith/substrate-organisations";
import { datedFactOf, type Event, eventOf, type Role, TIME_PACKAGE, type Time } from "@civicsmith/substrate-time";

export type OfficeReads = {
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly dimensions: DimensionsReader;
  readonly text: TextKeeping;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly norms: Norms;
  readonly bindings: NormBindings;
  readonly obligations: Obligations;
  readonly money: Money;
  readonly time: Time;
};
type Passage = Extract<LegTarget, { readonly kind: "content" }>;

/** The roles by which an entity did what an event says, and not only heard of it, was sent it or was what it was
 *  about. */
const DOES: ReadonlySet<Role> = new Set<Role>([
  ...(["actor", "organizer", "mover", "seconder", "voted", "speaker", "sender"] as const),
  ...(["signatory", "decider", "author", "implementer", "party"] as const),
]);
/** The sectors of what is no public body. Of one in education, or said to be of another sector, that isn't told. */
const OUTSIDE_GOVERNMENT: ReadonlySet<Sector> = new Set<Sector>([
  ...(["company", "nonprofit", "association", "political", "religious"] as const),
]);
/** The most passages told of one side of a leg, and the longest words given beside others. */
const PASSAGES_MAX = 20;
const WORDS_MAX = 4000;
const USES_MAX = 5000;
/** The most pages read of the obligations that rest on a norm's documents, and the longest line of figures that each was
 *  read from another. */
const PAGES_MAX = 10;
const LINE_MAX = 20;

type Portion = Extract<LegTarget, { readonly kind: "standard" }>["portion"];

/** What was found, with whether anything stood in the way of finding all of it. */
type Found<T> = { readonly found: readonly T[]; readonly whole: boolean };
const all = <T>(found: readonly T[], whole = true): Found<T> => ({ found, whole });

class Look {
  readonly reads: OfficeReads;
  readonly ctx: CallContext;
  constructor(reads: OfficeReads, ctx: CallContext) {
    this.reads = reads;
    this.ctx = ctx;
  }

  /** The day obligations are read on. */
  today(): string {
    return this.asOf().slice(0, 10);
  }
  asOf(): Instant {
    return instantAt(this.reads.clock.now(), "second");
  }

  /** Whether an entity is one a finding against an office may be against: an office, or a public body, which owes duties
   *  as an office does; `null` for a body of which nobody has said what sector it is of. */
  // canon:hq9mq7 — The obligor is an office or a body: a public body, or a body acting for one
  isOffice(id: EntityId): boolean | null {
    const entity = entityOf(this.reads.entities, this.ctx, id);
    if (!entity.ok) return false;
    const { kind } = entity.value;
    if (kind === "office") return true;
    if (kind !== "body" && kind !== "institution") return false;
    const [stands] = sectorsFor(this.reads.organisations, this.ctx, id);
    if (stands?.sector === "government") return true;
    return stands !== undefined && OUTSIDE_GOVERNMENT.has(stands.sector) ? false : null;
  }
  isPerson(id: EntityId): boolean {
    const entity = entityOf(this.reads.entities, this.ctx, id);
    return !entity.ok || entity.value.kind === "person";
  }
  /** Those of these entities that are offices or public bodies, or may be, each office as the one the record reads in its
   *  place, none twice. Not all is told where nobody said whether a body is a public one. */
  offices(entities: readonly (EntityId | null)[]): Found<EntityId> {
    const each = [...new Set(entities)].flatMap((id) => (id === null ? [] : [{ id, is: this.isOffice(id) }]));
    const held = each.filter(({ is }) => is !== false).map(({ id }) => officeReadAs(this.reads.organisations, id));
    return all(
      [...new Set(held)],
      each.every(({ is }) => is !== null),
    );
  }

  /** The rows of a dimension's of one type that cite a passage, a part of it or what it is a part of. The passage is
   *  asked for by itself too, since the whole document's rows may be more than one answer holds. */
  rowsAt(owner: PackageName, type: string, { document, extent }: CitedPassage): Found<Id<string>> {
    const place = readExtent(extent);
    if (!place.ok) return all([], false);
    const whole: Extent = { kind: "document", ref: "document" };
    const asked = [whole, place.extent].map((one) =>
      recordedAtIn(this.reads.dimensions, this.ctx, owner, { document, extents: [one], limit: FIND_PAGE_MAX }),
    );
    const found = asked.flatMap((read) => {
      if (!read.ok) return [];
      return read.value.items.flatMap((item) => {
        const at = readExtent(item.extent);
        const stands = at.ok ? extentRelation(place.extent, at.extent) : "unreadable";
        const isThere = stands === "same" || stands === "narrower" || stands === "wider";
        return item.type === type && isThere ? [item.record] : [];
      });
    });
    return all(
      [...new Set(found)],
      asked.every((read) => read.ok && !read.value.bounded),
    );
  }

  /** The money facts read at a passage. */
  facts(passage: CitedPassage): Found<MoneyFact> {
    const rows = this.rowsAt(MONEY_PACKAGE.name, "money_fact", passage);
    const facts = rows.found.flatMap((id) => {
      const fact = factOf(this.reads.money, this.ctx, id);
      return fact.ok && fact.value.withdrawn === null ? [fact.value] : [];
    });
    return all(facts, rows.whole);
  }

  /** The offices that an event says did what happened: those that took part by doing, and the one whose power it used.
   *  What was canceled or put off was done by nobody. Where none is found and a person did it, or nobody is said to have,
   *  an office may have, which can't be told: who held one is never filled in. */
  // canon:j67j3p — A participant is never filled in from who held the office on the date
  doers({ id, participants, status, putOff }: Event): Found<EntityId> {
    if (status === "canceled" || putOff) return all([]);
    const acting = participants.flatMap(({ entity, role }) => (DOES.has(role) ? [entity] : []));
    const took = this.offices(acting);
    if (took.found.length > 0) return took;
    const isTold = acting.length > 0 && !acting.some((one) => this.isPerson(one));
    const ask = { office: null, from: null, to: null, limit: USES_MAX };
    const used = heldUses(this.reads.obligations, this.ctx, ask);
    if (!used.ok) return all([], false);
    const by = this.offices(used.value.uses.flatMap(({ event, office }) => (event === id ? [office] : [])));
    return all(by.found, by.whole && !used.value.more && (by.found.length > 0 || isTold));
  }

  /** The offices of which the record holds an act read from a passage: an event that cites it, which one of them did; or
   *  money that one of them paid. Money paid by nobody knows whom may have been an office's. */
  actors(passage: CitedPassage): Found<EntityId> {
    const rows = this.rowsAt(TIME_PACKAGE.name, "event", passage);
    const did = rows.found.map((id) => {
      const event = eventOf(this.reads.time, this.ctx, id);
      return event.ok ? this.doers(event.value) : all<EntityId>([], false);
    });
    const facts = this.facts(passage);
    const paid = facts.found.flatMap(({ phase, payer }) => (phase === "actual" && payer.stated ? [payer.entity] : []));
    const found = both(...did, this.offices(paid));
    const isPayerTold = facts.found.every(({ phase, payer }) => phase !== "actual" || payer.stated);
    return all(found.found, rows.whole && facts.whole && found.whole && isPayerTold);
  }

  /** The passages of a norm's own words, by its portion where one is given, or that which cites one whose text isn't held;
   *  none where neither can be shown. */
  wordsOf({ id, held }: Norm, portion: Portion): readonly CitedPassage[] {
    const part = portion === null ? null : portionOf(this.reads.norms, this.ctx, id, portion);
    if (part?.ok === true) return [part.value.passage];
    if (held.state === "text") return held.text;
    return held.state === "cited" && held.citedBy !== null ? [held.citedBy] : [];
  }

  /** The norms whose own words a passage holds or is part of, or that it cites where their text isn't held, each with the
   *  portion read there, `null` for one by its text alone. */
  normsAt(passage: CitedPassage): Found<{ readonly norm: Norm; readonly portion: Portion }> {
    const rows = this.rowsAt(NORMS_PACKAGE.name, "norm", passage);
    const each = rows.found.map((id) => {
      const norm = normOf(this.reads.norms, this.ctx, id as Norm["id"]);
      const parts = portionsOf(this.reads.norms, this.ctx, id as Norm["id"]);
      if (!norm.ok || !parts.ok) return all<{ readonly norm: Norm; readonly portion: Portion }>([], false);
      const read = parts.value.filter((part) => touches(part.passage, passage));
      if (read.length > 0) return all(read.map(({ path }) => ({ norm: norm.value, portion: path })));
      const isThere = this.wordsOf(norm.value, null).some((one) => touches(one, passage));
      return all(isThere ? [{ norm: norm.value, portion: null }] : []);
    });
    const found = both(...each);
    return all(found.found, rows.whole && found.whole);
  }

  /** The obligations that cite a passage in their own right, those withdrawn left out. */
  dutiesAt(passage: CitedPassage): Found<Obligation> {
    return this.duties(this.rowsAt(OBLIGATIONS_PACKAGE.name, "obligation", passage));
  }
  duties(rows: Found<Id<string>>): Found<Obligation> {
    const read = rows.found.map((id) => obligationOf(this.reads.obligations, this.ctx, id, this.today()));
    return all(
      read.flatMap((one) => (one.ok && one.value.withdrawn === null ? [one.value] : [])),
      rows.whole && read.every(({ ok }) => ok),
    );
  }
  /** The obligations that rest on a norm, by the portion given or one it holds or lies in, looked for among those that
   *  rest on the documents of its words. */
  dutiesUnder(norm: Norm, portion: Portion): Found<Obligation> {
    const documents = [...new Set(this.wordsOf(norm, null).map(({ document }) => document))];
    if (documents.length === 0) return all([], false);
    const rows: Id<string>[] = [];
    let after: FindCursor | null = null;
    let whole = true;
    for (let page = 0; ; page += 1) {
      const read = findIn(this.reads.dimensions, this.ctx, OBLIGATIONS_PACKAGE.name, {
        ...{ types: null, terms: null, entities: null, documents, fields: [], on: null, order: null },
        ...{ after, limit: FIND_PAGE_MAX },
      });
      if (!read.ok) return all([], false);
      rows.push(...read.value.items.map(({ record }) => record));
      whole = whole && read.value.scanned === "whole";
      after = read.value.next;
      if (after === null) break;
      if (page + 1 === PAGES_MAX) {
        whole = false;
        break;
      }
    }
    const duties = this.duties(all(rows, whole));
    const asked = this.wordsOf(norm, portion);
    return all(
      duties.found.filter(({ fields: { source } }) => {
        if ((source.kind !== "norm" && source.kind !== "court") || source.norm !== norm.id) return false;
        if (portion === null || source.path === null || source.path === portion) return true;
        const its = this.wordsOf(norm, source.path);
        return asked.some((one) => its.some((other) => touches(one, other)));
      }),
      duties.whole,
    );
  }

  /** Whether what a leg rests on may be what an office had to do: a rule that binds it today or may, or does on another
   *  day, since that of the act isn't told, or a duty that it owes. A passage is no such thing only where the record
   *  holds a rule or a duty there, all that it holds could be read, and none of it is the office's. What can't be told is
   *  never a no. An office that was corrected is still bound by what stands under its other ids. */
  // canon:np67qm — The binding answer is binds, benchmark or undetermined, each naming what it rests on
  mayBind(target: LegTarget, office: EntityId): boolean {
    switch (target.kind) {
      case "standard":
        return this.normMayBind(target.norm, office);
      case "occurrence": {
        const duty = obligationOf(this.reads.obligations, this.ctx, target.obligation, this.today());
        return !duty.ok || this.owes(duty.value, office);
      }
      case "content": {
        const passage = this.placeOf(target);
        if (passage === null) return true;
        const [norms, duties] = [this.normsAt(passage), this.dutiesAt(passage)];
        return (
          !(norms.whole && duties.whole) ||
          norms.found.length + duties.found.length === 0 ||
          norms.found.some(({ norm }) => this.normMayBind(norm.id, office)) ||
          duties.found.some((duty) => this.owes(duty, office))
        );
      }
      case "calculation":
      case "derived_connection":
        return false;
      // What another question or a published finding says of a rule is its own to show.
      default:
        return true;
    }
  }
  isSame(one: EntityId, other: EntityId): boolean {
    const { organisations } = this.reads;
    return officeReadAs(organisations, one) === officeReadAs(organisations, other);
  }
  owes(duty: Obligation, office: EntityId): boolean {
    return owing([duty]).some((one) => one !== null && this.isSame(one, office));
  }
  normMayBind(id: Norm["id"], office: EntityId): boolean {
    const { organisations, bindings, norms } = this.reads;
    const ids = new Set([officeReadAs(organisations, office)]);
    const turns = bindingTurnsOn(bindings, this.ctx, id, (one) => this.isSame(one, office) && ids.add(one).has(one));
    for (const { norm } of turns.ok ? turns.value : []) {
      const held = normOf(norms, this.ctx, norm);
      if (held.ok && "entity" in held.value.issuer && this.isSame(held.value.issuer.entity, office))
        ids.add(held.value.issuer.entity);
    }
    return [...ids].some((body) => {
      const read = binds(bindings, this.ctx, { norm: id, body, date: this.today() });
      return !read.ok || read.value.answer !== "benchmark" || read.value.restsOn.some(isAnotherDays);
    });
  }

  /** The offices under a rule: those it was adopted by or imposed on, those that owe what rests on it or committed to it
   *  in a contract, and its issuer. */
  async under(norm: Norm, portion: Portion): Promise<Found<EntityId>> {
    const binds = await call(this.reads.ops, this.ctx, whomItBinds, { norm: norm.id });
    const duties = this.dutiesUnder(norm, portion);
    const { adoptions, impositions, commitments } = binds.ok
      ? binds.value
      : { adoptions: [], impositions: [], commitments: [] };
    const parties = "length" in commitments ? commitments.map(({ party }) => party) : null;
    const offices = this.offices([
      ...[...adoptions, ...impositions].map(({ body }) => body),
      ...owing(duties.found),
      ...(parties ?? []),
      "entity" in norm.issuer ? norm.issuer.entity : null,
    ]);
    return all(offices.found, binds.ok && parties !== null && duties.whole && offices.whole);
  }

  /** Where a figure was read, by the fact it was read from where it names another: a passage; `null` for a row of a
   *  table; and `undefined` where that can't be told. */
  readAt(fact: MoneyFact): CitedPassage | null | undefined {
    let at = fact;
    for (let step = 0; step < LINE_MAX; step += 1) {
      const { source } = at;
      if ("passage" in source) return plainPassage(source.passage);
      if ("tableRow" in source) return null;
      const from = factOf(this.reads.money, this.ctx, source.fact);
      if (!from.ok) return undefined;
      at = from.value;
    }
    return undefined;
  }
  /** Money facts by their ids, those taken back left out, each with what its source prints and where it was read. */
  figuresOf(ids: readonly string[]): Found<OfficeWords> {
    const each = ids.map((id): Found<OfficeWords> => {
      const fact = factOf(this.reads.money, this.ctx, id);
      if (!fact.ok) return all([], false);
      if (fact.value.withdrawn !== null) return all([]);
      const passage = this.readAt(fact.value);
      const words = fact.value.figure.asRead ?? null;
      if (passage === undefined) return all([], false);
      if (passage !== null) return all([{ passage, words }]);
      return words === null ? all([], false) : all([{ passage, words }]);
    });
    return both(...each);
  }

  /** The passage that a leg names, as the call sees it, or `null`. */
  placeOf({ document, address }: Passage): CitedPassage | null {
    const [piece] = contentNamed(this.reads.contents, this.ctx, [{ document, address }]);
    return piece == null ? null : passageAt(piece.document, piece.place);
  }

  /** What a passage says, as its document reads now; `null` where a machine alone read it or it is no part of the
   *  document's own text, so that nothing is told here as its source's words that is not. */
  words(passage: CitedPassage): string | null {
    const place = readExtent(passage.extent);
    const read = place.ok ? passageText(this.reads.text, this.ctx, passage.document, place.extent) : null;
    if (read?.ok !== true || read.value.machineRead || read.value.parts.some(({ says }) => says !== "document"))
      return null;
    const said = read.value.parts.map(({ text }) => text).join("\n");
    return said.trim() === "" || said.length > WORDS_MAX ? null : said;
  }
  /** Passages with what each says, each once, and whether these are all of them. */
  said(passages: readonly CitedPassage[]): Found<OfficeWords> {
    const each = [...new Map(passages.map((one) => [JSON.stringify([one.document, one.extent]), one])).values()];
    const shown = each.slice(0, PASSAGES_MAX);
    return all(
      shown.map((passage) => ({ passage, words: this.words(passage) })),
      shown.length === each.length,
    );
  }
  /** The figures read at passages, each as its source prints it, by which a rule's limit stands beside an act's
   *  amount. */
  figures(passages: readonly CitedPassage[]): Found<OfficeWords> {
    const each = passages.slice(0, PASSAGES_MAX).map((passage) => ({ passage, facts: this.facts(passage) }));
    return all(
      each.flatMap(({ passage, facts }) => facts.found.map((fact) => figureSaid(fact, passage))),
      each.every(({ facts }) => facts.whole),
    );
  }
}
/** What several looks found together, none twice. */
function both<T>(...looks: readonly Found<T>[]): Found<T> {
  const each = new Map(looks.flatMap(({ found }) => found.map((one) => [JSON.stringify(one), one] as const)));
  return all(
    [...each.values()],
    looks.every(({ whole }) => whole),
  );
}
/** Whether something in the record puts a norm in force for a body, if not on the day asked about: as of a policy it
 *  issued that has ended since. A case states its binding by the same (`src/cited.ts` of `slice/case-checks`). */
const isAnotherDays = (basis: BindingBasis): boolean =>
  "incorporatedBy" in basis
    ? basis.incorporatedBy.restsOn?.some(isAnotherDays) === true
    : !("benchmark" in basis || "kindDefault" in basis);
/** Who owes these obligations, and whom one outside government acts for. */
const owing = (duties: readonly Obligation[]): readonly (EntityId | null)[] =>
  duties.flatMap(({ fields: { obligor, actingFor } }) => [obligor, actingFor]);
/** Whether one passage is another, a part of it or what it is a part of. */
function touches(one: CitedPassage, other: CitedPassage): boolean {
  const [a, b] = [readExtent(one.extent), readExtent(other.extent)];
  if (one.document !== other.document || !a.ok || !b.ok) return false;
  const stands = extentRelation(a.extent, b.extent);
  return stands === "same" || stands === "narrower" || stands === "wider";
}
const passageAt = (document: Id<string>, extent: Extent): CitedPassage =>
  ({ document, extent }) as unknown as CitedPassage;
/** A figure as its source prints it, where it was read, or at the passage given where that is not told. */
function figureSaid({ figure, source }: MoneyFact, read: CitedPassage): OfficeWords {
  if (!("passage" in source)) return { passage: read, words: figure.asRead ?? null };
  const { document, extent } = source.passage;
  return { passage: { document, extent }, words: figure.asRead ?? null };
}

const NOTHING: OfficeFound = { offices: [], rule: [], act: [], bears: [], whole: false };

/** What a passage that a leg names holds of an office: the norms and the obligations whose words it has, and the offices
 *  of which it tells an act. */
function readThere(look: Look, passage: CitedPassage) {
  const [norms, duties, actors] = [look.normsAt(passage), look.dutiesAt(passage), look.actors(passage)];
  return {
    ...{ norms, duties, actors },
    isRule: norms.found.length + duties.found.length > 0,
    isAct: actors.found.length > 0,
    whole: norms.whole && duties.whole && actors.whole,
  };
}

/** What a finding on a passage is told of: the rule or the duty that it states, the act that it says, or both, with the
 *  figures read there; and the offices under the one and of the other. */
async function ofPassage(look: Look, target: Passage): Promise<OfficeFound> {
  const passage = look.placeOf(target);
  if (passage === null) return NOTHING;
  const { norms, duties, actors, isRule, isAct, whole } = readThere(look, passage);
  const under = both(
    ...(await Promise.all(norms.found.map(({ norm, portion }) => look.under(norm, portion)))),
    look.offices(owing(duties.found)),
  );
  const { found: said } = look.said([passage]);
  const bears = look.figures([passage]);
  return {
    offices: both(under, actors).found,
    rule: isRule ? said : [],
    act: isAct ? said : [],
    bears: bears.found,
    whole: whole && under.whole && bears.whole,
  };
}

/** What a finding on a law, a policy or a standard is told of: the rule, or the words that cite one whose text isn't
 *  held; what the portion requires and the figures read there; and the offices under it. */
async function ofNorm(
  look: Look,
  { norm: id, portion }: Extract<LegTarget, { readonly kind: "standard" }>,
): Promise<OfficeFound> {
  const { reads, ctx } = look;
  const norm = normOf(reads.norms, ctx, id);
  if (!norm.ok) return NOTHING;
  const part = portion === null ? null : portionOf(reads.norms, ctx, id, portion);
  const text = look.wordsOf(norm.value, portion);
  const offices = await look.under(norm.value, portion);
  const rule = look.said(text);
  const requires = look.said(part?.ok === true ? part.value.requires : []);
  const figures = look.figures(text);
  return {
    offices: offices.found,
    rule: rule.found,
    act: [],
    bears: [...requires.found, ...figures.found],
    // A rule of which no words can be shown is not told, though the member is asked over it.
    whole:
      text.length > 0 && part?.ok !== false && [offices, rule, requires, figures].every(({ whole: isAll }) => isAll),
  };
}

/** What a finding on one occurrence of a duty is told of: what the duty rests on; what a member matched the occurrence
 *  to; what set it running, which is often another's act, its exceptions and the figures of both sides; and the office
 *  that owes it. */
async function ofOccurrence(
  look: Look,
  { obligation: id, occurrence }: Extract<LegTarget, { readonly kind: "occurrence" }>,
): Promise<OfficeFound> {
  const { reads, ctx } = look;
  const read = await occurrenceAt(reads.obligations, ctx, { obligation: id, occurrence, asOf: look.asOf() });
  const duty = obligationOf(reads.obligations, ctx, id, look.today());
  if (!read.ok || !duty.ok) return NOTHING;
  const { fields } = duty.value;
  const { source, trigger, unread } = read.value;
  const { match, evidence } = read.value.occurrence;
  const event = match?.event == null ? null : eventOf(reads.time, ctx, match.event);
  const stated = event?.ok === true ? event.value.attestations.map(({ by }) => statedIn(look, by)) : [];
  const happened = stated.filter((passage) => passage !== null);
  const [paid, owed] = [look.figuresOf(match?.payment ?? []), look.figuresOf(fields.performance.moneyFacts)];
  const rule = look.said(source.passages);
  const act = look.said([...happened, ...paid.found.flatMap(({ passage }) => (passage === null ? [] : [passage]))]);
  const began = look.said(trigger?.passages ?? []);
  const figures = look.figures([...source.passages, ...happened]);
  const offices = look.offices(owing([duty.value]));
  // What one obligation depends on another for is stated by no text: the member's own word is the rule.
  const word = fields.source.kind === "dependency" ? [{ passage: null, words: fields.source.why }] : [];
  return {
    offices: offices.found,
    rule: [...rule.found, ...word],
    act: [...act.found, ...paid.found.filter(({ passage }) => passage === null)],
    bears: [
      ...began.found,
      ...fields.exceptions.map(({ words, cites }) => ({ passage: cites, words })),
      ...both(owed, paid, figures).found,
    ],
    whole:
      unread.length === 0 &&
      event?.ok !== false &&
      stated.length === happened.length &&
      (trigger === null || trigger.passages.length > 0) &&
      // What was measured stands in a calculation, which isn't read here.
      evidence.length === 0 &&
      rule.found.length + word.length > 0 &&
      [rule, act, began, figures, paid, owed, offices].every(({ whole }) => whole),
  };
}
const plainPassage = ({ document, extent }: CitedPassage): CitedPassage => ({ document, extent });
/** The passage that states a happening: the one its attestation names, or that of the date it was read with; `null` where
 *  no passage does, as for a source's own row or a member's testimony, or it can't be told. */
function statedIn({ reads, ctx }: Look, by: Event["attestations"][number]["by"]): CitedPassage | null {
  if (!("datedFact" in by)) return null;
  const passage = by.passage ?? datedFactOf(reads.time, ctx, by.datedFact)?.passage ?? null;
  return passage === null ? null : plainPassage(passage);
}

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export const officeFinder = (reads: OfficeReads): OfficeFinder => ({
  isOffice: (ctx, entity) => new Look(reads, ctx).isOffice(entity) !== false,
  bearsThere: (ctx, target) => {
    const look = new Look(reads, ctx);
    const passage = look.placeOf(target);
    if (passage === null) return null;
    const { isRule, isAct, whole } = readThere(look, passage);
    return isRule || isAct ? true : whole ? false : null;
  },
  mayBind: (ctx, target, office) => new Look(reads, ctx).mayBind(target, office),
  found: async (ctx, target) => {
    const look = new Look(reads, ctx);
    if (target.kind === "content") return ofPassage(look, target);
    if (target.kind === "standard") return ofNorm(look, target);
    return target.kind === "occurrence" ? ofOccurrence(look, target) : NOTHING;
  },
});
