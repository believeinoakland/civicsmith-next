// The bundles a project's work is held in: read whole, under this package's own sight, once it was judged who is asking;
// and written by one act at a time. A bundle's document holds its state and its edges; the acts stand in files beside
// it, and the words each act wrote in a table of their own (`words.ts`).
import {
  canonicalJson,
  type FrontMatterFields,
  type Id,
  type Instant,
  type Outcome,
  writeDocument,
} from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type BundleView,
  type EdgeKind,
  type EdgeStatus,
  type GivenFile,
  heldAndVisible,
  promote,
  readBundle,
  readOwnFile,
  type Writer,
} from "@civicsmith/kernel-record";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { AccountKind, Act, Doing, TextPart, Texts } from "./acts.ts";
import { edgesOf, stateOf } from "./edges.ts";
import { type BookKind, HEADING, TYPES } from "./ids.ts";
import { FILE_BYTES } from "./limits.ts";
import { PACKAGE_NAME } from "./names.ts";
import { must } from "./outcome.ts";
import { runIn, type Shelf } from "./state.ts";
import { HELD } from "./tables.ts";
import { idOf, json, plain, textOrNull } from "./values.ts";
import { keepWords } from "./words.ts";

export type Book = {
  readonly kind: BookKind;
  readonly id: Id<string>;
  readonly view: BundleView;
  readonly acts: readonly Act[];
};

const fileAt = (n: number): string => `acts-${String(n).padStart(4, "0")}.json`;
const isActs = (path: string): boolean => path.startsWith("acts-");

/** A bundle of the project's by its id. */
export function readBook(shelf: Shelf, kind: BookKind, id: Id<string>): Book {
  const view = must(readBundle(shelf.record, shelf.whole, id), "the reading of a project's bundle");
  const files = view.files
    .map(({ path }) => path)
    .filter(isActs)
    .sort();
  const acts = files.flatMap((path) =>
    json<readonly Act[]>(must(readOwnFile(shelf.record, shelf.whole, id, path), "the reading of a bundle's acts").text),
  );
  return { kind, id, view, acts };
}

const heldRows = (shelf: Shelf, kind: BookKind): readonly Row[] =>
  shelf.rows(sql`SELECT bundle FROM ${HELD} WHERE project = ${shelf.project} AND kind = ${kind} ORDER BY n`);

/** The project's bundles of a kind, in the order they were made. */
export const booksOf = (shelf: Shelf, kind: BookKind): readonly Book[] =>
  heldRows(shelf, kind).map(({ bundle }) => readBook(shelf, kind, idOf(bundle)));

/** The one bundle of a kind that a project has once, or `null`. */
export const bookOf = (shelf: Shelf, kind: "work" | "selection"): Book | null => booksOf(shelf, kind)[0] ?? null;

/** What the project holds on a question, `null` where it never drew on it. */
export function stanceBook(shelf: Shelf, question: string): Book | null {
  const row = shelf.row(
    sql`SELECT bundle FROM ${HELD} WHERE project = ${shelf.project} AND kind = 'stance' AND question = ${question}`,
  );
  return row === null ? null : readBook(shelf, "stance", idOf(row.bundle));
}
/** A bundle of the kind named that the project holds, `null` for any other id. */
export function bookNamed(shelf: Shelf, kind: BookKind, id: string): Book | null {
  const row = shelf.row(
    sql`SELECT bundle FROM ${HELD} WHERE project = ${shelf.project} AND kind = ${kind} AND bundle = ${id}`,
  );
  return row === null ? null : readBook(shelf, kind, idOf(id));
}
/** The accounts of the kinds named, in the order they were kept, without opening any other. */
export const accountBooks = (shelf: Shelf, kinds: readonly AccountKind[]): readonly Book[] =>
  shelf
    .rows(sql`SELECT bundle, is_a FROM ${HELD} WHERE project = ${shelf.project} AND kind = 'account' ORDER BY n`)
    .filter(({ is_a }) => kinds.includes(textOrNull<AccountKind>(is_a) as AccountKind))
    .map(({ bundle }) => readBook(shelf, "account", idOf(bundle)));

