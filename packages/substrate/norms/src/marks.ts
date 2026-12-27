// What tells a norm's text again in another file, without a word of it: the digests of the files it lay in, of each
// original that one is a redacted copy of and of the archives that hold it, the digest of its text as read, the
// addresses it was captured from, and, of what a norm whose text isn't known to be free names there, a digest and the
// numbers of some runs of its letters, no two of which have a letter in common (`likeness.ts`). Each is keyed by a
// secret of the package's own before it is kept, so that nobody without it can test a file against them. They are kept
// from the declaring on, so that they are there once the document is expunged, and looked over at every firing, since a
// document may be read anew or come in again. No read answers any of them, nor the secret.
import type { Extent } from "@civicsmith/found-passages";
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import { parseSha256, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Receipt, receiptsOf } from "@civicsmith/kernel-provenance";
import { readBundle } from "@civicsmith/kernel-record";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { DocumentId } from "@civicsmith/substrate-entities";
import type * as C from "../contract.ts";
import {
  chosenOf,
  digestOf,
  lettersOf,
  readBack,
  type Sample,
  type Seal,
  sampleIn,
  sealOf,
  written,
} from "./likeness.ts";
import { heldText, textKept } from "./norms.ts";
import { accept, must, refuse } from "./outcome.ts";
import { isObject, text } from "./shapes.ts";
import { madeAt, NormsState, runIn } from "./state.ts";
import { MARKED_TO, NORM, TEXT_KEY, TEXT_MARK } from "./tables.ts";

const KINDS = ["made", "within", "at", "text"] as const;
/** The marks of a document: `made`, its file and each original that it is a redacted copy of; `within`, the archives that
 *  any of these was cut from; `at`, the addresses they are of; and `text`, its text as read: each keyed (`Key`). */
export type Marks = { readonly [Of in (typeof KINDS)[number]]: ReadonlySet<string> };
type Gathered = { readonly [Of in keyof Marks]: Set<string> };
const none = (): Gathered => ({ made: new Set(), within: new Set(), at: new Set(), text: new Set() });

export const registerTextsRead: typeof C.registerTextsRead = (norms, texts) => {
  const state = NormsState.of(norms);
  if (state.texts !== null || state.served) return refuse("slot_closed");
  state.texts = texts;
  return accept(true);
};

// ---- the secret they are keyed by ----

/** What marks are made with: a mark of a file's digest, an address, a text's digest or a reading's id; the numbers of
 *  runs; and by what each mark kept says which secret it was made with, so that one made with a secret lost since is
 *  taken for none. */
export type Key = {
  readonly of: (what: "file" | "address" | "text" | "reading", said: string) => string;
  readonly seal: Seal;
  readonly under: string;
};
const keyFrom = (secret: string): Key => ({
  of: (what, said) => sha256(`${secret}\n${what}\n${said}`),
  seal: sealOf(sha256(`${secret}\nruns`)),
  under: sha256(`${secret}\nunder`),
});
const secretHeld = (state: NormsState): string | null => {
  const [row] = state.rows(sql`SELECT secret FROM ${TEXT_KEY}`);
  return row === undefined ? null : text(row.secret);
};
/** The key of the marks kept; where no secret is held none can be read, and any serves to compare what is read now. */
export const keyOf = (state: NormsState): Key => keyFrom(secretHeld(state) ?? "");
/** The same, its secret drawn where none is held: at the first mark, and never before, since a copy is put back only
 *  into one in which nothing is written. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
function keyDrawn(state: NormsState, ctx: CallContext, { randomness }: C.TextsRead): Key {
  const held = secretHeld(state);
  if (held !== null) return keyFrom(held);
  const bytes = new Uint8Array(32);
  randomness.fill(bytes);
  const secret = sha256(bytes);
  must(
    state.transact(ctx, (tx) => {
      runIn(tx, sql`INSERT INTO ${TEXT_KEY} (one, secret) VALUES (1, ${secret})`);
      return accept(true);
    }),
    "the key of the marks of norms' texts",
  );
  return keyFrom(secret);
}

// ---- the marks as they are read now ----

/** Adds what the receipts of a file tell of where it came from, one original after another. */
function gather(state: NormsState, ctx: CallContext, key: Key, file: string, into: Gathered): void {
  const seen = new Set<string>();
  const from = [file];
  for (let one = from.pop(); one !== undefined; one = from.pop()) {
    if (seen.has(one)) continue;
    seen.add(one);
    into.made.add(key.of("file", one));
    for (const receipt of receiptsOf(state.given.provenance, ctx, one as Sha256Hex)) {
      const address = addressOf(receipt);
      if (address !== null) into.at.add(key.of("address", address));
      for (const { evidence } of receipt.hops) {
        const { container, original } = factsOf(evidence);
        if (typeof container === "string") into.within.add(key.of("file", container));
        if (typeof original === "string") from.push(original);
      }
    }
  }
}
function factsOf(evidence: string): Readonly<Record<string, unknown>> {
  try {
    const facts: unknown = JSON.parse(evidence);
    return isObject(facts) ? facts : {};
  } catch {
    return {};
  }
}
/** The address a file was found at. One cut back names no one document, and nor does that of another team's case or of
 *  a register, which every file of it has. */
