// What the record holds of what a leg rests on, where a member who concludes is asked whether the conclusion is a
// finding against an office: the reader that fills `registerOfficeFinder` of `slice/citing`, which depends on no
// dimension. Everything is read as the call sees it, so what it may not see is neither found nor hinted at.
import type { Extent } from "@civicsmith/found-passages";
import { extentRelation, readExtent } from "@civicsmith/found-passages";
import { passageText, type TextKeeping } from "@civicsmith/intake-text";
import { type DimensionsReader, FIND_PAGE_MAX, recordedAtIn } from "@civicsmith/kernel-dimension";
import { type Id, type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type PackageOps } from "@civicsmith/kernel-ops";
import type { Clock, PackageName } from "@civicsmith/kernel-store";
import type { LegTarget } from "@civicsmith/slice-basis";
import type { OfficeFinder, OfficeFound, OfficeWords } from "@civicsmith/slice-citing";
import { type Contents, contentNamed } from "@civicsmith/slice-content";
import { type CitedPassage, type Entities, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf, MONEY_PACKAGE, type Money, type MoneyFact } from "@civicsmith/substrate-money";
import { whomItBinds } from "@civicsmith/substrate-norm-binding";
import { type Norms, normOf, portionOf } from "@civicsmith/substrate-norms";
import { heldUses, type Obligations, obligationOf, occurrenceAt } from "@civicsmith/substrate-obligations";
import { type Organisations, officeReadAs } from "@civicsmith/substrate-organisations";
import { type Event, eventOf, type Role, TIME_PACKAGE, type Time } from "@civicsmith/substrate-time";

