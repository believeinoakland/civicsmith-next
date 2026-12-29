// What a leg on a thing earns from the record, axis by axis, and what it was earned through. What must be waited for is
// read here and nowhere else: an occurrence, the connections of a document, and what one earns a passage.

import { contentAddress, type Extent, extentRelation } from "@civicsmith/found-passages";
import { canonicalChain, derivationCap } from "@civicsmith/found-text-chain";
import { gradeOf } from "@civicsmith/intake-capture";
import { citedFacts } from "@civicsmith/intake-text";
import type { Grade } from "@civicsmith/kernel-dimension";
import { type GradeLetter, type Id, parseId, sha256 } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import type { Bound, BoundKind, LegTarget } from "@civicsmith/slice-basis";
import { type Content, earnedBy, OBSERVATION_ID, portionEarns } from "@civicsmith/slice-content";
import type { Subject } from "@civicsmith/slice-question-keeping";
import { type CitedPassage, mentionsOf, type Page } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { occurrenceAt } from "@civicsmith/substrate-obligations";
import { type Connection, connectionsOf } from "@civicsmith/substrate-ties";
import type * as C from "../contract.ts";
import { amountsOf, isRead, type Now, nowOf, type OccurrenceNow } from "./now.ts";
import type { State } from "./state.ts";
import { must, orNull } from "./values.ts";

/** What one call has read already of the documents its legs share. It ends with the call. */
export class Look {
  readonly state: State;
  readonly connections = new Map<string, Awaited<ReturnType<typeof connectionsRead>>>();
  constructor(state: State) {
    this.state = state;
  }
}

/** What a thing earns a leg: on each axis; whether it is a member's own account, and one that relays somebody not to be
 *  named; what a passage's connection was earned through; the rows its grade was read through; and the event that
 *  started an occurrence. */
export type Earns = {
  readonly now: Now;
  readonly occurrence: OccurrenceNow;
  readonly capture: C.Earning;
  readonly connection: C.Earning;
  readonly testimony: boolean;
  readonly relaysUnnamed: boolean;
  readonly through: readonly C.ConnectedThrough[];
  readonly rows: readonly Id<string>[];
  readonly startedBy: Id<string> | null;
  /** Whether the document of every amount is known by which an occurrence is judged: a table's isn't. */
  readonly amountsPlaced: boolean;
  /** Whether the whole team's reading of the document's connections tells that any went, `null` where they weren't read:
   *  where it tells of none, no call is told of any. */
  readonly connectionWent: boolean | null;
  /** The connections of which that reading tells that the mention a member chose went, so that the machine's counts. */
  readonly mentionsWent: readonly string[];
};

const RANK: Readonly<Record<GradeLetter, number>> = { A: 0, B: 1, C: 2, D: 3 };
export const weaker = (one: GradeLetter, other: GradeLetter): GradeLetter => (RANK[one] < RANK[other] ? other : one);
/** Whether a letter is stronger than another. */
export const stronger = (one: GradeLetter, than: GradeLetter): boolean => RANK[one] < RANK[than];

/** What its bounds come to: the weakest of them, or that one can't be told. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
export function earning(bounds: readonly Bound[]): C.Earning {
  if (bounds.length === 0) return { state: "none", letter: null, bounds };
  const letters = bounds.map((one) => one.letter);
  if (letters.includes(null)) return { state: "undetermined", letter: null, bounds };
  return { state: "earned", letter: (letters as GradeLetter[]).reduce(weaker), bounds };
}
const NONE = earning([]);
/** What is earned of a thing its owner no longer has, on the axis on which it had a letter. */
const untold = (kind: BoundKind): C.Earning => earning([{ kind, letter: null }]);
const bound = (kind: BoundKind, grade: Grade | undefined): readonly Bound[] =>
  grade === undefined ? [] : [{ kind, letter: grade.letter }];

