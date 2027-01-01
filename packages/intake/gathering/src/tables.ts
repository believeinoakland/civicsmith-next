// The package's tables, for all its parts. What each thing goes through, state by state, is in the head of `state.ts`:
// change that first, then these and the code. No statement applies a call's sight, so every read does.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]>,
  since: readonly ((table: Creating) => readonly Statement[])[] = [],
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [create, ...since].map((statements, n) => ({ step: n + 1, statements })),
      ...more,
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;
/** Rows of a document go as it goes. */
const OF_DOCUMENT = { bundleColumn: "document" } as const;

// ---- what never leaves ----

/** A request to capture an address, with its purpose and all that is done of it. `n` orders requests, `ended` is its
 *  position in the feed of those that ended; both numbers are given by `numbers`. `member` is whom it presents as now,
 *  `first_member` who asked first where it was taken over. `place_site` and `place_whose` are where it was last signed
 *  in, `may_have_asked` whether its last attempt may have asked the source and `attempted` when that was. `file` is what
 *  a fetch of it holds that is not filed yet, as JSON (`Held` of `requests.ts`), and `visit` the leave its page was
 *  served with. `looks` are looks still to be given to the log, as JSON (`looked.ts`). `told_by_item` says that it ended,
 *  or came to need a login, in no call of its member's. `arrival` is the arrival of its document that it made, and
 *  `was_signed` whether it was ever signed in, though it goes on otherwise now. `reason` is why its member brings the
 *  document in, until that is handed on with it, and `reason_by` and `reason_at` who gave it and when. */
