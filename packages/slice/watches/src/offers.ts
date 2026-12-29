// What whoever holds limited material is told: on which questions of discoverable projects it bears, each with those
// projects, and the way to share it. It is worked out as the holder reads it, by what their own call may see, and
// nothing of it is written anywhere.
import type { InformationId } from "@civicsmith/intake-capture";
import { heldToShare, type PieceToShare, shareWithProjects } from "@civicsmith/intake-withholding";
import { projectStanding } from "@civicsmith/kernel-authority";
import { compareInstants, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { Item, ItemProducerSpec, ItemSubject } from "@civicsmith/kernel-notice";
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
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import { type Asking, tellingOf } from "./bearing.ts";
import { LIMITED_BEARS } from "./declare.ts";
import { documentSubjects } from "./marked.ts";
import { type NamedHere, namedIn } from "./named.ts";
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
/** That one piece bears on a question: the projects that could be shared with; the document of the piece by which it is
 *  told, by a name of an entity that stands there, or by a leg, for which `name` is `null`; and since when that stands. */
type Bearing = {
  readonly question: QuestionListed;
  readonly projects: readonly [Project, ...Project[]];
  readonly lead: InformationId;
  readonly name: string | null;
  readonly since: Instant;
};

/** One reading of what a member holds, however many pages it takes: each thing is asked of its owner once, but whether a
 *  project is hidden, which is asked each time. */
class Offers {
  readonly #state: State;
  readonly #ctx: CallContext;
  readonly #names = new Map<string, string | null>();
  readonly #asked = new Map<EntityId, readonly QuestionListed[]>();
  constructor(state: State, ctx: CallContext) {
    this.#state = state;
    this.#ctx = ctx;
  }

  /** The questions about any of these entities, by their ids. */
  async #about(entities: readonly EntityId[]): Promise<ReadonlyMap<string, QuestionListed>> {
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

  /** The questions a leg of which still rests on one of these documents, as far as the call may see, with those
   *  documents. */
  async #citing(documents: readonly InformationId[]): Promise<ReadonlyMap<string, readonly InformationId[]>> {
    const { ops } = this.#state.given;
    const found = new Map<string, InformationId[]>();
    for (const document of documents) {
      const legs = await whole((after) =>
        call(ops, this.#ctx, restingOn, { on: document, after, limit: INQUIRY_PAGE_MAX }),
      );
      for (const question of new Set(legs.filter(({ live }) => live).map((leg) => String(leg.question))))
        found.set(question, [...(found.get(question) ?? []), document]);
    }
    return found;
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

  #asking({ about }: Pick<QuestionListed, "about">): Asking {
    return about.flatMap((one): Asking => {
      if (!("entity" in one)) return [{ entity: null, kind: "document" }];
      const read = entityOf(this.#state.given.entities, this.#ctx, one.entity);
      return read.ok ? [{ entity: read.value.id, kind: read.value.kind }] : [];
    });
  }

  /** What one piece bears on, by the ids of the questions, which come after the one given. */
  async of(piece: PieceToShare, after: string): Promise<readonly Bearing[]> {
    const documents = piece.goes.map(({ document }) => document);
    const named = namedIn(this.#state, documents);
    const about = await this.#about([...new Set(named.map(({ entity }) => entity))]);
    const citing = await this.#citing(documents);
    const found: Bearing[] = [];
    for (const id of [...new Set([...about.keys(), ...citing.keys()])].filter((id) => id > after).sort()) {
      const question = about.get(id) ?? (await this.#question(id));
      if (question === null) continue;
      const telling = tellingOf(this.#asking(question));
      const names = named
        .filter(({ entity }) => telling.includes(entity))
        .sort((a, b) => telling.indexOf(a.entity) - telling.indexOf(b.entity));
      const one = await this.#bearing(piece, question, names, citing.get(id) ?? []);
      if (one !== null) found.push(one);
    }
    return found;
  }
  async #question(question: string): Promise<QuestionListed | null> {
    const read = await call(this.#state.given.ops, this.#ctx, readQuestion, { question });
    return read.ok && ASKED.includes(read.value.state) ? read.value : null;
  }

  async #bearing(
    piece: PieceToShare,
    question: QuestionListed,
    names: readonly NamedHere[],
    cited: readonly InformationId[],
  ): Promise<Bearing | null> {
    const [document = names[0]?.document] = cited;
    if (document === undefined) return null;
    const bearing = new Set([...cited, ...names.map((one) => one.document)]);
    const limits = piece.goes.filter((one) => bearing.has(one.document));
    const drawing = await whole((after) =>
      call(this.#state.given.ops, this.#ctx, drawingsOf, {
        question: question.question,
        after,
        limit: INQUIRY_PAGE_MAX,
      }),
    );
    // Whether a project is at work or has concluded isn't asked: that would tell its state.
    const lacking = drawing.filter(({ project }) => limits.some(({ limitedTo }) => !limitedTo.includes(project)));
    const told: Project[] = [];
    for (const { project } of lacking) told.push(...[await this.#project(project)].filter((one) => one !== null));
    const [first, ...more] = told;
    if (first === undefined) return null;
    const isCited = cited.length > 0;
    const known = isCited ? piece.at : (names[0]?.since ?? piece.at);
    return {
      question,
      projects: [first, ...more],
      lead: document,
      name: isCited ? null : (names[0]?.name ?? null),
      since: compareInstants(known, question.at) > 0 ? known : question.at,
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
  const found = piece === undefined ? [] : await new Offers(state, ctx).of(piece, "");
  return accept(
    found.map(({ question, projects }) => ({ question: question.question, words: question.words, projects })),
  );
}

// ---- the item ----

/** The item of one question. The projects are named in its words: `kernel/notice` lets an item refer to none but those
 *  the call sees in full, and the holder may be in none of these, though anybody may learn of them. */
// canon:yhdy2t — One check across many instances is one item with many instances
// canon:aw74y2 — A discoverable project shows its existence and name, and accepts requests
function itemOf(
  state: State,
  ctx: CallContext,
  piece: PieceToShare,
  { question, projects, lead, name, since }: Bearing,
): Item<C.LimitedBearsCode> | null {
  const [subject] = documentSubjects(state, ctx, [piece.document]);
  const [read] = documentSubjects(state, ctx, [lead]);
  if (subject === undefined || read === undefined) return null;
  const asks = { kind: "question", id: question.question } as const;
  const refOf = ({ kind, id }: ItemSubject) => ({ kind, id });
  const values = { question: question.words, projects: projects.map((one) => one.name).join(", ") };
  return {
    kind: LIMITED_BEARS,
    key: `${piece.document}:${question.question}`,
    subject,
    instances: [],
    case: asks,
    summary: { code: "bears_on", values },
    detail: name === null ? { code: "cited_there", values: {} } : { code: "named_there", values: { name } },
    basis: { rests: [refOf(subject), ...(read.id === subject.id ? [] : [refOf(read)]), asks], derivation: null },
    door: [{ op: shareWithProjects, on: refOf(subject) }],
    options: [],
    raised: { at: since },
    deadline: null,
    addressed: [{ to: "member", member: ctx.caller }],
  };
}

/** How many pieces one page looks through, however few of them bear on anything. */
const PIECES_AT_ONCE = 50;
/** What a call began to read, for its further pages: it is read whole at the first alone. */
type Reading = { readonly pieces: readonly PieceToShare[]; readonly offers: Offers };
/** What stands after every question's id: the place of a piece that was looked through whole. */
const PASSED = "~";
const byText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Tells each member of the limited material they hold. A place in it names a piece and a question that the member was
 *  told of, or the piece alone. */
// canon:173kb6 — Whoever holds material limited to some projects is told of each discoverable project whose question it bears on, and can share it with those they pick
// canon:m3nb22 — A count is a disclosure
export const limitedBears = (state: State): ItemProducerSpec => {
  const begun = new WeakMap<CallContext, Reading>();
  const readingOf = (ctx: CallContext, after: string | null): Reading => {
    const known = after === null ? undefined : begun.get(ctx);
    if (known !== undefined) return known;
    const pieces = heldToShare(state.given.withholding, ctx).toSorted((a, b) => byText(a.document, b.document));
    const reading = { pieces, offers: new Offers(state, ctx) };
    begun.set(ctx, reading);
    return reading;
  };
  return {
    name: LIMITED_BEARS.description.name,
    raises: [LIMITED_BEARS],
    read: async (ctx, after, limit) => {
      if (sessionRefused(ctx) !== null) return accept({ items: [], next: null });
      const [document = "", question, more] = after?.split(" ") ?? ["", ""];
      if (question === undefined || more !== undefined) return refuse("position_malformed" as string as ForeignCode);
      const { pieces: all, offers } = readingOf(ctx, after);
      const pieces = all.filter((piece) => piece.document >= document);
      const items: Item[] = [];
      for (const [at, piece] of pieces.slice(0, PIECES_AT_ONCE).entries()) {
        const found = await offers.of(piece, piece.document === document ? question : "");
        const taken = found.slice(0, limit - items.length);
        items.push(...taken.map((one) => itemOf(state, ctx, piece, one)).filter((item) => item !== null));
        const isLast = at === pieces.length - 1;
        if (taken.length < found.length || (items.length === limit && !isLast)) {
          const next = taken.length === found.length ? PASSED : (taken.at(-1)?.question.question ?? PASSED);
          return accept({ items, next: `${piece.document} ${next}` });
        }
      }
      const last = pieces.length > PIECES_AT_ONCE ? pieces[PIECES_AT_ONCE - 1] : undefined;
      return accept({ items, next: last === undefined ? null : `${last.document} ${PASSED}` });
    },
  };
};
