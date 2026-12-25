import re
def sub(f, pairs):
    s=open(f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:80])
        s=s.replace(a,b)
    open(f,'w').write(s)

sub('src/limiting.ts',[
('import { copiesOf, filesOf, openAmong, reached } from "./made-from.ts";','import { openAmong, reached, withAll } from "./made-from.ts";'),
('''/** The documents a refusal from below names. */
export const itemsIn = (refused: object): { readonly items?: readonly Id<string>[] } =>
  "items" in refused ? { items: refused.items as readonly Id<string>[] } : {};
''','''/** The documents a refusal from below names; nothing where it names none, since an empty list would tell of something
 *  that the caller may not see. */
export const itemsIn = (refused: object): { readonly items?: readonly Id<string>[] } =>
  "items" in refused && (refused.items as readonly unknown[]).length > 0
    ? { items: refused.items as readonly Id<string>[] }
    : {};
'''),
('''every
 *  file cut from them and every open copy made from any of these. A copy that is limited already stays as it is. */''','''every
 *  file cut from them and every open copy made from any of these. A copy that is limited already stays as it is, and
 *  the open copies made from it go along. */'''),
('reached(named, (one) => openAmong(state, [...filesOf(state, one), ...copiesOf(state, one)]))','openAmong(state, withAll(state, named))'),
('''    const items = (rests ?? []).filter((one) => heldAndVisible(state.given.record, ctx, one).ok);
    return items.length > 0 ? refuse("rests_elsewhere", { items }) : refuse("rests_elsewhere");
''','''    const items = (rests ?? []).filter((one) => heldAndVisible(state.given.record, ctx, one).ok);
    return refuse("rests_elsewhere", itemsIn({ items }));
'''),
('''  readonly #all: ReadonlySet<Document>;
  /** The caller, and whoever brought in what was handed on to the caller, in whose place they stand. */
  readonly #stands: ReadonlySet<string | null>;
''','''  readonly #all: ReadonlySet<Document>;
'''),
('''    this.#all = all;
    const held = [...all].map((one) => holdingOf(state.given.captureHold, one));
    const theirs = held.filter((one) => one.holder === ctx.caller).map((one) => one.receivedBy);
    this.#stands = new Set([ctx.caller, ...theirs]);
  }
''','''    this.#all = all;
  }
  /** The member in whose place the caller stands for a document that was handed on to them: whoever brought it in, or,
   *  of a redacted copy, whoever brought in what it was made from; `null` for one that was not handed on. */
  #standsFor(document: Document): string | null {
    const { captureHold, capturing } = this.#state.given;
    const { holder, receivedBy } = holdingOf(captureHold, document);
    if (holder !== this.#ctx.caller || receivedBy === holder) return null;
    let origin = document;
    for (;;) {
      const [first] = arrivalsOf(capturing, origin);
      const isCopy = first?.came === "redacted" && first.from !== null;
      if (!isCopy || factsOf(this.#state, [first.from])[0] === null) break;
      origin = first.from;
    }
    return holdingOf(captureHold, origin).receivedBy;
  }
'''),
('''the making of a copy is no bringing in'''.replace('the making','The making'),'''The making of a copy is no bringing in'''),
('''  of(document: Document, walked: Set<Document> = new Set()): "told" | "untold" | null {
    if (walked.has(document)) return null;
    walked.add(document);
''','''  of(document: Document, named: Document = document, walked: Set<Document> = new Set()): "told" | "untold" | null {
    if (walked.has(document)) return null;
    walked.add(document);
    // Judged of each document by itself: what was handed on beside it makes nobody else's arrival the caller's.
    const stands = new Set<string | null>([this.#ctx.caller, this.#standsFor(named), this.#standsFor(document)]);
'''),
('came !== "redacted" && by !== null && !this.#stands.has(by)','came !== "redacted" && by !== null && !stands.has(by)'),
('''    for (const source of [...arrivals.flatMap(({ from }) => from ?? []), ...untold]) {
      const isGone = factsOf(this.#state, [source])[0] === null;
      // An arrival says itself who made it; what no arrival says is lost with its document.
      const brought = isGone ? (untold.includes(source as never) ? "untold" : null) : this.of(source, walked);
''','''    // What was cut from a document says itself who brought that in. Of a copy's original nothing says it but the original,
    // so it is lost with that, and so is whatever no arrival says.
    const lost = arrivals.filter(({ came, fromCopy }) => came === "redacted" || fromCopy === true);
    const unsaid = new Set<Document>([...untold, ...lost.flatMap(({ from }) => from ?? [])]);
    for (const source of new Set<Document>([...arrivals.flatMap(({ from }) => from ?? []), ...untold])) {
      const isGone = factsOf(this.#state, [source])[0] === null;
      const brought = isGone ? (unsaid.has(source) ? "untold" : null) : this.of(source, named, walked);
'''),
])