/** Reads what a thing earns a leg of a question about these subjects, as things stand. */
// canon:dsw1m7 — A grade is earned from its basis and never set above what the basis earns
export async function earnsOf(look: Look, target: LegTarget, about: readonly Subject[]): Promise<Earns> {
  const { state } = look;
  const occurrence = target.kind === "occurrence" ? await occurrenceRead(look, target) : null;
  const now = nowOf(state, target);
  const base = {
    now,
    occurrence,
    capture: NONE,
    connection: NONE,
    testimony: false,
    relaysUnnamed: false,
    through: [],
    rows: [],
    startedBy: null,
    amountsPlaced: true,
    connectionWent: null,
    mentionsWent: [],
  };
  switch (now.kind) {
    case "inquiry":
    case "published_case":
    case "imported_finding":
      return base;
    case "content": {
      const { piece } = now;
      if (piece === null) return { ...base, capture: untold("document_capture"), connection: untold("edge") };
      const [earned] = earnedBy(state.given.contents, state.whole, [piece]);
      if (piece.withdrawn || earned == null || earned.withdrawn) return base;
      const read = await throughSubjects(look, piece, about);
      const { testimony, relaysUnnamed } = earned;
      // Out of use, its bounds can't be told, whatever they were.
      const outOfUse = now.out !== null;
      return {
        ...base,
        capture: outOfUse ? untold("document_capture") : earning(earned.capture),
        connection: outOfUse ? untold("edge") : read.connection,
        testimony,
        relaysUnnamed,
        through: read.through,
        rows: read.rows,
        mentionsWent: read.mentionsWent,
        connectionWent: look.connections.get(piece.document)?.went ?? null,
      };
    }
    case "standard":
      return {
        ...base,
        capture: now.text === null ? untold("held_text") : textEarns(state, now.text, "held_text", null),
        rows: documentsOf(now.text ?? []),
      };
    case "calculation":
      return {
        ...base,
        capture:
          now.computed === null
            ? untold("input")
            : earning(now.computed.grade.inputs.flatMap((input) => bound("input", input.grade))),
      };
    case "occurrence": {
      if (!isRead(occurrence)) return { ...base, capture: untold("held_text") };
      const { source, trigger, occurrence: read } = occurrence;
      const startedBy = read.trigger.kind === "event" ? (read.trigger.ref as Id<string>) : null;
      const amounts = amountsRead(state, now, occurrence);
      const setOff = [
        ...(trigger === null ? [] : textEarns(state, trigger.passages, "trigger", trigger.grade).bounds),
        ...amounts.letters.map((letter): Bound => ({ kind: "trigger", letter })),
      ];
      return {
        ...base,
        capture: earning([
          ...textEarns(state, source.passages, "held_text", source.grade).bounds,
          // What sets it running is one bound: the record of the day, and of the amount where its duty states limits.
          ...(setOff.length === 0 ? [] : [{ kind: "trigger", letter: earning(setOff).letter } as const]),
        ]),
        rows: [
          ...new Set([
            ...(startedBy === null ? [] : [startedBy]),
            ...documentsOf([...source.passages, ...(trigger?.passages ?? [])]),
            ...amounts.documents,
          ]),
        ],
        startedBy,
        amountsPlaced: amounts.placed,
      };
    }
    case "derived_connection": {
      if (now.derived === null) return { ...base, connection: untold("assertion") };
      const { grade, ends } = now.derived.grounds;
      return {
        ...base,
        connection: earning([
          { kind: "assertion", letter: grade?.letter ?? null },
          ...bound("weaker_end", ends?.weaker),
        ]),
      };
    }
  }
}

/** The documents that passages stand in, each once. */
export const documentsOf = (passages: readonly CitedPassage[]): readonly Id<string>[] => [
  ...new Set(passages.map((one) => one.document as Id<string>)),
];

/** What held text earns, as one bound: the grade its owner holds of it, and what each passage it stands in would earn a
 *  leg by itself, the weakest of them. With neither, it can't be told. */
function textEarns(state: State, passages: readonly CitedPassage[], kind: BoundKind, grade: Grade | null): C.Earning {
  const stands = passages.flatMap((one) => passageEarns(state, one));
  const own = grade?.letter ?? null;
  const letters: readonly (GradeLetter | null)[] = own === null ? stands : [...stands, own];
  const letter = letters.length === 0 || letters.includes(null) ? null : (letters as GradeLetter[]).reduce(weaker);
  return earning([{ kind, letter }]);
}

/** The letters that bound a passage which nobody need have made content: as `slice/content` tells them where it is, a
 *  member's attestation of its text among them; else by the capture of its document and how its text was read there. */