function addressOf({ hops, route, addressCut }: Receipt): string | null {
  const locator = hops[0]?.asserts.locator;
  if (addressCut || route === "imported" || route === "register_part") return null;
  return locator?.locator === "address" ? locator.address : null;
}

/** The mark of a document's own file, `null` where the call sees none. */
export function fileOf(state: NormsState, ctx: CallContext, key: Key, document: string): string | null {
  const capture = captureOf(state, ctx, document);
  return capture === null ? null : key.of("file", capture);
}
/** The captured file of a document, `null` where the call sees none. */
function captureOf(state: NormsState, ctx: CallContext, document: string): string | null {
  const view = readBundle(state.record, ctx, document as Id<string>);
  if (!view.ok || view.value.capture === null) return null;
  const file = view.value.files.find(({ path }) => path === view.value.capture);
  return file?.sha256 ?? null;
}

const kept = (state: NormsState, { under }: Pick<Key, "under">, document: string, tx: Transaction | null = null) =>
  state
    .rowsIn(
      tx,
      sql`SELECT norm, kind, mark, reading FROM ${TEXT_MARK} WHERE document = ${document} AND under = ${under}`,
    )
    .map((row) => ({
      norm: text(row.norm),
      kind: text(row.kind) as keyof Marks,
      mark: text(row.mark),
      reading: text(row.reading),
    }));

/** The letters of a document's text at these places, or of all of it for `null`; `null` where nothing is read there. */
export function lettersAt(state: NormsState, document: string, places: readonly Extent[] | null) {
  const words = (places ?? [null]).flatMap((place) => {
    const read = state.texts?.wordsOf(document as DocumentId, place) ?? null;
    return read === null ? [] : [...lettersOf(read)];
  });
  return words.some((one) => one !== "") ? words : null;
}

/** The marks of a document, or of a file by its digest, as the call may read them. To the scheduler's call, whose asker
 *  keeps them, those kept of a norm's document are among them; to any other they aren't, since an original's address is
 *  told to nobody who sees its copy alone. The text is read where it is asked for and no digest of it is kept. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function marksOf(state: NormsState, ctx: CallContext, key: Key, asked: string, withText: boolean): Marks {
  const marks = none();
  if (ctx.class === "scheduler")
    for (const { norm, kind, mark } of kept(state, key, asked)) if (norm === "") marks[kind].add(mark);
  const isFile = parseSha256(asked).ok;
  const capture = isFile ? asked : captureOf(state, ctx, asked);
  if (capture !== null) gather(state, ctx, key, capture, marks);
  if (withText && !isFile && capture !== null && marks.text.size === 0) {
    const digest = digestOf(lettersAt(state, asked, null) ?? []);
    if (digest !== null) marks.text.add(key.of("text", digest));
  }
  return marks;
}

/** What a norm names as its text in a document: at these places, `null` where they are known no more. */
export type Named = { readonly norm: string; readonly places: readonly Extent[] | null };
/** What tells the text that a norm names there: its digest, and its runs, none for one too short. As kept, one of each
 *  reading, its runs of the last alone; and as it is read now, where none is kept yet. None at all of a document that is
 *  gone is that its text can't be told again. */
export function namedTexts(
  state: NormsState,
  key: Key,
  document: string,
  { norm, places }: Named,
): readonly { readonly digest: string; readonly sample: Sample }[] {
  const rows = state.rows(
    sql`SELECT mark, runs FROM ${TEXT_MARK} WHERE document = ${document} AND norm = ${norm} AND kind = 'text' AND under = ${key.under}`,
  );
  if (rows.length > 0) return rows.map(({ mark, runs }) => ({ digest: text(mark), sample: readBack(text(runs)) }));
  const letters = places === null ? null : lettersAt(state, document, places);
  const digest = digestOf(letters ?? []);
  return letters === null || digest === null
    ? []
    : [{ digest: key.of("text", digest), sample: sampleIn(chosenOf(letters, key.seal), letters, key.seal) }];
}

