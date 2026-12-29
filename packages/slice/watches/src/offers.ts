// What whoever holds limited material is told: on which questions of discoverable projects it bears, each with those
// projects, and the way to share it. It is worked out as the holder reads it, by what their own call may see, and
// nothing of it is written anywhere.
import type { InformationId } from "@civicsmith/intake-capture";
import { heldToShare, type PieceToShare, shareWithProjects } from "@civicsmith/intake-withholding";
import { projectStanding } from "@civicsmith/kernel-authority";
import { compareInstants, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { Item, ItemProducerSpec } from "@civicsmith/kernel-notice";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import {
  drawingsOf,
  INQUIRY_PAGE_MAX,
  type InquiryPage,
  NAMING_MAX,
  type QuestionListed,
  questions,
  questionsNaming,
  readQuestion,
  restingOn,
} from "@civicsmith/slice-question-reading";
import { type Entity, type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Asking, type Judged, tellingOf, wayOf } from "./bearing.ts";
import { type ReadNow, readNow } from "./beside.ts";
import { LIMITED_BEARS } from "./declare.ts";
import { documentSubjects } from "./marked.ts";
import { entitiesNamed, type NamedHere, namesOf } from "./named.ts";
import { type State, sessionRefused } from "./state.ts";
import { accept, must, refuse } from "./values.ts";

/** Everything of a list that is answered a page at a time. */
async function whole<T>(
  read: (
    after: string | null,
  ) => Promise<{ readonly ok: true; readonly value: InquiryPage<T> } | { readonly ok: false }>,
): Promise<readonly T[]> {
  const all: T[] = [];
  let after: string | null = null;
  do {
    const page = await read(after);
    if (!page.ok) return all;
    all.push(...page.value.items);
    after = page.value.next;
  } while (after !== null);
  return all;
}

/** The questions that somebody asks: what was only raised, set aside or divided is asked by nobody. */
const ASKED: readonly QuestionListed["state"][] = ["open", "concluded"];

type Project = C.LimitedBearing["projects"][number];
/** A question that pieces of the material bear on: those that some project told lacks, in the order they came in; the
 *  projects told, each lacking one of them at least; by what each bears on it (`wayOf`); the names by which those are
 *  told that bear by name; why the first of those that an AI read does, as it said; and since when the first bears on
 *  it. */
type Bearing = {
  readonly question: QuestionListed;
  readonly projects: readonly [Project, ...Project[]];
  readonly pieces: readonly PieceToShare[];
  readonly ways: ReadonlySet<Way>;
  readonly names: readonly string[];
  readonly why: string | null;
  readonly since: Instant;
};

type Way = NonNullable<ReturnType<typeof wayOf>>;
/** What tells more goes before what tells less. */
const WAYS: readonly Way[] = ["cited", "read", "named"];

const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** One reading of some pieces that a member holds, however many pages it takes: each thing is asked of its owner once,
 *  but whether a project is hidden, which is asked each time. */
export class Offers {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #pieces: readonly PieceToShare[];
  /** Every document of the pieces, each with the place of its piece. */
  readonly #documents: ReadonlyMap<string, number>;
  readonly #names = new Map<string, string | null>();
  readonly #governments = new Map<EntityId, boolean>();
  readonly #asked = new Map<EntityId, readonly QuestionListed[]>();
  readonly #cited = new Map<string, InformationId[]>();
  /** What an AI judged of each document of which something stands. */
  readonly #read: ReadonlyMap<string, ReadNow>;
  #about: ReadonlyMap<string, QuestionListed> | null = null;
  /** How many documents the legs on them were read of. */
  through = 0;
  constructor(state: State, ctx: CallContext, pieces: readonly PieceToShare[]) {
    this.#state = state;
    this.#ctx = ctx;
    this.#pieces = pieces;
    this.#documents = new Map(pieces.flatMap(({ goes }, at) => goes.map(({ document }) => [document, at])));
    this.#read = new Map(
      pieces
        .flatMap(({ goes }) => goes)
        .flatMap(({ document, limitedTo }) => {
          const read = readNow(state, ctx.caller, document, limitedTo);
          return read === null ? [] : [[document, read] as const];
        }),
    );
  }
  get isRead(): boolean {
    return this.through === this.#documents.size;
  }

  /** The questions about any of these entities, by their ids. */
  async #askedOf(entities: readonly EntityId[]): Promise<ReadonlyMap<string, QuestionListed>> {
    const { ops } = this.#state.given;
    const unread = entities.filter((entity) => !this.#asked.has(entity));
    for (let from = 0; from < unread.length; from += NAMING_MAX) {
      const some = unread.slice(from, from + NAMING_MAX);
      const counted = must(
        await call(ops, this.#ctx, questionsNaming, { about: some.map((entity) => ({ entity })) }),
        "how many questions are about something",
      );
      for (const [at, entity] of some.entries()) {
        const read = (after: string | null) =>
          call(ops, this.#ctx, questions, {
            states: ASKED,
            about: { entity },
            project: null,
            after,
            limit: INQUIRY_PAGE_MAX,
          });
        this.#asked.set(entity, (counted[at]?.questions ?? 0) > 0 ? await whole<QuestionListed>(read) : []);
      }
    }
    return new Map(entities.flatMap((entity) => this.#asked.get(entity) ?? []).map((one) => [one.question, one]));
  }

  /** Reads which questions have a leg that still rests on the documents, as far as the call may see, up to a number of
   *  documents. */
  async readLegs(most: number): Promise<void> {
    const { ops } = this.#state.given;
    for (const document of [...this.#documents.keys()].slice(this.through, most) as InformationId[]) {
      const legs = await whole((after) =>
        call(ops, this.#ctx, restingOn, { on: document, after, limit: INQUIRY_PAGE_MAX }),
      );
      for (const question of new Set(legs.filter(({ live }) => live).map((leg) => String(leg.question))))
        this.#cited.set(question, [...(this.#cited.get(question) ?? []), document]);
      this.through += 1;
    }
  }

  /** The questions that the pieces may bear on, by their ids, once the legs on every document are read. */
  async questions(): Promise<readonly string[]> {
    this.#about ??= await this.#askedOf(entitiesNamed(this.#state, [...this.#documents.keys()]));
    const read = [...this.#read.values()].flatMap(({ rows }) =>
      rows.filter(({ bears }) => bears !== null).map(({ question }) => question),
    );
    return [...new Set([...this.#about.keys(), ...this.#cited.keys(), ...read])].sort(byText);
  }

  /** What an AI judged of a document beside a question as it stands now. One that is closed, or kept to some projects,
   *  is judged by nobody. */
  #judged(document: string, { question, words, state, limited }: QuestionListed): Judged {
    if (state !== "open" || limited) return null;
    return this.#read.get(document)?.judged(question, words) ?? null;
  }
  /** The names by which each document tells of a question, and the entities that would tell of it, the first the most. */
  async #naming(question: QuestionListed) {
    const telling = tellingOf(await this.#asking(question));
    const named = new Map<string, NamedHere[]>();
    for (const one of namesOf(this.#state, telling))
      if (this.#documents.has(one.document)) named.set(one.document, [...(named.get(one.document) ?? []), one]);
    return { telling, named };
  }
  /** The projects drawing on a question that anybody may learn of. Whether one is at work or has concluded isn't asked:
   *  that would tell its state. */
  async #known(question: string): Promise<readonly Project[]> {
    const drawing = await whole((after) =>
      call(this.#state.given.ops, this.#ctx, drawingsOf, { question, after, limit: INQUIRY_PAGE_MAX }),
    );
    const known: Project[] = [];
    for (const { project } of drawing) known.push(...[await this.#project(project)].filter((one) => one !== null));
    return known;
  }

  /** What an AI judged of one document of the pieces, for its holder: beside each question that is asked still in the
   *  same words, by some project that anybody may learn of. A question that a leg already ties to it is among those it
   *  bears on or in neither list, since of that one the holder is told. */
  async judgedOf(document: InformationId): Promise<{
    readonly read: ReadNow;
    readonly bears: readonly QuestionListed[];
    readonly not: readonly { readonly question: QuestionListed; readonly named: string | null }[];
  } | null> {
    const read = this.#read.get(document);
    if (read === undefined) return null;
    const bears: QuestionListed[] = [];
    const not: { readonly question: QuestionListed; readonly named: string | null }[] = [];
    for (const id of [...new Set(read.rows.map(({ question }) => question))].sort(byText)) {
      const question = await this.#question(id);
      const judged = question === null ? null : this.#judged(document, question);
      if (question === null || judged === null || (await this.#known(id)).length === 0) continue;
      if (judged === "bears") bears.push(question);
      else if (this.#cited.get(id)?.includes(document) !== true) {
        const { telling, named } = await this.#naming(question);
        const names = [...(named.get(document) ?? [])];
        names.sort((a, b) => telling.indexOf(a.entity) - telling.indexOf(b.entity));
        not.push({ question, named: names[0]?.name ?? null });
      }
    }
    return { read, bears, not };
  }

  /** A project that anybody may learn of, by its name; `null` for one that is hidden, one the holder is in too. */
  // canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  async #project(id: Id<string>): Promise<Project | null> {
    const { hidden, ops } = this.#state.given;
    if (hidden(id)?.hidden !== false) return null;
    if (!this.#names.has(id)) {
      const read = await call(ops, this.#ctx, projectStanding, { project: id as never });
      this.#names.set(id, read.ok ? read.value.name : null);
    }
    const name = this.#names.get(id) ?? null;
    return name === null ? null : { project: id, name };
  }

  /** Whether an entity is a government, which none but an institution is. */
  async #isGovernment({ id, kind }: Pick<Entity, "id" | "kind">): Promise<boolean> {
    if (kind !== "institution") return false;
    const known = this.#governments.get(id) ?? (await this.#state.isGovernment?.(this.#ctx, id)) ?? false;
    this.#governments.set(id, known);
    return known;
  }

  async #asking({ about }: Pick<QuestionListed, "about">): Promise<Asking> {
    const all: Asking[number][] = [];
    for (const one of about) {
      const read = "entity" in one ? entityOf(this.#state.given.entities, this.#ctx, one.entity) : null;
      if (read === null) all.push({ entity: null, isGovernment: false });
      else if (read.ok) all.push({ entity: read.value.id, isGovernment: await this.#isGovernment(read.value) });
    }
    return all;
  }

  async #question(question: string): Promise<QuestionListed | null> {
    const read = await call(this.#state.given.ops, this.#ctx, readQuestion, { question });
    return read.ok && ASKED.includes(read.value.state) ? read.value : null;
  }

  /** What bears on a question, and whom it is told of; `null` where nobody that may be told of lacks any of it. */
  async of(id: string): Promise<Bearing | null> {
    const question = this.#about?.get(id) ?? (await this.#question(id));
    if (question === null) return null;
    const { telling, named } = await this.#naming(question);
    const known = await this.#known(id);
    const cited = new Set<string>(this.#cited.get(id));
    const wayFor = (document: InformationId) =>
      wayOf(cited.has(document), this.#judged(document, question), named.has(document));

    const found = this.#pieces.flatMap((piece) => {
      const bearing = piece.goes.flatMap((one) => {
        const way = wayFor(one.document);
        return way === null ? [] : [{ ...one, way }];
      });
      const lacking = known.filter(({ project }) => bearing.some(({ limitedTo }) => !limitedTo.includes(project)));
      const way = WAYS.find((one) => bearing.some((each) => each.way === one));
      if (way === undefined || lacking.length === 0) return [];
      const documents = bearing.filter((one) => one.way === way).map(({ document }) => document);
      const names = way === "named" ? documents.flatMap((document) => named.get(document) ?? []) : [];
      names.sort((a, b) => telling.indexOf(a.entity) - telling.indexOf(b.entity));
      const read = (way === "read" ? documents : [])
        .flatMap((document) => this.#read.get(document)?.of(id, question.words) ?? [])
        .filter(({ bears }) => bears !== null)
        .sort((a, b) => compareInstants(a.at, b.at));
      const since = names[0]?.since ?? read[0]?.at ?? piece.at;
      const why = read.find(({ bears }) => bears?.why != null)?.bears?.why ?? null;
      return [{ piece, lacking, way, name: names[0]?.name ?? null, why, since }];
    });
    const [first, ...more] = known.filter((one) => found.some(({ lacking }) => lacking.includes(one)));
    const [since] = found.map((one) => one.since).sort(compareInstants);
    if (first === undefined || since === undefined) return null;
    return {
      question,
      projects: [first, ...more],
      pieces: found.map(({ piece }) => piece),
      ways: new Set(found.map(({ way }) => way)),
      names: [...new Set(found.flatMap(({ name }) => name ?? []))],
      why: found.length === 1 ? (found[0]?.why ?? null) : null,
      since: compareInstants(since, question.at) > 0 ? since : question.at,
    };
  }
}

export async function bearingsRun(
  state: State,
  ctx: CallContext,
  { document }: { readonly document: string },
): Promise<Outcome<readonly C.LimitedBearing[], "not_a_session">> {
  const refused = sessionRefused(ctx);
  if (refused !== null) return refuse(refused);
  const piece = heldToShare(state.given.withholding, ctx).find((one) => one.document === document);
  if (piece === undefined) return accept([]);
  const offers = new Offers(state, ctx, [piece]);
  await offers.readLegs(piece.goes.length);
  const found: C.LimitedBearing[] = [];
  for (const id of await offers.questions()) {
    const one = await offers.of(id);
    if (one !== null)
      found.push({ question: one.question.question, words: one.question.words, projects: one.projects });
  }
  return accept(found);
}

// ---- the item ----

/** The most pieces one item lists, no more than a screen names one by one; of more, it says how many there are. */
const PIECES_SHOWN = 10;

/** By what the pieces bear on the question. What an AI said is told where there is one piece; of several, the page of
 *  each says it. */
const detailOf = ({ ways, names, why }: Bearing): Item<C.LimitedBearsCode>["detail"] => {
  if (!ways.has("read")) {
    if (!ways.has("named")) return { code: "cited_there", values: {} };
    return { code: ways.has("cited") ? "both_there" : "named_there", values: { names: names.join(", ") } };
  }
  if (ways.size > 1) return { code: "several_ways", values: {} };
  return why === null ? { code: "read_there_unsaid", values: {} } : { code: "read_there", values: { why } };
};

/** The item of one question, about the question, so that whoever mutes it has muted the question. The projects are named
 *  in its words: `kernel/notice` lets an item refer to none but those the call sees in full, and the holder may be in
 *  none of these, though anybody may learn of them. */
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
function itemOf(state: State, ctx: CallContext, bearing: Bearing): Item<C.LimitedBearsCode> | null {
  const { question, projects, pieces, since } = bearing;
  const listed = pieces.slice(0, PIECES_SHOWN).map(({ document }) => document);
  const instances = documentSubjects(state, ctx, listed);
  const [first, ...others] = instances.map(({ kind, id }) => ({ op: shareWithProjects, on: { kind, id } }));
  if (first === undefined) return null;
  const asks = { kind: "question", id: question.question } as const;
  const values = { question: question.words, projects: projects.map((one) => one.name).join(", ") };
  return {
    kind: LIMITED_BEARS,
    key: question.question,
    subject: { ...asks, title: question.words },
    instances,
    case: asks,
    summary:
      pieces.length > PIECES_SHOWN
        ? { code: "bears_on_first", values: { ...values, count: pieces.length, bound: PIECES_SHOWN } }
        : { code: "bears_on", values },
    detail: detailOf(bearing),
    basis: { rests: [...instances.map(({ kind, id }) => ({ kind, id })), asks], derivation: null },
    door: [first, ...others],
    options: [],
    raised: { at: since },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** How many documents one page reads the legs on, and how many questions one page looks through, however few come of
 *  them. */
const DOCUMENTS_AT_ONCE = 500;
const QUESTIONS_AT_ONCE = 50;
/** A place: how many documents the legs were read of, no question being told before that is done; or the last question
 *  looked through. */
const PLACE = /^(?:legs (\d{1,9})|INQ-\S+)$/;

/** Tells each member of the limited material they hold, a question at a time by the ids: each with all its pieces, so
 *  that none is told twice. What a call began to read serves its further pages; where it is gone it is read anew. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
// canon:m3nb22 — A count is a disclosure
export const limitedBears = (state: State): ItemProducerSpec => {
  const begun = new WeakMap<CallContext, Offers>();
  const readingOf = (ctx: CallContext, after: string | null): Offers => {
    const known = after === null ? undefined : begun.get(ctx);
    if (known !== undefined) return known;
    const offers = new Offers(state, ctx, heldToShare(state.given.withholding, ctx));
    begun.set(ctx, offers);
    return offers;
  };
  return {
    name: LIMITED_BEARS.description.name,
    raises: [LIMITED_BEARS],
    read: async (ctx, after, limit) => {
      if (sessionRefused(ctx) !== null) return accept({ items: [], next: null });
      const place = after === null ? null : PLACE.exec(after);
      if (after !== null && place === null) return refuse("position_malformed" as string as ForeignCode);
      const told = place !== null && place[1] === undefined ? place[0] : "";
      const offers = readingOf(ctx, after);
      await offers.readLegs(told === "" ? Number(place?.[1] ?? 0) + DOCUMENTS_AT_ONCE : Number.POSITIVE_INFINITY);
      if (!offers.isRead) return accept({ items: [], next: `legs ${offers.through}` });
      const left = (await offers.questions()).filter((id) => id > told);
      const items: Item[] = [];
      let through = 0;
      for (const id of left.slice(0, QUESTIONS_AT_ONCE)) {
        if (items.length === limit) break;
        through += 1;
        const one = await offers.of(id);
        const item = one === null ? null : itemOf(state, ctx, one);
        if (item !== null) items.push(item);
      }
      return accept({ items, next: through < left.length ? (left[through - 1] ?? null) : null });
    },
  };
};