// canon:nvqmnn — Each step of derivation can only weaken a grade
function passageEarns(state: State, { document, extent }: CitedPassage): readonly (GradeLetter | null)[] {
  const { given, whole } = state;
  const captured = orNull(gradeOf(given.capturing, whole, document as Id<string>))?.letter ?? null;
  const read = orNull(citedFacts(given.text, document as Id<string>));
  if (read === null) return [captured, null];
  const place = extent as Extent;
  // A picture whose words were read has a reading of its own.
  const picture = read.pictures.find((one) => extentRelation(one.place, place) === "same");
  const chain = picture?.chain ?? read.chain;
  const address = contentAddress(read.capture, place, chain && canonicalChain(chain), sha256);
  const [earned] = earnedBy(given.contents, whole, [{ document, address }]);
  if (earned != null) return earned.capture.map((one) => one.letter);
  return [captured, chain === null ? null : derivationCap(chain, place).letter];
}

/** What an occurrence rests on besides, where its duty states limits: the amounts held of its event and the limits they
 *  are compared with, by the letters that bound each, how its figure was read and its document's capture; the documents
 *  they stand in, and whether those are all known. That it can't be told whether the event lies within the limits is a
 *  letter that can't be told. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:nvqmnn — Each step of derivation can only weaken a grade
function amountsRead(
  { given, whole }: State,
  { obligation }: Extract<Now, { readonly kind: "occurrence" }>,
  occurrence: Extract<OccurrenceNow, { readonly occurrence: unknown }>,
): {
  readonly letters: readonly (GradeLetter | null)[];
  readonly documents: readonly Id<string>[];
  readonly placed: boolean;
} {
  const lies = occurrence.occurrence.derivation.heldAgainst?.lies;
  if (lies === undefined) return { letters: [], documents: [], placed: true };
  const trigger = obligation?.fields.trigger;
  const { from = null, upTo = null } = (trigger?.kind === "event" && trigger.onlyWhere) || {};
  const limits = [from, upTo].flatMap((one) => (one === null ? [] : [one.limit]));
  const letters: (GradeLetter | null)[] = lies === "undetermined" ? [null] : [];
  const documents = new Set<Id<string>>();
  let placed = true;
  // A fact read from another rests on that one, whose passage it is.
  const facts = new Set<MoneyFactId>([...amountsOf(occurrence), ...limits]);
  for (const id of facts) {
    const fact = orNull(factOf(given.money, whole, id));
    letters.push(fact?.grade.reading.letter ?? null);
    if (fact !== null && "fact" in fact.source) facts.add(fact.source.fact);
    else if (fact !== null && "passage" in fact.source) {
      const document = fact.source.passage.document as Id<string>;
      documents.add(document);
      letters.push(orNull(gradeOf(given.capturing, whole, document as Id<"INFO">))?.letter ?? null);
    } else placed = false;
  }
  return { letters, documents: [...documents], placed };
}

async function occurrenceRead(
  look: Look,
  target: Extract<LegTarget, { readonly kind: "occurrence" }>,
): Promise<NonNullable<OccurrenceNow>> {
  const { obligation, occurrence } = target;
  const read = await occurrenceAt(look.state.given.obligations, look.state.whole, {
    obligation,
    occurrence,
    asOf: look.state.second(),
  });
  if (read.ok) return read.value;
  if (read.code === "date_malformed") throw new TypeError("question-reading: the present was refused as an instant");
  if (read.code === "occurrence_unread") return "unread";
  return "outside" in read && read.outside !== undefined ? read.outside : "unknown";
}

// ---- a passage's connection to what the question is about ----

const MENTIONS = 500;

/** What a passage's connection to the question was earned through: for each subject, what it gave. The strongest
 *  established is the edge's bound; with none established, one that can't be told leaves it untold. */
// canon:1y83f5 — A portion's connection grade is answered from the mention inside it
// canon:1v4qxp — A citation of a portion refers only to that portion, and earns only from what is in it
async function throughSubjects(
  look: Look,
  piece: Content,
  about: readonly Subject[],
): Promise<Pick<Earns, "connection" | "through" | "rows" | "mentionsWent">> {
  const through: C.ConnectedThrough[] = [];
  const mentionsWent: string[] = [];
  for (const subject of about)
    through.push(
      "entity" in subject
        ? byMention(look.state, piece, subject)
        : await byConnection(look, piece, subject, mentionsWent),
    );
  const best = through.flatMap((one) => (one.why === "established" && one.letter ? [one.letter] : []));
  const connection =
    best.length > 0
      ? earning([{ kind: "edge", letter: best.reduce((one, other) => (stronger(other, one) ? other : one)) }])
      : through.some((one) => one.why === "undetermined")
        ? untold("edge")
        : NONE;
  const rows = through.flatMap((one) =>
    one.why === "established" && "document" in one.subject ? [one.subject.document] : [],
  );
  return { connection, through, rows, mentionsWent };
}