export const meet = (a: ReadonlySet<string>, b: ReadonlySet<string>): boolean => [...a].some((one) => b.has(one));
/** How two files stand to each other: `text`, one holds the text of the other, being of the same bytes, a redacted copy
 *  of it, its original or another copy of that one, an archive that has it or a file of one, or read as the same text;
 *  `address`, they were served at one address, and nobody has said that their texts are one; or `null`. */
// canon:8ghvb1 — Undetermined is a first-class answer
export function tieOf(one: Marks, other: Marks): "text" | "address" | null {
  const isSame =
    meet(one.made, other.made) ||
    meet(one.made, other.within) ||
    meet(one.within, other.made) ||
    meet(one.text, other.text);
  return isSame ? "text" : meet(one.at, other.at) ? "address" : null;
}

// ---- keeping them ----

type Mark = {
  readonly document: string;
  readonly norm: string;
  readonly kind: keyof Marks;
  readonly mark: string;
  readonly reading: string;
  readonly runs: string;
  readonly under: string;
};
/** Stands for the norm being declared, until its id is drawn. */
const DECLARED = "declared";

/** What a norm names in each document of its text, where that text isn't known to be free. */
export function namedBy(state: NormsState, norm: Row): ReadonlyMap<string, Named> {
  const named = new Map<string, Named>();
  if (textKept(state, norm) === false) return named;
  const at = madeAt(norm);
  for (const { document, extent } of heldText(norm) ?? []) {
    const before = named.get(document);
    // A place in a file that gave way tells nothing of the copy; what was kept of the text while the file stood stays.
    const isGone = state.wentBefore(document as Id<string>, at);
    const place = isGone ? null : ((extent as unknown as Extent | undefined) ?? null);
    const places = place === null || before?.places === null ? null : [...(before?.places ?? []), place];
    named.set(document, { norm: text(norm.id), places });
  }
  return named;
}
/** What a norm about to be declared names so. */
export const namedByDeclared = (state: NormsState, norm: Row) => [
  namedBy(state, { ...norm, id: DECLARED, declared_at: state.now() }),
];

/** The runs that are kept under a secret, but those that a new reading of the document takes the place of, being of the
 *  norms marked `anew`. Those that another norm still has of an earlier reading count as another document's. */
function runsKept(
  state: NormsState,
  { under }: Key,
  here: string,
  reading: string,
  anew: readonly string[],
): Map<number, "here" | "elsewhere"> {
  const all = new Map<number, "here" | "elsewhere">();
  const rows = state.rows(
    sql`SELECT (document = ${here} AND reading = ${reading}) AS here, runs FROM ${TEXT_MARK} WHERE under = ${under} AND runs <> '' AND (document <> ${here} OR reading = ${reading} OR norm NOT IN (SELECT value FROM json_each(${JSON.stringify(anew)}))) ORDER BY here`,
  );
  for (const { here, runs } of rows)
    for (const run of readBack(text(runs)).runs) all.set(run, Number(here) === 1 ? "here" : "elsewhere");
  return all;
}

/** The marks of these documents, and of what the norms name in them, that aren't kept yet, as the call reads them; none
 *  while nothing gives the randomness for the secret (`registerTextsRead`). */
