import re
def sub(path, pairs):
    s=open(path).read()
    for a,b in pairs:
        assert s.count(a)==1,(path,s.count(a),a[:90])
        s=s.replace(a,b)
    open(path,'w').write(s)

# ---- scan.ts -> arrivals.ts
s=open('src/scan.ts').read()
i=s.index("// ---- taking up what arrived ----"); j=s.index("/** Tells capture of the documents judged anew")
block=s[i:j]
s=s[:i]+"// ---- telling capture ----\n\n"+s[j:]
s=s.replace("/** How many files are taken up at once, and the most bytes a batch of several holds. */\nconst ARRIVED_MOST = 200;\n","/** The most bytes a batch of several files holds. */\n")
s=s.replace('import { type FileArrived, filesArrived, useJudged } from','import { useJudged } from')
s=s.replace('import { type Row, sql, type Transaction } from','import { type Row, sql } from')
s=s.replace('import { givenAltered, givenSound, soundAt } from "./altered.ts";\n','import { soundAt } from "./altered.ts";\nimport { hasArrivals, takeArrived } from "./arrivals.ts";\n')
s=s.replace('import { ARRIVALS, type FileRow, fileOf,','import { alteredSince, type FileRow, fileOf,')
s=s.replace('import { changing, isUnchecked, judged }','import { isUnchecked, judged }')
s=s.replace('import { runIn, type SafetyState, setMark }','import { runIn, type SafetyState }')
s=s.replace("arrivals(state, 1).files.length > 0","hasArrivals(state)").replace("let did = takeUp(state, ctx);","let did = takeArrived(state, ctx);")
a="""  const last = latestNote(state, file, STRUCTURE, STRUCTURE);
  if (last !== null && String(last.at) >= (soundAt(state, file) ?? "")) return true;
  const asked = state.now();
"""
assert a in s
s=s.replace(a,"""  const last = latestNote(state, file, STRUCTURE, STRUCTURE);
  const sound = soundAt(state, file);
  if (last !== null && (sound === null || Number(last.asked) > msOf(sound))) return true;
  const asked = lookBegun(state, file);
""")
a="""  // It is scanned once it is found whole again, whenever this says (`foundWhole`).
  if (said.why === "file_altered") return { due: asked + DAY, owed: null, tries: 0 };
"""
assert a in s
s=s.replace(a,"""  // It is scanned once it is found whole again, whenever this says (`foundWhole`); and at once where that was so before
  // the scan ended, whose word is then of other bytes than it has now.
  if (said.why === "file_altered")
    return { due: isAltered ? asked + DAY : state.now(), owed: null, tries: 0 };
""")
s=s.replace("""  said: Noted | null,
  asked: number,
  row: Row,
): {""","""  said: Noted | null,
  asked: number,
  row: Row,
  isAltered: boolean,
): {""")
s=s.replace("nextScan(state, said, asked, row);","nextScan(state, said, asked, row, alteredSince(state, file.document, file.file) !== null);")
s=s.replace("import { ANSWER_MS, CLAIM_MS, DAY, HOUR, retryAfter, WEEK }","import { ANSWER_MS, CLAIM_MS, DAY, HOUR, msOf, retryAfter, WEEK }")
open('src/scan.ts','w').write(s)

