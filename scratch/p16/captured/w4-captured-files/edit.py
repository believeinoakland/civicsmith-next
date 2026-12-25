import re,os
B='/home/user/w4-captured-files/packages/intake/captured-files/'
def sub(f,pairs):
    p=B+f; s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,s.count(a),a[:90]); s=s.replace(a,b)
    open(p,'w').write(s)

sub('src/tables.ts',[
(''' *  | let go by the last that named it        | `null`            | then                |
 *  | the same, kept again since it was named | when last kept    | a day after that    |
 *
 *  A purge takes names away without a word to this package, so each run of `capture-clear` looks for files that nothing
 *  names and that have no `clear_at`. A purge of the whole store leaves this table, and the parts', so that the bytes it
 *  leaves named by nothing are found and cleared. */''',
''' *  | let go by the last that named it        | `null`            | then; `LONG_AGO` where a purge took that name |
 *  | the same, kept again since it was named | when last kept    | a day after that    |
 *
 *  A purge takes names away without a word to this package, so the tables of names set `clear_at` themselves as their
 *  rows go (`lettingGo`). A purge of the whole store leaves this table, and the parts', so that the bytes it leaves
 *  named by nothing are cleared.
 *
 *  `turn` is another number each time the row is written anew or kept again while `going`: whoever finds the one it left
 *  before a wait knows that the bytes were wanted all along, and that nobody removed them. */'''),
('clear_at TEXT, read_to INTEGER NOT NULL DEFAULT 0, read_hash TEXT)`','clear_at TEXT, read_to INTEGER NOT NULL DEFAULT 0, read_hash TEXT, turn INTEGER NOT NULL DEFAULT 0)`'),
('`coming`, `making` or `held` as it is kept again','`coming` or `making` as it is kept again'),
('| `held`    | its bytes are its digest\'s              | `going`                                                  | held, and given |',
 '| `held`    | its bytes are its digest\'s              | `going`; `unread` where they are found not to be so       | held, and given |'),
('''// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
/** Which document''','''/** When a file is cleared whose last name a purge took: at once, and first. */
export const LONG_AGO = "1970-01-01T00:00:00.000Z";
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
/** The trigger by which a table of names, as a row of it goes, says when a file is cleared that nothing names now. */
const lettingGo = (t: Creating): Statement =>
  sql`CREATE TRIGGER ${t}_gone AFTER DELETE ON ${t} BEGIN UPDATE ${FILE} SET clear_at = CASE WHEN kept_from IS NULL THEN '1970-01-01T00:00:00.000Z' ELSE strftime('%Y-%m-%dT%H:%M:%fZ', kept_from, '+1 day') END WHERE capture = OLD.capture AND NOT EXISTS (SELECT 1 FROM ${NAMED} AS n WHERE n.capture = OLD.capture) AND NOT EXISTS (SELECT 1 FROM ${WORK} AS n WHERE n.capture = OLD.capture) AND NOT EXISTS (SELECT 1 FROM ${OUTSIDE} AS n WHERE n.capture = OLD.capture); END`;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
/** Which document'''),
('''document, named_as, copy)`,
  ],
  { exportClass: "exported"''','''document, named_as, copy)`,
    lettingGo(t),
  ],
  { exportClass: "exported"'''),
('''/** What else needs a file: a piece of work by its own id, or, with none, the inbox outside the record. */
export const NEEDED = table("needed", (t) => [
  sql`CREATE TABLE ${t} (capture TEXT NOT NULL, needed_as TEXT NOT NULL, work TEXT NOT NULL, PRIMARY KEY (capture, needed_as, work))`,
  sql`CREATE INDEX ${t}_by_work ON ${t} (needed_as, work)`,
]);
''','''/** Which piece of work, by its own id, still needs which file. */
export const WORK = table("work", (t) => [
  sql`CREATE TABLE ${t} (capture TEXT NOT NULL, work TEXT NOT NULL, PRIMARY KEY (capture, work))`,
  sql`CREATE INDEX ${t}_by_work ON ${t} (work)`,
  lettingGo(t),
]);
/** The files that wait outside the record. No purge clears it, as none clears what waits in the inbox. */
export const OUTSIDE = table(
  "outside",
  (t) => [sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY)`, lettingGo(t)],
  { purge: "exempt" },
);
'''),
('''/** The last number given to a file begun, the position at the last firing, when files that nothing names were last
 *  looked for, and until when a consumer rests. */''','''/** The last number given to a file begun or as a file's `turn`, the position at the last firing, and until when a
 *  consumer rests. */'''),
('NAMED, NEEDED, GIVEN','NAMED, WORK, OUTSIDE, GIVEN'),
(' *  Whether it is named is what `named` and `needed` say',' *  Whether it is named is what `named`, `work` and `outside` say'),
('| then; once the parts are gone, eight days on |','| then; eight days on once it has no parts |'),
])