export type OfficeReads = {
  readonly ops: PackageOps;
  readonly clock: Clock;
  readonly dimensions: DimensionsReader;
  readonly text: TextKeeping;
  readonly contents: Contents;
  readonly entities: Entities;
  readonly organisations: Organisations;
  readonly norms: Norms;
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
/** The most passages told of one side of a leg, and the longest words given beside others. */
const PASSAGES_MAX = 20;
const WORDS_MAX = 4000;
const USES_MAX = 5000;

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

  /** Those of these entities that are offices, each as the office the record reads in its place, none twice. */
  offices(entities: readonly (EntityId | null)[]): readonly EntityId[] {
    const held = entities.filter((id): id is EntityId => {
      const entity = id === null ? null : entityOf(this.reads.entities, this.ctx, id);
      return entity?.ok === true && entity.value.kind === "office";
    });
    return [...new Set(held.map((id) => officeReadAs(this.reads.organisations, id)))];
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
   *  What was canceled or put off was done by nobody. */
  doers({ id, participants, status, putOff }: Event): Found<EntityId> {
    if (status === "canceled" || putOff) return all([]);
    const took = this.offices(participants.flatMap(({ entity, role }) => (DOES.has(role) ? [entity] : [])));
    if (took.length > 0) return all(took);
    const ask = { office: null, from: null, to: null, limit: USES_MAX };
    const used = heldUses(this.reads.obligations, this.ctx, ask);
    if (!used.ok) return all([], false);
    return all(
      this.offices(used.value.uses.flatMap(({ event, office }) => (event === id ? [office] : []))),
      !used.value.more,
    );
  }

  /** The offices of which the record holds an act read from a passage: an event that cites it, which one of them did; or
   *  money that one of them paid. */
  actors(passage: CitedPassage): Found<EntityId> {
    const rows = this.rowsAt(TIME_PACKAGE.name, "event", passage);
    const did = rows.found.map((id) => {
      const event = eventOf(this.reads.time, this.ctx, id);
      return event.ok ? this.doers(event.value) : all<EntityId>([], false);
    });
    const facts = this.facts(passage);
    const paid = facts.found.flatMap(({ phase, payer }) => (phase === "actual" && payer.stated ? [payer.entity] : []));
    return all(
      [...new Set([...did.flatMap(({ found }) => found), ...this.offices(paid)])],
      rows.whole && facts.whole && did.every(({ whole }) => whole),
    );
  }

  /** The passage that a leg names, as the call sees it, or `null`. */
  placeOf({ document, address }: Passage): CitedPassage | null {
    const [piece] = contentNamed(this.reads.contents, this.ctx, [{ document, address }]);
    return piece == null ? null : passageAt(piece.document, piece.place);
  }

  /** What a passage says, as its document reads now. */
  words(passage: CitedPassage): string | null {
    const place = readExtent(passage.extent);
    const read = place.ok ? passageText(this.reads.text, this.ctx, passage.document, place.extent) : null;
    if (read?.ok !== true) return null;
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
const passageAt = (document: Id<string>, extent: Extent): CitedPassage =>
  ({ document, extent }) as unknown as CitedPassage;
/** A figure as its source prints it, where it was read, or at the passage given where that is not told. */
function figureSaid({ figure, source }: MoneyFact, read: CitedPassage): OfficeWords {
  if (!("passage" in source)) return { passage: read, words: figure.asRead ?? null };
  const { document, extent } = source.passage;
  return { passage: { document, extent }, words: figure.asRead ?? null };
}

/** What a finding on a passage is told of: the act that it says, with the figures read there. */
function ofPassage(look: Look, target: Passage): OfficeFound {
  const passage = look.placeOf(target);
  if (passage === null) return { offices: [], rule: [], act: [], bears: [], whole: false };
  const actors = look.actors(passage);
  const act = look.said([passage]);
  const bears = look.figures([passage]);
  return {
    ...{ offices: actors.found, rule: [], act: act.found, bears: bears.found },
    whole: actors.whole && bears.whole,
  };
}

/** What a finding on a law, a policy or a standard is told of: the rule, or the words that cite one whose text isn't
 *  held; what the portion requires and the figures read there; and the offices it is held to bind, or that made it. */
async function ofNorm(
  look: Look,
  { norm: id, portion }: Extract<LegTarget, { readonly kind: "standard" }>,
): Promise<OfficeFound> {
  const { reads, ctx } = look;
  const norm = normOf(reads.norms, ctx, id);
  const part = portion === null ? null : portionOf(reads.norms, ctx, id, portion);
  const binds = await call(reads.ops, ctx, whomItBinds, { norm: id });
  if (!norm.ok) return { offices: [], rule: [], act: [], bears: [], whole: false };
  const { held, issuer } = norm.value;
  const text =
    part?.ok === true
      ? [part.value.passage]
      : held.state === "text"
        ? held.text
        : held.state === "cited" && held.citedBy !== null
          ? [held.citedBy]
          : [];
  const bound = binds.ok ? [...binds.value.adoptions, ...binds.value.impositions].map(({ body }) => body) : [];
  const rule = look.said(text);
  const requires = look.said(part?.ok === true ? part.value.requires : []);
  const figures = look.figures(text);
  return {
    offices: look.offices([...bound, "entity" in issuer ? issuer.entity : null]),
    rule: rule.found,
    act: [],
    bears: [...requires.found, ...figures.found],
    whole: binds.ok && part?.ok !== false && rule.whole && requires.whole && figures.whole,
  };
}

/** What a finding on one occurrence of a duty is told of: what the duty rests on; what set the occurrence running and
 *  what a member matched it to; its exceptions and the figures of both sides; and the office that owes it. */
async function ofOccurrence(
  look: Look,
  { obligation: id, occurrence }: Extract<LegTarget, { readonly kind: "occurrence" }>,
  asOf: Instant,
): Promise<OfficeFound> {
  const { reads, ctx } = look;
  const read = await occurrenceAt(reads.obligations, ctx, { obligation: id, occurrence, asOf });
  const duty = obligationOf(reads.obligations, ctx, id, asOf.slice(0, 10));
  if (!read.ok || !duty.ok) return { offices: [], rule: [], act: [], bears: [], whole: false };
  const { fields } = duty.value;
  const { match } = read.value.occurrence;
  const event = match?.event == null ? null : eventOf(reads.time, ctx, match.event);
  const factsOf = (ids: readonly string[]): Found<MoneyFact> => {
    const facts = ids.map((one) => factOf(reads.money, ctx, one));
    return all(
      facts.flatMap((fact) => (fact.ok ? [fact.value] : [])),
      facts.every(({ ok }) => ok),
    );
  };
  const paid = factsOf(match?.payment ?? []);
  const owed = factsOf(fields.performance.moneyFacts);
  const rule = look.said(read.value.source.passages);
  const act = look.said([
    ...(read.value.trigger?.passages ?? []),
    ...(event?.ok === true ? event.value.attestations.flatMap(({ by }) => statedIn(by)) : []),
    ...paid.found.flatMap(({ source }) => ("passage" in source ? [plainPassage(source.passage)] : [])),
  ]);
  const printed = [...owed.found, ...paid.found].flatMap((fact) =>
    "passage" in fact.source ? [figureSaid(fact, plainPassage(fact.source.passage))] : [],
  );
  return {
    offices: look.offices([fields.obligor, fields.actingFor]),
    rule: rule.found,
    act: act.found,
    bears: [...fields.exceptions.map(({ words, cites }) => ({ passage: cites, words })), ...printed],
    whole:
      read.value.unread.length === 0 &&
      event?.ok !== false &&
      [rule, act].every(({ whole }) => whole) &&
      [paid, owed].every(({ whole }) => whole),
  };
}
const plainPassage = ({ document, extent }: CitedPassage): CitedPassage => ({ document, extent });
/** The passage that states a happening, where its attestation names one beside the date's own. */
const statedIn = (by: Event["attestations"][number]["by"]): readonly CitedPassage[] =>
  "datedFact" in by && by.passage !== null ? [plainPassage(by.passage)] : [];

// canon:ghfdbc — Whether a conclusion is a finding against an office is asked as it is written
// canon:s8y2p6 — A fact is filled in with its source, a judgment is recommended, and nothing is preselected
export const officeFinder = (reads: OfficeReads): OfficeFinder => ({
  didThere: (ctx, target) => {
    const look = new Look(reads, ctx);
    const passage = look.placeOf(target);
    if (passage === null) return null;
    const { found, whole } = look.actors(passage);
    return found.length > 0 ? true : whole ? false : null;
  },
  found: async (ctx, target) => {
    const look = new Look(reads, ctx);
    if (target.kind === "content") return ofPassage(look, target);
    if (target.kind === "standard") return ofNorm(look, target);
    if (target.kind === "occurrence") return ofOccurrence(look, target, instantAt(reads.clock.now(), "second"));
    return { offices: [], rule: [], act: [], bears: [], whole: true };
  },
});