export const REQUEST = table(
  "request",
  (t) => [
    sql`CREATE TABLE ${t} (
      request TEXT PRIMARY KEY, n INTEGER NOT NULL UNIQUE, address TEXT NOT NULL, address_cut INTEGER NOT NULL DEFAULT 0,
      asked_by TEXT NOT NULL CHECK (asked_by IN ('member', 'run', 'act')), member TEXT, first_member TEXT, run TEXT,
      act_kind TEXT, act TEXT, look_kind TEXT, look_act TEXT, asked_at TEXT NOT NULL, page TEXT NOT NULL,
      classification TEXT, criticality TEXT, question TEXT, project TEXT, archive_save TEXT NOT NULL, formats TEXT,
      archives TEXT, place_site TEXT, place_whose TEXT,
      state TEXT NOT NULL CHECK (state IN ('waiting', 'working', 'needs_login', 'captured', 'refused', 'expired', 'paused', 'withdrawn')),
      since TEXT NOT NULL, until TEXT, doing TEXT, browser TEXT, failures INTEGER NOT NULL DEFAULT 0,
      stops INTEGER NOT NULL DEFAULT 0, may_have_asked INTEGER NOT NULL DEFAULT 0, attempted TEXT, file TEXT, visit TEXT,
      document TEXT, confirmed TEXT, served TEXT, refusal TEXT, expires TEXT, ended INTEGER UNIQUE,
      looks TEXT, told_by_item INTEGER NOT NULL DEFAULT 0, arrival TEXT, was_signed INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, until)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, n)`,
    sql`CREATE INDEX ${t}_by_run ON ${t} (run, n)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act, n)`,
    sql`CREATE INDEX ${t}_expiring ON ${t} (expires) WHERE state IN ('waiting', 'working', 'needs_login', 'captured')`,
    sql`CREATE INDEX ${t}_owing ON ${t} (n) WHERE looks IS NOT NULL`,
  ],
  { ...NEVER, key: ["request"] },
  [
    (t) => [
      sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN reason_by TEXT`,
      sql`ALTER TABLE ${t} ADD COLUMN reason_at TEXT`,
    ],
  ],
);

/** An upload in progress: whose it is; the file as `keptFiles` holds it begun; what is stated of it, as the filing it
 *  becomes (`DocumentFiling`, in JSON), so that nothing is asked of the member twice; when something last came; and why
 *  its member brings it, `null` for no reason given, with when they said so; and the digest they stated of the whole file
 *  (`stated`), `NULL` in one begun before that was kept. */
export const UPLOAD = table(
  "upload",
  (t) => [
    sql`CREATE TABLE ${t} (
      upload TEXT PRIMARY KEY, member TEXT NOT NULL, begun TEXT NOT NULL, bytes INTEGER NOT NULL, filing TEXT NOT NULL,
      state TEXT NOT NULL CHECK (state IN ('open', 'whole')), capture TEXT, touched TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_touched ON ${t} (touched)`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  ],
  { ...NEVER, key: ["upload"] },
  [
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN reason TEXT`, sql`ALTER TABLE ${t} ADD COLUMN reason_at TEXT`],
    (t) => [sql`ALTER TABLE ${t} ADD COLUMN stated TEXT`],
  ],
);

/** How often a piece of work of a document was begun and not ended, and until when it waits: the reading of a page, one
 *  of its parts, its rendering, the opening of an archive or the cutting of a file. `browser` is what the team's browser
 *  said, where the parts of a page wait for that (`wait`). */
export const BEGUN = table(
  "begun",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, work TEXT NOT NULL, times INTEGER NOT NULL, until TEXT, browser TEXT, PRIMARY KEY (document, work))`,
  ],
  { ...NEVER, ...OF_DOCUMENT, key: ["document", "work"] },
);

/** The secret that positions are sealed under, and how far each feed was read. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], NEVER);

// ---- what an export carries ----

/** The last number given to the rows of each list that numbers them, so that none is given twice, after a purge or in
 *  a copy put back. It tells how many there were, so administrators alone are given it. */
export const NUMBERS = table(
  "numbers",
  (t) => [sql`CREATE TABLE ${t} (list TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
  { purge: "exempt", exportClass: "administrators_only" },
);

/** A captured page. `base` is the address its parts are relative to, `null` for none; `rendered` how its rendering
 *  ended; `why` and `named` why it can't be read, and how many parts or links it names where that is too many. */
export const PAGE = table(
  "page",
  (t) => [
    sql`CREATE TABLE ${t} (
      document TEXT PRIMARY KEY, capture TEXT NOT NULL, state TEXT NOT NULL CHECK (state IN ('unread', 'read', 'unreadable')),
      base TEXT, charset TEXT, rendered TEXT, shell INTEGER NOT NULL DEFAULT 0, why TEXT, named INTEGER)`,
    sql`CREATE INDEX ${t}_unread ON ${t} (document) WHERE state = 'unread'`,
  ],
  { ...OF_DOCUMENT, key: ["document"] },
);

/** A part a page names. `place` is where the page names it, or the stylesheet that does; `norm` its address as two are
 *  compared (`normalizeAddress`). One with neither a `capture` nor a `why` isn't settled. `served` is how it was served,
 *  in JSON (`ServedAs` of `pages.ts`); `made` the document it was made. */
export const PART = table(
  "part",
  (t) => [
    sql`CREATE TABLE ${t} (
      document TEXT NOT NULL, n INTEGER NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, norm TEXT NOT NULL,
      kind TEXT NOT NULL, capture TEXT, bytes INTEGER, media_type TEXT, why TEXT, reused INTEGER NOT NULL DEFAULT 0,
      served TEXT, made TEXT, PRIMARY KEY (document, n), CHECK (capture IS NULL OR why IS NULL))`,
    sql`CREATE INDEX ${t}_to_come ON ${t} (document) WHERE capture IS NULL AND why IS NULL`,
    sql`CREATE INDEX ${t}_by_norm ON ${t} (norm)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address)`,
  ],
  { ...OF_DOCUMENT, key: ["document", "n"] },
);

/** What is still to be asked for of a page that was read, as `found/html-capture` writes its plan (`planJson`), in pieces
 *  no longer than a row may be. Piece 0 stands from the moment the page was read here, and is empty once nothing is to
 *  come: a page `read` without one stands in a copy put back, and is read again. One that would name an address that was
 *  cut back isn't kept: `AGAIN` of `pages.ts` stands in its place, and it is made anew by each call that needs it. */
export const PLAN = table(
  "plan",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, piece INTEGER NOT NULL, text TEXT NOT NULL, PRIMARY KEY (document, piece))`,
  ],
  { ...OF_DOCUMENT, key: ["document", "piece"], derivedFrom: ["page"] },
);

/** A captured archive. `format` is `zip` or a `PackedFormat`, `null` until its bytes are read; `tar` says whether its
 *  entries are those of a TAR; `large` that what is left of it is the archive worker's to read; `waits` why it waits, and
 *  `since` since when, which stand in one that is `listed` until a file of it is settled. */
export const ARCHIVE = table(
  "archive",
  (t) => [
    sql`CREATE TABLE ${t} (
      document TEXT PRIMARY KEY, capture TEXT NOT NULL, format TEXT,
      state TEXT NOT NULL CHECK (state IN ('waiting', 'listed', 'refused')), waits TEXT, since TEXT, refused TEXT,
      refused_limit INTEGER, tar INTEGER NOT NULL DEFAULT 0, large INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (state, since)`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
  ],
  { ...OF_DOCUMENT, key: ["document"] },
);

/** The archives whose files `intake/captured-files` gave as sound, and hasn't given otherwise since. What the archive
 *  worker says, or a file that is missing, takes none from it: `intake/captured-files` gives nothing again of a file that
 *  it holds as sound, so the archive would never be opened. It doesn't travel: in a copy put back every file is given
 *  again. */
export const SOUND = table("sound", (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY)`], {
  ...NEVER,
  ...OF_DOCUMENT,
  key: ["document"],
});

/** One entry of an archive: `place` as the archive states it; `name` likewise, `null` for a compressed file that states
 *  none; `capture` its file, where it was cut; `held` the document it became or was found in; `listed`, while it waits,
 *  the row of the listing it is cut by, in JSON, so that a large archive is not unpacked again to be listed. */
export const ENTRY = table(
  "entry",
  (t) => [
    sql`CREATE TABLE ${t} (
      document TEXT NOT NULL, place INTEGER NOT NULL, name TEXT, bytes INTEGER NOT NULL,
      state TEXT NOT NULL CHECK (state IN ('waiting', 'filed', 'already_held', 'not_filed', 'no_file')),
      capture TEXT, held TEXT, why TEXT, limit_at INTEGER, what TEXT, listed TEXT, PRIMARY KEY (document, place))`,
    sql`CREATE INDEX ${t}_by_state ON ${t} (document, state, place)`,
    sql`CREATE INDEX ${t}_by_held ON ${t} (held)`,
  ],
  { ...OF_DOCUMENT, key: ["document", "place"] },
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  REQUEST,
  UPLOAD,
  BEGUN,
  KEPT,
  NUMBERS,
  PAGE,
  PART,
  PLAN,
  ARCHIVE,
  SOUND,
  ENTRY,
]);