export function marksToKeep(
  state: NormsState,
  ctx: CallContext,
  documents: Iterable<string>,
  norms: readonly ReadonlyMap<string, Named>[],
): readonly Mark[] {
  const { texts } = state;
  const all: Mark[] = [];
  let key: Key | null = null;
  for (const document of texts === null ? [] : new Set(documents)) {
    const capture = captureOf(state, ctx, document);
    if (texts === null || capture === null) continue;
    key ??= keyDrawn(state, ctx, texts);
    const { of, seal, under } = key;
    const held = kept(state, key, document);
    const now = none();
    gather(state, ctx, key, capture, now);
    for (const kind of ["made", "within", "at"] as const)
      for (const mark of now[kind])
        if (!held.some((one) => one.kind === kind && one.mark === mark))
          all.push({ document, norm: "", kind, mark, reading: "", runs: "", under });
    const read = texts.readingOf(document as DocumentId);
    if (read === null) continue;
    const reading = of("reading", read);
    const isKept = (norm: string) =>
      held.some((one) => one.kind === "text" && one.norm === norm && one.reading === reading);
    const whole = lettersAt(state, document, null) ?? [];
    if (!isKept("")) {
      const digest = digestOf(whole);
      if (digest !== null)
        all.push({ document, norm: "", kind: "text", mark: of("text", digest), reading, runs: "", under });
    }
    // Chosen once of the document, for every norm that names something of it.
    let chosen: Sample | null = null;
    const anew = norms.flatMap((one) => {
      const { norm, places } = one.get(document) ?? { norm: "", places: null };
      const letters = places === null || isKept(norm) ? null : lettersAt(state, document, places);
      const digest = digestOf(letters ?? []);
      return letters === null || digest === null ? [] : [{ norm, letters, digest }];
    });
    for (const { norm, letters, digest } of anew) {
      if (chosen === null) {
        const again = anew.map((one) => one.norm);
        const before = runsKept(state, key, document, reading, again);
        for (const { runs } of all)
          for (const run of readBack(runs).runs) if (!before.has(run)) before.set(run, "elsewhere");
        chosen = chosenOf(whole, seal, before);
      }
      const runs = written(sampleIn(chosen, letters, seal));
      all.push({ document, norm, kind: "text", mark: of("text", digest), reading, runs, under });
    }
  }
  return all;
}

/** Keeps the marks, but for any that was kept meanwhile. Of what a norm names in a document the runs of one reading are
 *  kept, the last, since those of two would have letters in common. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export function keepMarks(state: NormsState, tx: Transaction, marks: readonly Mark[], declared: string | null): void {
  for (const one of marks) {
    const mark = one.norm === DECLARED && declared !== null ? { ...one, norm: declared } : one;
    const isKept = kept(state, mark, mark.document, tx).some(
      (other) =>
        other.norm === mark.norm &&
        other.kind === mark.kind &&
        other.mark === mark.mark &&
        other.reading === mark.reading,
    );
    if (isKept) continue;
    const { document, norm, kind, reading, runs, under } = mark;
    if (norm !== "") runIn(tx, sql`UPDATE ${TEXT_MARK} SET runs = '' WHERE document = ${document} AND norm = ${norm}`);
    runIn(
      tx,
      sql`INSERT INTO ${TEXT_MARK} (document, norm, kind, mark, reading, runs, under) VALUES (${document}, ${norm}, ${kind}, ${mark.mark}, ${reading}, ${runs}, ${under})`,
    );
  }
}

/** Before what follows an expunging (32), and after what brings documents in and reads them. */
const PHASE = 31;
/** The most documents one firing looks over: a receipt or two is read of each. */
const LOOKED_OVER = 200;

/** Looks over the marks of the norms' documents, all of them at each firing but where they are more than one reaches:
 *  whatever reads a document anew or brings it in again leaves a firing at hand, and tells nobody here of it. */
// canon:3xddsj — Periodic work runs on the one scheduler alarm, and what it marks is idempotent
export const marksConsumer = (state: NormsState): ConsumerSpec => ({
  name: "norms-text-marks",
  phase: must(parsePhase(PHASE), "the phase of the marks of norms' texts"),
  wake: () => null,
  due: () => "every_firing",
  holdsItself: false,
  async run(ctx) {
    const [from] = state.rows(sql`SELECT document FROM ${MARKED_TO}`);
    const documents = state
      .rows(
        sql`SELECT DISTINCT json_extract(t.value, '$.document') AS document FROM ${NORM} n, json_each(n.held, '$.text') t WHERE n.held_state = 'text' AND json_extract(t.value, '$.document') > ${text(from?.document ?? "")} ORDER BY document LIMIT ${LOOKED_OVER}`,
      )
      .map(({ document }) => text(document));
    const norms = state.rows(
      sql`SELECT id, kind, held_state, held, detail, declared_at FROM ${NORM} WHERE held_state = 'text'`,
    );
    const marks = marksToKeep(
      state,
      ctx,
      documents,
      norms.map((norm) => namedBy(state, norm)),
    );
    const last = documents.length === LOOKED_OVER ? (documents.at(-1) ?? null) : null;
    if (marks.length > 0 || last !== null || from !== undefined)
      must(
        state.transact(ctx, (tx) => {
          keepMarks(state, tx, marks, null);
          runIn(tx, sql`DELETE FROM ${MARKED_TO}`);
          if (last !== null) runIn(tx, sql`INSERT INTO ${MARKED_TO} (one, document) VALUES (1, ${last})`);
          return accept(true);
        }),
        "the marks of norms' texts",
      );
    return { endedRows: false };
  },
});