/** By a mention inside the passage. Each mention stands on its own, so none is chosen: one that lies in the passage
 *  connects it, and the passage is outside only where every mention has a place and none is in it. */
// canon:6vkgsg — Where the mention cannot be placed or the machine would choose among several, the portion's connection grade is undetermined
function byMention(
  state: State,
  piece: Content,
  subject: Extract<Subject, { readonly entity: unknown }>,
): C.ConnectedThrough {
  const told = (why: C.ConnectedThrough["why"], letter: GradeLetter | null = null): C.ConnectedThrough => ({
    subject,
    by: "mention",
    letter,
    why,
  });
  if (parseId(OBSERVATION_ID, piece.document).ok) return told("none_held");
  const read = orNull(mentionsOf(state.given.entities, state.whole, piece.document, subject.entity, MENTIONS, "now"));
  if (read === null || read.mentions.length === 0) return told("none_held");
  let untoldOne = read.more;
  // The strongest comes first, so the first inside is the strongest inside.
  for (const mention of read.mentions) {
    const relation = extentRelation(piece.place, mention.reference.passage.extent as Extent);
    if (relation === "same" || relation === "narrower") {
      if (mention.grade.letter !== null) return told("established", mention.grade.letter);
      untoldOne = true;
    } else if (relation !== "disjoint") untoldOne = true;
  }
  return told(untoldOne ? "undetermined" : "outside_the_passage");
}

/** By a connection of the passage's document to a document the question is about, as it counts for this passage. A
 *  passage of that very document needs none: the one capture holds both ends. To `went` is added each by whose mentions
 *  something went. */
// canon:4c74gj — A connection's grade states how it was established, and nothing else
// canon:4r3bz2 — A connection's grade is the one the record earns from how it was established
async function byConnection(
  look: Look,
  piece: Content,
  subject: Extract<Subject, { readonly document: unknown }>,
  went: string[],
): Promise<C.ConnectedThrough> {
  const { given, whole } = look.state;
  const told = (why: C.ConnectedThrough["why"], letter: GradeLetter | null = null): C.ConnectedThrough => ({
    subject,
    by: "connection",
    letter,
    why,
  });
  if (piece.document === subject.document) return told("established", "A");
  const all = look.connections.get(piece.document) ?? (await connectionsRead(look.state, piece.document));
  look.connections.set(piece.document, all);
  const { found, allFound } = all;
  let best: GradeLetter | null = null;
  let outside = false;
  let untoldOne = !allFound;
  for (const one of found.filter(({ from, to }) => from === subject.document || to === subject.document)) {
    const earns = orNull(await portionEarns(given.contents, whole, piece, one.id));
    if (earns !== null && earns.removed.length > 0) went.push(one.id);
    if (earns?.state === "outside") outside = true;
    else if (earns?.state !== "within" || earns.grade.letter === null) untoldOne = true;
    else if (best === null || stronger(earns.grade.letter, best)) best = earns.grade.letter;
  }
  if (best !== null) return told("established", best);
  return told(untoldOne ? "undetermined" : outside ? "outside_the_passage" : "none_held");
}
/** The most connections one page of ties' answers. */
const CONNECTIONS = 5000;
/** Every connection of a document, and whether none was left out: a derivation that was cut may have left out any. A
 *  document that is held no longer has none. */
async function connectionsRead(
  state: State,
  node: Id<string>,
): Promise<{ readonly found: readonly Connection[]; readonly allFound: boolean; readonly went: boolean }> {
  const found: Connection[] = [];
  let allFound = true;
  let went = false;
  for (let after: string | null = null; ; ) {
    const read = await call(state.given.ops, state.whole, connectionsOf, { of: node, after, limit: CONNECTIONS });
    if (!read.ok && read.code === "end_unknown") return { found: [], allFound: true, went };
    const page: Page<Connection> & { readonly truncated: boolean; readonly removed: readonly unknown[] } = must(
      read,
      "a document's connections",
    );
    // The first page alone tells of any.
    went ||= page.removed.length > 0;
    found.push(...page.items);
    allFound &&= !page.truncated;
    if (page.next === null) return { found, allFound, went };
    after = page.next;
  }
}