// ---- writing ----

const inline = (path: string, text: string): GivenFile => ({ held: "inline", path, text, sha256: null });

/** The acts as files, each act whole. One added leaves every file but the last as it was. */
function filesOf(acts: readonly Act[]): readonly GivenFile[] {
  const files: string[][] = [[]];
  let size = 0;
  for (const act of acts) {
    const text = canonicalJson(plain(act));
    const last = files.at(-1) as string[];
    if (last.length > 0 && size + text.length > FILE_BYTES) {
      files.push([text]);
      size = text.length;
    } else {
      last.push(text);
      size += text.length;
    }
  }
  return files.map((texts, n) => inline(fileAt(n), `[${texts.join(",")}]`));
}

type EdgeWritten = {
  readonly kind: EdgeKind;
  readonly target: string;
  readonly status: EdgeStatus;
  readonly note: string;
};
type Fields = Parameters<typeof writeDocument>[0];

/** What the record is given as the reason of a move. The record keeps it for good, so why a member did it stands with
 *  the act's words, where it can be expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
const REASON_HELD = "reason_with_the_act";

/** The edges a bundle is to hold: each to something the record holds and the caller sees, or that it held before. */
// canon:cqpe2q — A cascade flags every direct dependent
function edgesFor(shelf: Shelf, ctx: CallContext, kind: BookKind, before: BundleView | null, acts: readonly Act[]) {
  const carried = new Set((before?.edges ?? []).map((edge) => `${edge.kind} ${edge.target}`));
  const isCarried = (kind: EdgeKind, target: string): boolean => carried.has(`${kind} ${target}`);
  const edges = edgesOf(shelf.state.edges, kind, acts).filter(
    (edge) => isCarried(edge.kind, edge.target) || heldAndVisible(shelf.record, ctx, idOf(edge.target)).ok,
  );
  return { edges, isCarried };
}

function documentOf(
  shelf: Shelf,
  kind: BookKind,
  before: BundleView | null,
  acts: readonly Act[],
  references: readonly EdgeWritten[],
  by: string,
  at: Instant,
): string {
  const { name } = TYPES[kind];
  const state = stateOf(kind, acts);
  const fields = (before?.fields ?? {
    id: `${TYPES[kind].kind.prefix}-0000`,
    object_type: name,
    schema: `${name}@1`,
    title: name,
    current_state: state,
    prior_state: null,
    created: at,
    last_updated: at,
    produced_by: PACKAGE_NAME,
    group: null,
    references: [],
    state_history: [],
    annotations_open: 0,
    reeval_pending: false,
    visuals: [],
  }) as FrontMatterFields;
  const from = before?.state ?? state;
  const history = Array.isArray(fields.state_history) ? fields.state_history : [];
  const moved =
    from === state
      ? {}
      : {
          current_state: state,
          prior_state: from,
          state_history: [...history, { at, from, to: state, by, reason: REASON_HELD }],
        };
  return writeDocument(
    { ...fields, references, ...moved } as unknown as Fields,
    `${HEADING}\n\nThe acts are in the files beside this one, and the words in this copy's own tables.\n`,
  );
}

/** Which bundle an act is to be written in: one there is, or a new one of a kind. */
export type Into =
  Book | { readonly kind: BookKind; readonly is?: AccountKind | null; readonly question?: string | null };

/** Writes one act in its bundle, with the texts it wrote and what the feed is told of it, and answers the bundle as it
 *  then stands. A write over another version than the one read is a defect: nothing is awaited between the two. */
// canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
export function keepAct(
  shelf: Shelf,
  tx: Transaction,
  ctx: CallContext,
  into: Into,
  doing: Doing,
  texts: Texts = {},
  told: { readonly did: C.ProjectChanged["did"]; readonly question?: string | null } | null = null,
): { readonly book: Book; readonly act: C.ActId } {
  const { state, project } = shelf;
  const before = "id" in into ? into : null;
  const at = state.instant();
  const act = state.newAct();
  const written = Object.entries(texts).filter(([, text]) => text !== null && text !== undefined);
  const made = {
    ...doing,
    act,
    by: ctx.caller,
    at,
    texts: Object.fromEntries(written.map(([part, text]) => [part, text?.drafted ?? null])),
  } as Act;
  const acts = [...(before?.acts ?? []), made];
  const { id } = write(shelf, tx, ctx, into.kind, before?.view ?? null, acts);
  if (before === null) {
    const [last] = runIn(tx, sql`SELECT max(n) AS n FROM ${HELD} WHERE project = ${project}`);
    const { is = null, question = null } = into as Exclude<Into, Book>;
    runIn(
      tx,
      sql`INSERT INTO ${HELD} (project, bundle, kind, is_a, question, n) VALUES (${project}, ${id}, ${into.kind}, ${is}, ${question}, ${Number(last?.n ?? 0) + 1})`,
    );
  }
  for (const [part, text] of written) if (text) keepWords(shelf, tx, id, made, part as TextPart, text);
  if (told !== null) shelf.tell(tx, ctx.caller, at, told.did, { question: told.question ?? null, act });
  return { book: readBook(shelf, into.kind, id), act };
}

function write(
  shelf: Shelf,
  tx: Transaction,
  ctx: CallContext,
  kind: BookKind,
  before: BundleView | null,
  acts: readonly Act[],
): { readonly id: Id<string> } {
  const { state } = shelf;
  const { edges, isCarried } = edgesFor(shelf, ctx, kind, before, acts);
  const attempt = (references: readonly EdgeWritten[]) =>
    promote(shelf.record, tx, ctx, {
      target:
        before === null
          ? { create: TYPES[kind].name, year: new Date(state.now()).getUTCFullYear(), slug: null }
          : { bundle: before.id, base: before.version },
      writer: { writer: "authored" },
      files: [
        inline("bundle.md", documentOf(shelf, kind, before, acts, references, ctx.caller, state.instant())),
        ...filesOf(acts),
      ],
      resolves: [],
    });
  let landed = attempt(edges);
  // What is retired is cited by nothing new; a severed edge still hears of what becomes of it.
  if (!landed.ok && landed.code === "checks_failed")
    landed = attempt(edges.map((edge) => (isCarried(edge.kind, edge.target) ? edge : { ...edge, status: "severed" })));
  if (!landed.ok) {
    const findings = landed.findings?.map(({ code }) => code).join(" ") ?? "";
    throw new TypeError(`projects: the record refused a ${kind} (${landed.code} ${findings})`);
  }
  if (landed.value.landed !== "promoted") throw new TypeError(`projects: the revision of a ${kind} diverged`);
  return { id: landed.value.bundle };
}

/** Says on a bundle that words of it are gone, so that whoever keeps an index of its text reads it again. */
export function noteForgotten(shelf: Shelf, tx: Transaction, ctx: CallContext, book: Book, writer: Writer): void {
  const { view } = book;
  const files = view.files.map(({ path }) =>
    inline(
      path,
      path === "bundle.md"
        ? writeDocument(
            { ...view.fields, words_gone: Number(view.fields.words_gone ?? 0) + 1 } as unknown as Fields,
            view.body,
          )
        : must(readOwnFile(shelf.record, shelf.whole, view.id, path), "the reading of a bundle's acts").text,
    ),
  );
  const landed: Outcome<{ readonly landed: string }, string> = promote(shelf.record, tx, ctx, {
    target: { bundle: view.id, base: view.version },
    writer,
    files,
    resolves: [],
  });
  if (must(landed, "the note that words are gone").landed !== "promoted")
    throw new TypeError("projects: the note that words are gone diverged");
}