block=block.replace("// ---- taking up what arrived ----\n\n","")
block=block.replace("type Position =","/** How many files are taken up at once. */\nconst ARRIVED_MOST = 200;\n\ntype Position =",1)
block=block.replace("function takeUp(","/** Takes up every file capture gave since the last time, answering whether there was any. */\nexport function takeArrived(")
block=block.replace("// canon:xxbrrr","/** Whether capture gave a file that isn't taken up yet. */\nexport const hasArrivals = (state: SafetyState): boolean => arrivals(state, 1).files.length > 0;\n\n// canon:xxbrrr",1)
# doc comment before the citation, as elsewhere
block=block.replace("""// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
/** Takes up every file capture gave since the last time, answering whether there was any. */
""","""/** Takes up every file capture gave since the last time, answering whether there was any. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
""")
head='''// Taking up the files capture gives, sound or not, and withdrawing one whose bytes were found to be others, which is
// taken up first where no run has done so yet.
import { type FileArrived, filesArrived } from "@civicsmith/intake-capture";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { foundAltered, givenAltered, givenSound, type Of } from "./altered.ts";
import { ARRIVALS, type FileRow, fileOf } from "./files.ts";
import { changing } from "./judge.ts";
import { runIn, type SafetyState, setMark } from "./state.ts";
import { FILE } from "./tables.ts";

'''
tail='''/** Withdraws a file that a look begun at an instant (`lookBegun`) found to be of other bytes, in a transaction of its
 *  own, and does what follows. One forgotten is no longer held. */
export function markAltered(state: SafetyState, ctx: CallContext, { document, file }: Of, begun: number): void {
  const held = (): Row | null => state.row(sql`SELECT * FROM ${FILE} WHERE document = ${document} AND file = ${file}`);
  let one = held();
  if (one === null && takeArrived(state, ctx)) one = held();
  const row = one === null ? null : fileOf(state, one);
  if (row !== null && row.alteredAt === null)
    state.write(null, (tx) => changing(state, tx, ctx, row, () => foundAltered(state, tx, { document, file }, begun)));
}
'''
open('src/arrivals.ts','w').write(head+block+tail)

# ---- altered.ts
s=open('src/altered.ts').read()
k=s.index("/** Withdraws it in a transaction of its own"); s=s[:k].rstrip()+"\n"
open('src/altered.ts','w').write(s)
i=s.index("/** Withdraws a file whose bytes were found to be others"); j=s.index("/** Withdraws a file that capture gives as not sound")
s=s[:i]+'''/** Withdraws a file that a look begun at an instant found to be of other bytes, and has it looked at again each day. The
 *  word of a look begun before the file was last found whole may be of what it held before then: it withdraws nothing,
 *  and has the file read at once. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export function foundAltered(state: SafetyState, tx: Transaction, { document, file }: Of, begun: number): void {
  const sound = soundAt(state, { document, file });
  const [read] = runIn(tx, sql`SELECT whole FROM ${READING} WHERE document = ${document} AND file = ${file}`);
  if (alteredSince(state, document, file) !== null) return;
  if ((sound !== null && begun <= msOf(sound)) || begun < Number(read?.whole ?? 0)) {
    runIn(
      tx,
      sql`INSERT INTO ${READING} (document, file, due) VALUES (${document}, ${file}, ${state.now()}) ON CONFLICT (document, file) DO UPDATE SET due = ${state.now()}, claim = NULL, tries = 0, begun = NULL, at_byte = NULL, so_far = NULL`,
    );
    return;
  }
  runIn(
    tx,
    sql`INSERT INTO ${BYTES} (document, file, altered_at) VALUES (${document}, ${file}, ${state.instant()}) ON CONFLICT (document, file) DO UPDATE SET altered_at = excluded.altered_at`,
  );
  const day = state.now() + DAY;
  readAt(tx, { document, file }, day);
  runIn(tx, sql`UPDATE ${FILE} SET look_due = min(look_due, ${day}) WHERE document = ${document} AND file = ${file}`);
}

'''+s[j:]
i=s.index("  // It answers whoever waits for a reading begun no later")
s=s[:i]+'''  if (alteredSince(state, document, file) !== null) return;
  // It answers whoever waits for a reading begun no later. One begun no later than it is given up, with all it has read,
  // which may be of what the storage held before; and another is owed only to whoever waits for one begun since.
  runIn(
    tx,
    sql`UPDATE ${READING} SET whole = max(coalesce(whole, 0), ${begun}), wanted = iif(wanted <= ${begun}, NULL, wanted) WHERE document = ${document} AND file = ${file}`,
  );
  runIn(
    tx,
    sql`UPDATE ${READING} SET due = iif(wanted IS NULL, NULL, iif(claim IS NULL, due, max(${state.now()}, wanted))), claim = NULL, tries = 0, begun = NULL, at_byte = NULL, so_far = NULL WHERE document = ${document} AND file = ${file} AND coalesce(begun, 0) <= ${begun}`,
  );
}
'''
for a,b in [
 ('import type { CallContext } from "@civicsmith/kernel-ops";\n',''),
 ('import { type FileRow, fileOf } from "./files.ts";\nimport { changing } from "./judge.ts";\n','import { alteredSince, type FileRow } from "./files.ts";\n'),
 ('import { at, DAY, textOrNull }','import { at, DAY, msOf, textOrNull }'),
 ("""//   whole                   a scan, a tool or a size finds other bytes         altered
""","""//   whole                   a scan, a tool or a size finds other bytes         altered
//   whole                   the same, begun before it was last found whole     whole, being read at once
"""),
 ("""//   being read              it ends as other bytes                             altered
""","""//   being read              it ends as other bytes                             altered
//   being read              a look begun no earlier reads it whole             whole; the reading ends unheard, and what
//                                                                              it read is let go
"""),
 ("""//   altered                 a scan or a tool, begun since, reads it whole      the same
""","""//   altered, or being read  a scan or a tool, begun since, reads it whole      the same; the reading ends unheard
"""),
 ("""whole; one asked for since it began is
//                                                                              owed another, after a rest
""","""whole; one asked for since it began is
//                                                                              owed another, after a rest where the
//                                                                              file is too large for one call
"""),
]:
    assert s.count(a)==1,a
    s=s.replace(a,b)