sub('src/made-from.ts',[
('''/** The limited documents that files of a limited archive''','''/** Everything that goes with some documents, however it is limited itself: every file cut from them and every redacted
 *  copy made from any of these. What a limited one was made into may be open, and the other way round, so whoever asks
 *  for the one kind sorts it out of the whole. */
export const withAll = (state: State, documents: readonly Document[]): readonly Document[] =>
  reached(documents, (one) => [...filesOf(state, one), ...copiesOf(state, one)]);
/** The limited documents that files of a limited archive'''),
])
sub('src/confiding.ts',[
('''      const along = reached([document], (one) =>
        limitedAmong(state, [...filesOf(state, one), ...copiesOf(state, one)]),
      ).filter((one) => holderOf(state, one) === ctx.caller && isSeen(state, ctx, one));
''','''      const along = limitedAmong(state, withAll(state, [document])).filter(
        (one) => holderOf(state, one) === ctx.caller && isSeen(state, ctx, one),
      );
'''),
('import { copiesOf, filesOf, limitedAmong, limitedWithin, reached } from','import { limitedAmong, limitedWithin, reached, withAll } from'),
('SELECT 1 FROM ${REDACTION} WHERE document = ${document} LIMIT 1','SELECT 1 FROM ${REDACTION} WHERE document = ${document} AND state <> \'gone\' LIMIT 1'),
])

sub('src/redacting.ts',[
('''  const { seen, original } = first.value;
  const { copy } = args;
''','''  const { seen, original } = first.value;
  const { copy } = args;
  // Whatever becomes of this try, an older one is the member's last no longer.
  if (copy.made === "here") state.transact(ctx, (tx) => accept(forgetRefusal(tx, ctx, args.document)));
'''),
('''    if (!redacted.ok) {
      const { code, detail, place, shownAt } = redacted;
      return keepRefusal({ why: code, detail, place, shownAt });
    }
    const { bytes, mediaType: type, leftOut, unsought, stillShown, unread } = redacted.value;
''','''    if (!redacted.ok) {
      const { code, detail, place, shownAt } = redacted;
      return keepRefusal({ why: code, detail, place, shownAt });
    }
    const { bytes, mediaType: type, leftOut, unsought, stillShown, unread } = redacted.value;
    // More than can be kept with a copy: the member couldn't be told where to look.
    if (bytesIn({ stillShown, unread, unsought }) > TOLD_BYTES_MAX)
      return keepRefusal({ why: "file_unreadable", detail: "too_large", place: null, shownAt: [] });
'''),
('''const forgetRefusal = (tx''','''/** The most of what the redactor says of a copy that is kept with it. */
const TOLD_BYTES_MAX = 1_000_000;
const forgetRefusal = (tx'''),
('''      weighing: isLimited ? { ...original.weighing, by: ctx.caller } : original.weighing,
''','''      weighing: isLimited && original.weighing.by !== null ? { ...original.weighing, by: ctx.caller } : original.weighing,
'''),
('import { accept, isWords, refuse } from','import { accept, bytesIn, isWords, refuse } from'),
('''/** A redaction as the call may see it, whoever sees its document; `null` for one whose copy became a document that is
 *  held no more, or that the call may not see. */''','''/** A redaction as the call may see it, whoever sees its document; `null` for one whose copy became a document that is
 *  held no more (`gone`, or with no approval once that was purged), or that the call may not see. */'''),
])

