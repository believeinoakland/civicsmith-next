def ed(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a)
        s=s.replace(a,b)
    open(p,'w').write(s)
ed('src/bytes.ts',[
('import { fileOf, giveAnew, ITSELF, isHeld, runIn, type State, settle } from "./state.ts";\nimport { BEGUN, PART } from "./tables.ts";',
 'import { fileOf, giveAnew, ITSELF, isHeld, runIn, type State, settle } from "./state.ts";\nimport { BEGUN, PART, REMOVED } from "./tables.ts";'),
('''/** Removes bytes that no row wants any longer; answers whether that is done, which it is where one does. */
export const removeUnwanted = (state: State, capture: Sha256Hex): Promise<boolean> =>
  removed(state, capture, () => {
    const file = fileOf(state, capture);
    if (file !== null && file.state !== "going") return false;
    const [part] = state.rows(
      sql`SELECT 1 FROM ${PART} p JOIN ${BEGUN} b ON b.begun = p.begun WHERE p.capture = ${capture} AND b.state IN ('coming', 'made') LIMIT 1`,
    );
    return part === undefined;
  });
''','''/** Whether a row wants a digest's bytes: a file's, or a part's of one that still needs it. */
function isWanted(state: State, capture: Sha256Hex): boolean {
  const file = fileOf(state, capture);
  if (file !== null && file.state !== "going") return true;
  const [part] = state.rows(
    sql`SELECT 1 FROM ${PART} p JOIN ${BEGUN} b ON b.begun = p.begun WHERE p.capture = ${capture} AND b.state IN ('coming', 'made') LIMIT 1`,
  );
  return part !== undefined;
}
// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
/** Removes bytes that no row wants any longer; answers whether that is done, which it is where one does. A put that was
 *  under way may land after it, and its call be cut off before it can tell, so the digest is written down first, to be
 *  removed once more (`REMOVED`); with `isLast` it was. */
export const removeUnwanted = (state: State, capture: Sha256Hex, isLast = false): Promise<boolean> =>
  removed(state, capture, () => {
    if (isWanted(state, capture)) return false;
    if (!isLast)
      state.write(
        (tx) =>
          void runIn(
            tx,
            sql`INSERT INTO ${REMOVED} (capture, clear_at) VALUES (${capture}, ${state.instant(TERM)}) ON CONFLICT (capture) DO UPDATE SET clear_at = excluded.clear_at`,
          ),
      );
    return true;
  });
'''),
('''  if (!isFree(state, capture)) return false;
  const done = await put(state, capture, bytes);
  if (done !== "held") return done === "stored";
''','''  if (!isFree(state, capture)) return false;
  // What a file held has already is only read: put, it could land after that file was cleared.
  if (!isHeld(fileOf(state, capture))) {
    const done = await put(state, capture, bytes);
    if (done !== "held") return done === "stored";
  }
'''),
('''      state.write((tx) => {
        giveAnew(tx, capture);
        settle(state, tx, file, "altered");
      });
''','''      state.write((tx) => {
        giveAnew(tx, capture);
        settle(state, tx, file, "unread");
      });
'''),
('''    const gone = await deleteFile(state.given.files, capture);
    if (!gone.ok || (await''','''    // The file may have been let go and cleared while its bytes were read.
    if (!isWanted(state, capture)) return false;
    const gone = await deleteFile(state.given.files, capture);
    if (!gone.ok || (await'''),
])
ed('src/tables.ts',[
('''  { purge: "exempt" },
);
/** When a file is cleared whose''','''  { purge: "exempt" },
);
/** The digests whose bytes were removed, each until `clear_at`, a claim's term later, when they are removed once more
 *  unless a row wants them then: a put begun before the removal may have landed after it, by a call cut off since. */
export const REMOVED = table(
  "removed",
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, clear_at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_clear ON ${t} (clear_at)`,
  ],
  { purge: "exempt" },
);
/** When a file is cleared whose'''),
('  PART,\n  NAMED,','  PART,\n  REMOVED,\n  NAMED,'),
('read_hash TEXT, turn INTEGER NOT NULL DEFAULT 0)','read_hash TEXT, turn INTEGER NOT NULL DEFAULT 0, sound_from INTEGER)'),
(''' *  | altered, of any document that names it so  | read; put again where wrong; given again    | `unread`, the parts kept; given again once it is `held` or `altered` |
 *  | nothing that can be told                   | read; put again, and given again, where wrong | `unread`, the parts kept; given again only where found wrong |
 *  | anything else                              | kept once                                   | kept once                                   |
 *
''',''' *  | altered, of any document that names it so  | read; put again where wrong; given again    | `unread`, the parts kept; given again once it is `held` or `altered` |
 *  | nothing that can be told, or more documents name it than are asked about | read; put again, and given again, where wrong | `unread`, the parts kept; given again only where found wrong. In one part: kept once, as it was read when that came |
 *  | anything else                              | kept once                                   | kept once                                   |
 *
 *  It is not asked of a file found sound and given again since the last firing, which is kept once: whoever judges
 *  files has not been woken for it yet, and would say what it said before (`sound_from`, the first position the file
 *  had when it was last made `held`). So many documents are asked about that to read the file would cost no more
 *  (`naming.ts`): one that more name is read whole at every arrival. One part is the whole itself, so it can't make the
 *  file again: where that is altered by the end, the file is given as not sound until its bytes come again.
 *
'''),
('''off leaves them as they were, or a file that `capture-read-back` makes of those parts. A file of one byte or none
 *  has no parts, and is `altered` meanwhile.
''','''off leaves them as they were, or a file that `capture-read-back` makes of those parts. A file of one byte or none
 *  has no parts: it is `unread` meanwhile too, and what is cut off leaves it `altered`, with no bytes, until they come
 *  again.
'''),
('`coming`  | its bytes are being put whole ','`coming`  | its bytes are being put whole '),
])
ed('src/state.ts',[
('  readonly readHash: string | null;\n};','  readonly readHash: string | null;\n  readonly soundFrom: number | null;\n};'),
('  readHash: textOrNull(row.read_hash),\n','  readHash: textOrNull(row.read_hash),\n  soundFrom: row.sound_from === null ? null : Number(row.sound_from),\n'),
('''    return Number(this.rows(sql`SELECT position FROM ${LAST}`)[0]?.position ?? 0);
  }
''','''    return Number(this.rows(sql`SELECT position FROM ${LAST}`)[0]?.position ?? 0);
  }
  /** The last position given at the last firing. A file given since then wants a firing, whoever judges it. */
  lastFired(): number {
    return Number(this.kept(FIRED) ?? 0);
  }
'''),
('/** Who a write is attributed','/** The name under which the last position given at the last firing is kept. */\nexport const FIRED = "position at the last firing";\n\n/** Who a write is attributed'),
('''/** Writes the row of a file before its bytes are put, or as they are found to be there. One held already stays as it
 *  is; so does the day of one that is named. */''','''/** Writes the row of a file before its bytes are put, or as they are found to be there, and gives it its day anew, so
 *  that it isn't cleared meanwhile. One held already stays as it is otherwise. */'''),
('''WHERE state IN ('coming', 'going')`,
  );
}
''','''WHERE state IN ('coming', 'going')`,
  );
  keptAgain(state, tx, facts.capture);
}
'''),
('''String(row.document), String(row.named_as));
}

/** Lets a file''','''String(row.document), String(row.named_as));
  runIn(
    tx,
    sql`UPDATE ${FILE} SET sound_from = ${as === "held" ? firstGiven(state, capture) : null} WHERE capture = ${capture}`,
  );
}

/** Lets a file'''),
('''/** Gives a file to be judged as''','''/** The first position at which a file was given that still stands, `null` for none. */
function firstGiven(state: State, capture: string): number | null {
  const first = state.rows(sql`SELECT min(position) AS first FROM ${GIVEN} WHERE capture = ${capture}`)[0]?.first;
  return first === null || first === undefined ? null : Number(first);
}

/** Gives a file to be judged as'''),
])
ed('src/read-back.ts',[
('''/** The position at the last firing. A file given since then wants a firing, whoever judges it. */
const FIRED = "position at the last firing";
const isNewsOwed = (state: State): boolean => state.lastGiven() > Number(state.kept(FIRED) ?? 0);
''','''/** Whether a file was given since the last firing. */
const isNewsOwed = (state: State): boolean => state.lastGiven() > state.lastFired();
'''),
('import { type FileRow, fileOf, fileRow, giveAnew,','import { FIRED, type FileRow, fileOf, fileRow, giveAnew,'),
('''    const isSound = await partsMake(state, begun, file.capture);
''','''    // One part is what is held itself, and was just read.
    const isSound = begun.parts > 1 && (await partsMake(state, begun, file.capture));
'''),
])
ed('src/naming.ts',[
('''/** The most documents asked about for one file: to read the file costs less than to ask of more. */
const ASKED = 20;
''','''/** The most documents asked about for one file: to ask of more would cost more than to read the file. Each is answered
 *  from rows at hand, so there may be the more of them the larger the file. */
const mostAsked = (bytes: number): number => Math.max(20, Math.ceil(bytes / (16 * 1024)));
'''),
('''/** Asks whoever judges files whether one is altered, of each''','''/** Asks whoever judges files whether one that is `held` is altered, `null` for one that isn't: of each'''),
(''' *  apart, so one may know before another. Altered bytes are the first cause the judge gives, so none hides them. */
export function wordOn(state: State, capture: Sha256Hex): Word {
  const naming''',''' *  apart, so one may know before another. Altered bytes are the first cause the judge gives, so none hides them. What it
 *  says of a file found sound and given again since the last firing is from before that. */
export function wordOn(state: State, capture: Sha256Hex): Word | null {
  const file = fileOf(state, capture);
  if (file?.state !== "held") return null;
  if (file.soundFrom !== null && file.soundFrom > state.lastFired()) return "sound";
  const most = mostAsked(file.bytes);
  const naming'''),
('LIMIT ${ASKED + 1}`','LIMIT ${most + 1}`'),
('naming.length > ASKED;','naming.length > most;'),
('naming.slice(0, ASKED)','naming.slice(0, most)'),
])
ed('src/keep.ts',[
('''/** Asks the store of a file held. One whose bytes are being put again is without them for a moment, and is not absent. */''',
'''/** Asks the store of a file held. One whose bytes are being put again is without them for a moment, or until they come
 *  again where that was cut off, and is not absent. */'''),
('''  if (now?.state === "unread" || (isHeld(now) && !isFree(state, capture))) return refuse("files_unavailable");
''','''  if (isHeld(now) && (now.state !== "held" || !isFree(state, capture))) return refuse("files_unavailable");
'''),
('''    const word = fileOf(state, capture)?.state === "held" ? wordOn(state, capture) : null;
    const given''','''    const word = wordOn(state, capture);
    const given'''),
('''  const word = fileOf(state, capture)?.state === "held" ? wordOn(state, capture) : null;
  state.write((tx) => {
''','''  const word = wordOn(state, capture);
  state.write((tx) => {
'''),
('''    if (before.parts === 1) {
      if (word === null || word === "altered") settle(state, tx, file, "held");
    } else if (file.state !== "unread" && word !== "sound") settle(state, tx, file, "unread");
    keptAgain(state, tx, capture);
''','''    // One part was held to the digest as it was put, which may be long ago: what is known since against a file that is
    // held already is looked into.
    const isPut = before.parts === 1 && !isHeld(file);
    const isDoubted = file.state !== "held" || word === "altered" || (word === "in_doubt" && before.parts > 1);
    if (isPut) settle(state, tx, file, "held");
    else if (file.state !== "unread" && isDoubted) settle(state, tx, file, "unread");
'''),
])
ed('src/clear.ts',[
('import { BEGUN, FILE, PART } from "./tables.ts";','import { BEGUN, FILE, PART, REMOVED } from "./tables.ts";'),
('UNION ALL SELECT min(clear_at) FROM ${BEGUN} WHERE clear_at IS NOT NULL)`','UNION ALL SELECT min(clear_at) FROM ${BEGUN} WHERE clear_at IS NOT NULL UNION ALL SELECT min(clear_at) FROM ${REMOVED})`'),
('''    if (!(await clearFile(state, file))) return { endedRows, isReachable: false };
    endedRows = true;
  }
''','''    if (!(await clearFile(state, file))) return { endedRows, isReachable: false };
    endedRows = true;
  }
  const gone = state.rows(
    sql`SELECT capture FROM ${REMOVED} WHERE clear_at <= ${now} ORDER BY clear_at, capture LIMIT ${BATCH}`,
  );
  for (const row of gone) {
    const capture = String(row.capture) as Sha256Hex;
    if (!(await removeUnwanted(state, capture, true))) return { endedRows, isReachable: false };
    // One removed anew meanwhile has another time.
    state.write(
      (tx) => void runIn(tx, sql`DELETE FROM ${REMOVED} WHERE capture = ${capture} AND clear_at <= ${now}`),
    );
    endedRows = true;
  }
'''),
])
ed('contract.ts',[
(''' *  (`filesTaken`). Until it is, a read answers the old bytes, or that the files are unavailable. */''',
''' *  (`filesTaken`). Until it is, a read answers the old bytes, or that the files are unavailable. That holds of each read
 *  by itself: it may be put again between two of them, so what is put together of several is held to the digest. */'''),
])
ed('CLAUDE.md',[
("- A purge takes rows of","- Bytes are removed twice, the second time a claim's term later (`removed`): a put under way at the first may land after it, and its call be cut off.\n- A purge takes rows of"),
])