open('src/altered.ts','w').write(s)

# ---- notes
sub('src/notes.ts',[
 ('import { foundAltered, foundWhole } from','import { foundAltered, foundWhole, type Of, soundAt } from'),
 ('''/** When a look at a file is begun, as what it finds is weighed: after every hold placed on it so far, and after its
 *  bytes were last found to be others, though the clock may not have moved between. */''','''/** When a look at a file is begun, as what it finds is weighed: after every hold placed on it so far, and after its
 *  bytes were last found to be others, or whole again, though the clock may not have moved between. */'''),
 ("{ document, file }: FileRow): number {","{ document, file }: Of): number {"),
 ("""  return Math.max(state.now(), Number(hold?.at ?? 0) + 1, altered === null ? 0 : msOf(altered) + 1);""",
  """  const sound = soundAt(state, { document, file });
  const since = [altered, sound].map((found) => (found === null ? 0 : msOf(found) + 1));
  return Math.max(state.now(), Number(hold?.at ?? 0) + 1, ...since);"""),
 ("""for the reason it was last not scanned for, by the same tool,
 *  or `null`. */""","""for the reason it was last not scanned for, by the same tool,
 *  or `null`. What was said of it before its bytes were last found whole again is not said again of them. */"""),
 ("sql`SELECT note, result, why, limit_reached FROM","sql`SELECT note, asked, result, why, limit_reached FROM"),
 ("""  return same && (given.deeper ?? null) === null ?""","""  const sound = soundAt(state, { document, file });
  const isOfThese = sound === null || Number(last?.asked) > msOf(sound);
  return same && isOfThese && (given.deeper ?? null) === null ?"""),
 ("foundAltered(state, tx, row);","foundAltered(state, tx, row, given.asked);"),
])
sub('src/judge.ts',[
 ("""  const why = textOrNull(latest.why) ?? "scan_undecided";
""","""  const why = textOrNull(latest.why) ?? "scan_undecided";
  // The scanner met other bytes: whether they still are is said by `alteredAt`, and none has looked at the file's own.
  if (why === "file_altered") return "awaiting_scan";
"""),
])
# ---- readers
sub('src/reading.ts',[
 ('import { markAltered } from "./altered.ts";','import { markAltered } from "./arrivals.ts";'),
 ('import { accept, refuse } from "./outcome.ts";','import { lookBegun } from "./notes.ts";\nimport { accept, refuse } from "./outcome.ts";'),
 ("""  if (!read.ok) return read;
  // It may have been withdrawn while the storage was asked.
  const still = inUse(state, ctx, document, file);
  return still.ok ? accept({ bytes: read.value, size }) : still;""","""  // It may have been withdrawn, or taken from the caller's sight, while the storage was asked, whatever that answered.
  const still = inUse(state, ctx, document, file);
  if (!still.ok) return still;
  return read.ok ? accept({ bytes: read.value, size }) : read;"""),
 ("""  const size = await state.given.raw.size(digest);
  if (!size.ok) return size;
  if (size.value !== bytes) {
    markAltered(state, ctx, found.value);
    await state.arm();
  }
  // It may have been withdrawn while the storage was asked.
  const still = inUse(state, ctx, document, file);
  return still.ok ? accept({ key: state.given.keyOf("captured", digest), bytes, digest }) : still;""","""  const begun = lookBegun(state, found.value);
  const size = await state.given.raw.size(digest);
  if (size.ok && size.value !== bytes) {
    markAltered(state, ctx, found.value, begun);
    await state.arm();
  }
  // It may have been withdrawn, or taken from the caller's sight, while the storage was asked, whatever that answered.
  const still = inUse(state, ctx, document, file);
  if (!still.ok) return still;
  return size.ok ? accept({ key: state.given.keyOf("captured", digest), bytes, digest }) : size;"""),
 ("""    if (!read.ok) return refuse(read.code as string as ForeignCode);
    // It may have been withdrawn while the storage was asked; another document of the same bytes may stand for it.
    const still = readable(ctx, capture);
    return still.ok ? accept({ bytes: read.value, document: still.value.document, grade: still.value.grade }) : still;""","""    // It may have been withdrawn, or taken from the caller's sight, while the storage was asked, whatever that answered;
    // another document of the same bytes may stand for it.
    const still = readable(ctx, capture);
    if (!still.ok) return still;
    if (!read.ok) return refuse(read.code as string as ForeignCode);
    return accept({ bytes: read.value, document: still.value.document, grade: still.value.grade });"""),
])
sub('src/original.ts',[
 ('import { markAltered } from "./altered.ts";','import { markAltered } from "./arrivals.ts";'),
 ("""  const threat = await gradeOf(state, ctx, row);
  // Judged after the last wait, so that the parts of one answer agree.
  const of = judged(state, row);""","""  const threat = await gradeOf(state, ctx, row);
  // Asked for and judged anew after the last wait, so that the parts of one answer agree, and one taken from the
  // caller's sight meanwhile is not told of.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  const of = judged(state, still.value);"""),
 ("use: useFrom(state, row, of),","use: useFrom(state, still.value, of),"),
 ("""  const threat = await gradeOf(state, ctx, row);
  const of = judged(state, row);
  if (of.why""","""  const threat = await gradeOf(state, ctx, row);
  // After each wait the file is asked for anew: it may have been expunged, or taken from the caller's sight.
  const graded = askedFile(state, ctx, asked);
  if (!graded.ok) return graded;
  const of = judged(state, graded.value);
  if (of.why"""),
 ("""    if (scanned.late) return refuse("scan_pending");
    const now = judged(state, rowOf(state, row.document, row.file) ?? row);""","""    const seen = askedFile(state, ctx, asked);
    if (!seen.ok) return seen;
    if (scanned.late) return refuse("scan_pending");
    const now = judged(state, seen.value);"""),
 ("""  const size = await raw.size(row.file);
  if (!size.ok) return size;
  if (size.value !== row.bytes) markAltered(state, ctx, row);
  // It may have been withdrawn, or taken from the caller's sight, while the storage was asked.
""","""  const begun = lookBegun(state, row);
  const size = await raw.size(row.file);
  if (size.ok && size.value !== row.bytes) markAltered(state, ctx, row, begun);
"""),
 ("""  if (why !== null) return refuse("file_not_in_use", { why });
  return accept({""","""  if (why !== null) return refuse("file_not_in_use", { why });
  if (!size.ok) return size;
  return accept({"""),
])
sub('src/view.ts',[
 ('import { markAltered } from "./altered.ts";','import { markAltered } from "./arrivals.ts";'),
 ("""  const row = found.value;
  const shown = await view(state, ofFile(row), from, begins);
  if (!shown.ok) return shown;
  if (shown.value.view === "none" && shown.value.why === "file_altered") {
    markAltered(state, ctx, row);
    await state.arm();
  }
  const now = rowOf(state, row.document, row.file);
  if (now === null) return refuse("document_unknown");
""","""  const row = found.value;
  const begun = lookBegun(state, row);
  const shown = await view(state, ofFile(row), from, begins);
  if (shown.ok && shown.value.view === "none" && shown.value.why === "file_altered") {
    markAltered(state, ctx, row, begun);
    await state.arm();
  }
  // It may have been expunged, or taken from the caller's sight, while it was read.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  if (!shown.ok) return shown;
  const now = still.value;
"""),
 ("""  const shown = await view(state, of.value, from, begins);
  return shown.ok ?""","""  const shown = await view(state, of.value, from, begins);
  const still = waitingSubject(state, ctx, item);
  if (!still.ok) return still;
  return shown.ok ?"""),
 ("""  const source = sourceOf(state, of.file, of.bytes);
  const shows = await showsOf(source, of.mediaType);
  const came""","""  const document = textOrNull<Id<string>>(row.document);
  const begun = document === null ? 0 : lookBegun(state, { document, file: of.file });
  const source = sourceOf(state, of.file, of.bytes);
  const shows = await showsOf(source, of.mediaType);
  const came"""),
 ("""came.none === "file_altered" && row.document !== null)
    markAltered(state, ctx, { document: String(row.document) as Id<string>, file: of.file });""","""came.none === "file_altered" && document !== null)
    markAltered(state, ctx, { document, file: of.file }, begun);"""),
])
sub('src/copy.ts',[
 ('import { markAltered } from "./altered.ts";','import { markAltered } from "./arrivals.ts";'),
 ("""  const answer = await sendTo(state, ctx, id, file.document, asReceiver, (tool) =>
    state.scanner.rebuild({ target: targetOf(state, file), tool }),
  );""","""  let begun = 0;
  const answer = await sendTo(state, ctx, id, file.document, asReceiver, (tool) => {
    begun = lookBegun(state, file);
    return state.scanner.rebuild({ target: targetOf(state, file), tool });
  });"""),
 ("markAltered(state, ctx, file);","markAltered(state, ctx, file, begun);"),
 ("""  if (scan.late) return refuse("scan_pending");
""","""  // It may have been expunged, or taken from the caller's sight, while it was scanned.
  const still = askedFile(state, ctx, asked);
  if (!still.ok) return still;
  if (scan.late) return refuse("scan_pending");
"""),
])
# ---- values
sub('src/values.ts',[
 ("""/** How soon after a file was read whole it isn't read again, whoever asks, so that asking again and again costs one
 *  reading in this time and no more. */""","""/** How soon after a file too large for one call was read whole \`file-scan\` doesn't read it again, whoever asks, so that
 *  asking again and again costs one reading in this time and no more. */""".replace("\\","")),
])
# ---- bytes
s=open('src/bytes.ts').read()
i=s.index("/** Takes up the reading a file is owed"); j=s.index("/** Does work on a reading in one transaction")
s=s[:i]+'''/** Takes up the reading a file is owed, or joins the one that goes on here, and waits for it no longer than for any
 *  answer; or `null` where another call has it, or it is not due yet. For whoever reads it within their own call,
 *  `isAsked`, it is due whenever no call has it. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:amzw46 — A claim carries its time and expires by itself
function takeUp(
  state: SafetyState,
  ctx: CallContext,
  file: FileRow,
  until: number,
  isAsked = false,
): Promise<Waited<Missed>> | null {
  const owed = readingOf(state, file);
  const due = numberOrNull(owed?.due);
  if (owed === null || due === null) return null;
  const going = textOrNull(owed.claim);
  const isGoing = going !== null && state.isGoing(nameOf(going));
  const isDue = due <= state.now();
  if (!isGoing && !isDue && !(isAsked && going === null)) return null;
  const mark = isGoing ? going : state.drawn("claim");
  // One of which a piece is read goes on as it was begun; any other is begun now.
  const begun = isGoing || owed.so_far !== null ? numberOrNull(owed.begun) : lookBegun(state, file);
  if (isDue || !isGoing)
    state.write(null, (tx) =>
      runIn(
        tx,
        sql`UPDATE ${READING} SET due = ${state.now() + CLAIM_MS}, claim = ${mark}, begun = ${begun} WHERE document = ${file.document} AND file = ${file.file}`,
      ),
    );
  return state.within(nameOf(mark), ANSWER_MS, () => readOn(state, ctx, file, mark, until));
}

/** Reads a file on from where its reading stands, keeping after each piece how far it has come, until it ends or the
 *  time given is up. What it finds counts only while the claim it was begun under is its own. */
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
async function readOn(
  state: SafetyState,
  ctx: CallContext,
  file: FileRow,
  mark: string,
  until: number,
): Promise<Missed> {
  const { raw } = state.given;
  const row = readingOf(state, file);
  if (row === null || row.claim !== mark) return null;
  const begun = Number(row.begun);
  const hash = startSha256(
    row.so_far === null ? undefined : must(parseSha256Snapshot(row.so_far), "a reading half made"),
  );
  let from = Number(row.at_byte ?? 0);
  const size = await raw.size(file.file);
  if (!size.ok) return missed(state, file, mark, size.code);
  // One of another size, or shorter than it said it is, is of other bytes whatever they are.
  if (size.value !== file.bytes) return end(state, ctx, file, mark, begun, false);
  while (from < file.bytes) {
    const got = await raw.read(file.file, from, Math.min(PIECE_BYTES, file.bytes - from));
    if (!got.ok && got.code !== "range_malformed") return missed(state, file, mark, got.code);
    if (!got.ok || got.value.length === 0) return end(state, ctx, file, mark, begun, false);
    hash.update(got.value);
    from += got.value.length;
    if (from >= file.bytes) break;
    const isOver = state.now() >= until;
    const kept = ifMine(state, file, mark, (tx) =>
      runIn(
        tx,
        isOver
          ? sql`UPDATE ${READING} SET at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0, claim = NULL, due = ${state.now()} WHERE document = ${file.document} AND file = ${file.file}`
          : sql`UPDATE ${READING} SET at_byte = ${from}, so_far = ${hash.snapshot()}, tries = 0 WHERE document = ${file.document} AND file = ${file.file}`,
      ),
    );
    if (!kept || isOver) return null;
  }
  return end(state, ctx, file, mark, begun, hash.digest() === file.file);
}

'''+s[j:]
i=s.index("    changing(state, tx, ctx, row, () => (isWhole"); j=s.index("/** Leaves a reading that the storage gave no bytes for")
s=s[:i]+'''    changing(state, tx, ctx, row, () =>
      isWhole ? foundWhole(state, tx, row, begun) : foundAltered(state, tx, row, begun),
    );
    if (isWhole)
      // What was asked for since this one began is owed one of its own (`foundWhole`), once a large file has rested.
      runIn(
        tx,
        sql`UPDATE ${READING} SET ended = ${now}, due = iif(due IS NULL, NULL, max(due, ${now + restOf(row)})) WHERE document = ${document} AND file = ${file}`,
      );
    else if (alteredSince(state, document, file) !== null) readAt(tx, row, now + DAY);
  });
  return null;
}

'''+s[j:]
s=s.replace('''/** Leaves a reading that the storage gave no bytes for: it''','''/** Leaves a reading that the storage gave no bytes for, saying why where it still was its own to end: it''')
s=s.replace('''  const { document, file } = row;
  ifMine(state, row, mark, (tx) => {
    if (code === "files_unavailable") {''','''  const { document, file } = row;
  const isMine = ifMine(state, row, mark, (tx) => {
    if (code === "files_unavailable") {''').replace('''  return code;
}''','''  return isMine ? code : null;
}''')
s=s.replace('''const nameOf = (mark''','''/** Whether a file is read whole within the call that asks. */
const isSmall = ({ bytes }: FileRow): boolean => bytes <= PIECE_BYTES;

/** How long after a reading the next one of the same file waits, whoever asks: a small one is read by its asker. */
const restOf = (row: FileRow): number => (isSmall(row) ? 0 : READ_REST_MS);

const nameOf = (mark''')
i=s.index("/** What is known now of a file's bytes"); j=s.index("export function soundSince(")
s=s[:i]+'''/** What is known now of a file's bytes for whoever was told at an instant that they are others. */
function known(state: SafetyState, ctx: CallContext, row: FileRow, since: number): BytesJudged {
  if (row.alteredAt !== null) {
    // One that capture has only just given as not sound is taken up here, and withdrawn, before the next run is.
    if (alteredSince(state, row.document, row.file) === null) takeArrived(state, ctx);
    return "altered";
  }
  const whole = numberOrNull(readingOf(state, row)?.whole);
  return whole !== null && whole >= since ? "captured" : "under_way";
}

// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export async function judgeBytes(
  safety: FileSafety,
  ctx: CallContext,
  document: Id<string>,
  file: Sha256Hex | null,
  since: Instant,
): Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> {
  const state = SafetyState.of(safety);
  const answer = await judge(state, ctx, { document, file }, msOf(since));
  await state.arm();
  return answer;
}

async function judge(
  state: SafetyState,
  ctx: CallContext,
  asked: { readonly document: Id<string>; readonly file: Sha256Hex | null },
  since: number,
): Promise<Outcome<BytesJudged, DocumentUnknown | FileUnknown | FileAbsent | FilesUnavailable>> {
  // Asked after every wait, before what the wait brought is told: the file may have been expunged, taken from the
  // caller's sight, or judged meanwhile.
  const ask = () => {
    const found = askedFile(state, ctx, asked);
    return found.ok ? accept({ row: found.value, is: known(state, ctx, found.value, since) }) : found;
  };
  const first = ask();
  if (!first.ok) return first;
  if (first.value.is !== "under_way") return accept(first.value.is);
  const { row } = first.value;
  // What follows a reading follows only for a file taken up.
  if (row.no === null) takeArrived(state, ctx);
  const begun = lookBegun(state, row);
  const size = await state.given.raw.size(row.file);
  const second = ask();
  if (!second.ok) return second;
  if (second.value.is !== "under_way") return accept(second.value.is);
  if (!size.ok) return size;
  if (size.value !== row.bytes) markAltered(state, ctx, row, begun);
  else want(state, row, since);
  let ended: Missed | "late" = null;
  // One that was joined may have been begun before the instant asked with; the one after it was not.
  for (let read = 0; ; read += 1) {
    const now = ask();
    if (!now.ok) return now;
    const { is } = now.value;
    if (is !== "under_way" || ended === "late" || !isSmall(row) || since > state.now() || read === 2) return accept(is);
    if (ended !== null) return refuse(ended);
    const waited = await takeUp(state, ctx, row, state.now(), true);
    if (waited === null) return accept(is);
    ended = waited.late ? "late" : waited.value;
  }
}

/** Has a file read whole for whoever waits for a reading begun at an instant or later, once that instant has come, so
 *  that `file-scan` ends it where no call does. A large one read a short while ago rests first, whoever asks. */
function want(state: SafetyState, row: FileRow, since: number): void {
  const { document, file } = row;
  const soonest = Math.max(state.now(), since);
  state.write(null, (tx) =>
    runIn(
      tx,
      sql`INSERT INTO ${READING} (document, file, wanted, due) VALUES (${document}, ${file}, ${since}, ${soonest}) ON CONFLICT (document, file) DO UPDATE SET wanted = max(coalesce(wanted, 0), ${since}), due = iif(due IS NOT NULL AND (claim IS NOT NULL OR tries > 0), due, min(coalesce(due, ${Number.MAX_SAFE_INTEGER}), max(${soonest}, coalesce(ended, 0) + ${restOf(row)})))`,
    ),
  );
}

'''+s[j:]
s=s.replace('import { foundAltered, foundWhole, markAltered, type Of, readAt, soundAt } from "./altered.ts";','import { foundAltered, foundWhole, type Of, readAt, soundAt } from "./altered.ts";\nimport { markAltered, takeArrived } from "./arrivals.ts";')
open('src/bytes.ts','w').write(s)