sub('src/values.ts',[
('''/** An object that holds exactly''','''/** How much a value takes where it is kept as JSON. */
export const bytesIn = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;
/** An object that holds exactly'''),
])
sub('src/declare.ts',[
('''/** The most places one act names. */
const REMOVALS_MAX = 1000;
''','''/** The most places one act names, and the most that they, with their reasons, take together as JSON in UTF-8: each act
 *  keeps them as one value, and so does the copy's record. */
const REMOVALS_MAX = 1000;
const REMOVALS_BYTES_MAX = 500_000;
'''),
('const removals = list(removal, 1, REMOVALS_MAX);','''const removals: Check = (value) => list(removal, 1, REMOVALS_MAX)(value) && bytesIn(value) <= REMOVALS_BYTES_MAX;'''),
('  type Check,\n','  bytesIn,\n  type Check,\n'),
])

sub('src/removing.ts',[
('''/** Removes what this package itself holds of a document: the redactions made of it with the files that wait, the places
 *  flagged on it, and the redaction that it is the copy of, which says what the copy holds. */''','''/** Removes what this package itself holds of a document: the redactions made of it with the files that wait, the places
 *  flagged on it, and the approval by which it became a document. Only its own rows are expunged, since the hold was
 *  asked of it alone: that another document was redacted, where, why and by whom stays with that one, less what tells
 *  what this copy held; and who approved a copy that stays goes with that copy. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason'''),
('''  // The approval of a copy goes with its redaction, and the redaction with the approval of a copy that goes.
  runIn(
    tx,
    sql`DELETE FROM ${APPROVAL} WHERE redaction IN (SELECT redaction FROM ${REDACTION} WHERE document = ${document})`,
  );
  runIn(
    tx,
    sql`DELETE FROM ${REDACTION} WHERE redaction IN (SELECT redaction FROM ${APPROVAL} WHERE document = ${document})`,
  );
''','''  runIn(
    tx,
    sql`UPDATE ${REDACTION} SET state = 'gone', copy = NULL, bytes = NULL, media_type = NULL, told = NULL WHERE redaction IN (SELECT redaction FROM ${APPROVAL} WHERE document = ${document})`,
  );
'''),
])
sub('src/tables.ts',[
('''/** One row for each copy made: its document, its place among the redactions, what it removes and what is told of it, and
 *  the copy's file. `state` is `waiting` or `approved`. */''','''/** One row for each copy made: its document, its place among the redactions, what it removes and what is told of it, and
 *  the copy's file. `state` is `waiting`, `approved` or `gone`, of whose copy nothing is kept. */'''),
('told TEXT, copy TEXT NOT NULL, bytes INTEGER NOT NULL, media_type','told TEXT, copy TEXT, bytes INTEGER, media_type'),
])
sub('src/readings.ts',[
('''    if (state === "approved") return NOTHING;''','''    if (state === "approved" || state === "gone") return NOTHING;'''),
('''/** An approved copy is a document's own file, which capture's rows name. */''','''/** An approved copy is a document's own file, which capture's rows name, and of one that is gone nothing is kept. */'''),
])
sub('src/state.ts',[
('''//      any                -> gone       the original is expunged; a waiting copy's file is let go
//      approved           -> gone       the document it became is expunged, since what is held here says what that held;
//                                       one it became that was purged has no `APPROVAL`, and the redaction is told no more
''','''//      approved           -> gone       the document it became is expunged, with `APPROVAL`; what was removed, why and by
//                                       whom stays with the original, less what says what the copy held, and is told no
//                                       more; one it became that was purged has no `APPROVAL`, and is told no more either
//      any                -> none       the original is expunged; a waiting copy's file is let go, and the `APPROVAL` of a
//                                       copy that is a document stays with that
'''),
('''//      any                -> refused    the redactor refuses; it takes the place of an earlier one
//      refused            -> none       a copy that the member asks for here is made; or the document is expunged
''','''//      any                -> none       a try to have a copy made here begins, whatever becomes of it; a copy so asked for is
//                                       made; or the document is expunged
//      any                -> refused    the redactor refuses; it takes the place of an earlier one
'''),
])
s=open('src/state.ts').read()
s=s.replace("//      any                -> gone       the document is expunged\n","//      any                -> none       the document is expunged\n")
open('src/state.ts','w').write(s)