sub('src/state.ts',[
('KEPT, LAST, NAMED, NEEDED }','KEPT, LAST, LONG_AGO, NAMED, OUTSIDE, WORK }'),
('''// ---- a file's row ----
''','''/** The next of the numbers given here, none twice. */
export function nextNumber(tx: Transaction): number {
  const [row] = runIn(
    tx,
    sql`INSERT INTO ${KEPT} (name, value) VALUES ('last number', '1') ON CONFLICT (name) DO UPDATE SET value = CAST(CAST(value AS INTEGER) + 1 AS TEXT) RETURNING value`,
  );
  return Number(row?.value);
}

// ---- a file's row ----
'''),
('''  readonly keptFrom: string | null;
''','''  readonly turn: number;
'''),
('''  keptFrom: textOrNull(row.kept_from),
''','''  turn: Number(row.turn),
'''),
('since, kept_from, clear_at) VALUES','since, kept_from, clear_at, turn) VALUES'),
('${state.instant(DAY)}) ON CONFLICT (capture) DO UPDATE SET state','${state.instant(DAY)}, ${nextNumber(tx)}) ON CONFLICT (capture) DO UPDATE SET turn = CASE state WHEN \'going\' THEN excluded.turn ELSE turn END, state'),
('OR EXISTS (SELECT 1 FROM ${NEEDED} WHERE capture = ${capture}) AS','OR EXISTS (SELECT 1 FROM ${WORK} WHERE capture = ${capture}) OR EXISTS (SELECT 1 FROM ${OUTSIDE} WHERE capture = ${capture}) AS'),
('''/** Sets when a file is cleared that nothing names any longer. */
export function clearInTime(state: State, tx: Transaction, { capture, keptFrom }: FileRow): void {
  const from = keptFrom === null ? null : instantAt(Date.parse(keptFrom) + DAY, "millisecond");
  runIn(tx, sql`UPDATE ${FILE} SET clear_at = ${from ?? state.instant()} WHERE capture = ${capture}`);
}''','''/** Notes when a file was let go by the last that named it, where nothing names it now. */
export const letGoNow = (state: State, tx: Transaction, capture: string): void =>
  void runIn(
    tx,
    sql`UPDATE ${FILE} SET clear_at = ${state.instant()} WHERE capture = ${capture} AND clear_at = ${LONG_AGO}`,
  );'''),
])

sub('src/naming.ts',[
('clearInTime, fileOf, give, Hold, isHeld, isNamed, runIn,','fileOf, give, Hold, isHeld, letGoNow, runIn,'),
('NAMED, NEEDED }','NAMED, OUTSIDE, WORK }'),
('''  if (named.as === "work" || named.as === "outside") {
    const work = named.as === "work" ? named.work : "";
    runIn(
      tx,
      sql`INSERT INTO ${NEEDED} (capture, needed_as, work) VALUES (${capture}, ${named.as}, ${work}) ON CONFLICT DO NOTHING`,
    );
  } else {''','''  if (named.as === "work")
    runIn(tx, sql`INSERT INTO ${WORK} (capture, work) VALUES (${capture}, ${named.work}) ON CONFLICT DO NOTHING`);
  else if (named.as === "outside")
    runIn(tx, sql`INSERT INTO ${OUTSIDE} (capture) VALUES (${capture}) ON CONFLICT DO NOTHING`);
  else {'''),
('''    if (named === "outside" || "work" in named) {
      const [as, work] = named === "outside" ? ["outside", ""] : ["work", named.work];
      return runIn(
        own,
        sql`DELETE FROM ${NEEDED} WHERE needed_as = ${as} AND work = ${work} AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
      ).map((row) => String(row.capture));
    }
''','''    if (named === "outside")
      return runIn(
        own,
        sql`DELETE FROM ${OUTSIDE} WHERE capture BETWEEN ${from} AND ${to} RETURNING capture`,
      ).map((row) => String(row.capture));
    if ("work" in named)
      return runIn(
        own,
        sql`DELETE FROM ${WORK} WHERE work = ${named.work} AND capture BETWEEN ${from} AND ${to} RETURNING capture`,
      ).map((row) => String(row.capture));
'''),
('''    const file = fileOf(state, capture);
    if (file !== null && !isNamed(state, capture)) clearInTime(state, own, file);
''','''    letGoNow(state, own, capture);
'''),
('sql`SELECT 1 FROM ${NEEDED} WHERE capture = ${capture} AND needed_as = \'outside\'`','sql`SELECT 1 FROM ${OUTSIDE} WHERE capture = ${capture}`'),
])

sub('src/clear.ts',[
('import { clearInTime, type FileRow, fileOf, fileRow, isNamed, keep, runIn, type State }','import { type FileRow, fileOf, isNamed, runIn, type State }'),
('BEGUN, FILE, NAMED, NEEDED, PART','BEGUN, FILE, PART'),
('import { DAY, must, UNFINISHED }','import { must, UNFINISHED }'),
('''const LOOKED = "files nothing names were looked for";
''',''),
('''  findUnnamed(state);
''',''),
('''  /** Files a purge left are looked for at any firing, once a day, and never wake the alarm for it. */
  const isLookingDue = () => {
    const looked = state.kept(LOOKED);
    return (
      (looked === null || looked <= state.instant(-DAY)) && state.rows(sql`SELECT 1 FROM ${FILE} LIMIT 1`).length > 0
    );
  };
  return {''','''  const wants = (now: Instant) => afterRest(state, NAME, now, earliest(state));
  return {'''),
('    wake: (now) => afterRest(state, NAME, now, earliest(state)),\n    due: (now) => afterRest(state, NAME, now, isLookingDue() ? now : earliest(state)),','    wake: wants,\n    due: wants,'),
])
p=B+'src/clear.ts'; s=open(p).read()
s,n=re.subn(r'/\*\* Gives a time to every file that lost.*?\n}\n\n','',s,flags=re.S); assert n==1; open(p,'w').write(s)
