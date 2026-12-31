// The tables of the whole package, each with its export class. No statement applies a call's sight, so every read does.
//
// **Which one place answers each fact.**
//
// | Fact | Its one place |
// |---|---|
// | what moves a reading or a count, and to what | `MOVES` (`moves.ts`), which `run` and `run_file` follow |
// | how many bytes and rows a file came to | `run_file`, its line; every sum is made as it is read |
// | which rows a reading added, changed or put behind | `slice/registers` (`keptOf`), never here |
// | what a call may see, who may act, why a thing doesn't run | `sees`, `mayAct` and `running` (`state.ts`) |
// | whether an import is watched | `watchedNow` (`watching.ts`), over `import`, its `watched` and `why_not` |
// | what a member confirmed that a part's files cover, and what they had been shown then | `import_covers`; of a reading, `run_file`, taken from it as it began |
// | what a part's files are taken to cover now, a member's later word on a file with it | `confirmedFor` (`imports.ts`) |
// | by what filter a file was asked | `asked`, written with the first rows marked of it |
// | how many rows found as they were a reading had itself marked or kept before | `run_file`, its `again` |
// | whose act a plan was | `plan_maker`, which outlives the plan |
// | which reading a turn of a watched import is | `reading`, its `counted` (`interests.ts`) |
// | in what order readings ended | `reading`, its `nth`, by which it is told what came in since a turn |
// | what a turn found beside what its own reading did | `turn_row`, once `turn` has no place left (`since.ts`) |
// | whether an alert stands | `alert`, its `state` and last day (`stateNow`, `alerts.ts`), moved by `ALERT_MOVES` (`moves.ts`) |
// | what an alert last told | `alert_told`, its last row |
// | whether a service is connected | `service_key`, whether it has a row; by whom and when, `alert_service` |
//
// A reading and a plan's count are of one shape and of one table of moves, in tables of their own: a reading's travel in
// an export, and a count's never do.
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
type Spec = Parameters<typeof declareTable>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Spec> = {},
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "mutable",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      migrations: [{ step: 1, statements: create }],
      ...more,
    }),
    `the table ${name}`,
  );
const NEVER = { exportClass: "never" } as const;

/** An import: `alike` tells two of one register, parts, filter and project to be one. `why_not` is why it isn't watched,
 *  as it was when it began or its watching ended. One that is watched is judged afresh each time it is told or read, and
 *  the upkeep writes here what then ended it, so that nothing but a member's act has it watched again. */
export const IMPORT = table(
  "import",
  (t) => [
    sql`CREATE TABLE ${t} (import TEXT PRIMARY KEY, register TEXT NOT NULL, parts TEXT, filter TEXT NOT NULL, project TEXT, alike TEXT NOT NULL UNIQUE, behind TEXT NOT NULL, since TEXT NOT NULL, watched INTEGER NOT NULL, why_not TEXT, until TEXT, made TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_register ON ${t} (register)`,
  ],
  { key: ["import"], bundleColumn: "import" },
);
export const IMPORT_COVERS = table(
  "import_covers",
  (t) => [
    sql`CREATE TABLE ${t} (import TEXT NOT NULL, part TEXT NOT NULL, covers TEXT NOT NULL, shown TEXT, by_actor TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (import, part))`,
  ],
  { key: ["import", "part"], bundleColumn: "import" },
);

/** One reading or count: `owner` is the import or the plan, `source` an `ImportFrom`, `file` which of its files is in
 *  hand, counted from 0, `kept` how many files of rows it has kept, by which each is told from the others, `since` from when
 *  it is `by_actor`'s, `counted` the instant of the turn that it is, of a reading that one began or met under way, and
 *  `nth` which of all readings it was to end. */
const runTable = (name: string, more: Partial<Spec>) =>
  table(
    name,
    (t) => [
      sql`CREATE TABLE ${t} (run TEXT PRIMARY KEY, owner TEXT NOT NULL, register TEXT NOT NULL, stamp TEXT NOT NULL, filter TEXT NOT NULL, source TEXT NOT NULL, document TEXT, project TEXT, by_actor TEXT NOT NULL, since TEXT NOT NULL, because TEXT NOT NULL, began TEXT NOT NULL, ended TEXT, state TEXT NOT NULL, file INTEGER NOT NULL, kept INTEGER NOT NULL DEFAULT 0, cut TEXT, counted TEXT, nth INTEGER)`,
      sql`CREATE INDEX ${t}_by_owner ON ${t} (owner, began)`,
      sql`CREATE INDEX ${t}_by_state ON ${t} (state, register)`,
    ],
    { key: ["run"], ...more },
  );
/** One file of a run. `number` narrows the filter where the file is an answer for one; `covers`, `shown` and
 *  `confirmed` are what a member confirmed of its part and what they had been shown then; `stated` what they said of its
 *  date and standing besides; `said` what the file says of itself, once it was opened; `data`, `dated` and `standing`
 *  what it is taken to be; `got` from where it came, which has its id in the place of its digest once that document is
 *  expunged; `served` how its source gave it and the validators it gave it with; `unchanged` the file held
 *  that its source said it still is, whose words, date and data it then has; `reason` why a member
 *  brings it in beside a better one, with the files they saw then until it is known which is the better. The figures are
 *  counted anew where it begins anew, but for the rows it marked as gone or not found, whose marks stay; `kept_rows` is
 *  how many it kept, and `again` how many it had marked or kept as it was last compared anew, which are then found held. */
const fileTable = (name: string, more: Partial<Spec>) =>
  table(
    name,
    (t) => [
      sql`CREATE TABLE ${t} (run TEXT NOT NULL, n INTEGER NOT NULL, part TEXT NOT NULL, address TEXT, number TEXT, covers TEXT, shown TEXT, confirmed TEXT, stated TEXT, reason TEXT, said TEXT, dated TEXT, standing TEXT, got TEXT, served TEXT, unchanged TEXT, listed TEXT, bytes INTEGER NOT NULL DEFAULT 0, rows INTEGER NOT NULL DEFAULT 0, wanted INTEGER NOT NULL DEFAULT 0, wanted_bytes INTEGER NOT NULL DEFAULT 0, undetermined INTEGER NOT NULL DEFAULT 0, unread INTEGER NOT NULL DEFAULT 0, was_cut INTEGER NOT NULL DEFAULT 0, emptied TEXT NOT NULL DEFAULT '{}', left_out TEXT NOT NULL DEFAULT '[]', added INTEGER NOT NULL DEFAULT 0, changed INTEGER NOT NULL DEFAULT 0, behind INTEGER NOT NULL DEFAULT 0, gone INTEGER NOT NULL DEFAULT 0, not_found INTEGER NOT NULL DEFAULT 0, held INTEGER NOT NULL DEFAULT 0, passed_over INTEGER NOT NULL DEFAULT 0, kept_rows INTEGER NOT NULL DEFAULT 0, again INTEGER NOT NULL DEFAULT 0, compared_to TEXT, PRIMARY KEY (run, n))`,
    ],
    { key: ["run", "n"], ...more },
  );
export const READING = runTable("reading", { bundleColumn: "owner" });
export const READING_FILE = fileTable("reading_file", {});
export const COUNT = runTable("count", NEVER);
export const COUNT_FILE = fileTable("count_file", NEVER);

/** By what number each file whose first rows were marked was asked, `null` as JSON for the whole filter: asked for as long
 *  as the file is held, so it stays where the reading began that file anew. Two numbers whose answers are the same bytes
 *  are answered by one file, which has a row for each. The rows of a reading go once the document it read is expunged. */
export const ASKED = table(
  "asked",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, sha256 TEXT NOT NULL, number TEXT NOT NULL, PRIMARY KEY (reading, sha256, number))`,
  ],
  { key: ["reading", "sha256", "number"] },
);

/** The rows of a turn whose reading ended while others had brought in or moved some since the turn before, worked out in
 *  pieces: `reads` which readings those are, `place` where to go on from, `null` once all is worked out. */
export const TURN = table(
  "turn",
  (t) => [sql`CREATE TABLE ${t} (reading TEXT PRIMARY KEY, reads TEXT NOT NULL, place TEXT)`],
  { key: ["reading"] },
);
/** One of those rows: `is_new` and `is_changed`, what any of the readings made of it; `did` what the turn tells of it,
 *  `none` for nothing; `own` under what the turn's own reading has it, `null` for nothing; and `met`, that it is one the
 *  import's filter covers, without which it goes as the last of it is worked out. */
export const TURN_ROW = table(
  "turn_row",
  (t) => [
    sql`CREATE TABLE ${t} (reading TEXT NOT NULL, row_id TEXT NOT NULL, is_new INTEGER NOT NULL, is_changed INTEGER NOT NULL, did TEXT NOT NULL, own TEXT, met INTEGER NOT NULL, PRIMARY KEY (reading, row_id))`,
  ],
  { key: ["reading", "row_id"] },
);

/** What a run under way works with: the register as it was when it began; its headings, where they stand at an address of
 *  their own, once they were asked for; what the source told it of the file in hand; where to read on from, which may
 *  hold up to 32 KB of the file's text as its source wrote it; failures in a row, and up to which byte the file had come
 *  at the furthest as one was met; when
 *  it is to be taken up again at the latest, and `waits`, what would have it taken up before: that it `runs` again, that
 *  its member's `browser` was read, or that a `verdict` came; and the claim on it. Nothing lists, searches or exports it, and its row goes as the run
 *  ends, however it does. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
// canon:amzw46 — A claim carries its time and expires by itself
export const WORK = table(
  "work",
  (t) => [
    sql`CREATE TABLE ${t} (run TEXT PRIMARY KEY, register TEXT NOT NULL, read TEXT NOT NULL, headings TEXT, given TEXT, place TEXT, failures INTEGER NOT NULL DEFAULT 0, reached INTEGER NOT NULL DEFAULT 0, due TEXT NOT NULL, waits TEXT, claim TEXT, claimed_until TEXT)`,
  ],
  { key: ["run"], ...NEVER },
);
/** A piece of rows set aside, a derived file of this package's: `what` came, is covered, or is to be kept; `blocks` says
 *  where each of its blocks lies and between which rows. One whose run has none any more is let go by the upkeep. */
export const PIECE = table(
  "piece",
  (t) => [
    sql`CREATE TABLE ${t} (digest TEXT PRIMARY KEY, run TEXT NOT NULL, what TEXT NOT NULL, n INTEGER NOT NULL, blocks TEXT NOT NULL, gone INTEGER NOT NULL DEFAULT 0)`,
    sql`CREATE INDEX ${t}_by_run ON ${t} (run, what, n)`,
  ],
  { key: ["digest"], ...NEVER },
);

/** A look still to be written: of a file that begins anew by an act that no call makes, as a document's removal is. */
export const LOOK_OWED = table(
  "look_owed",
  (t) => [sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, owner TEXT NOT NULL, address TEXT NOT NULL)`],
  NEVER,
);

/** A plan: what was asked, its files as the plan was shown them, and what was worked out as it was made. */
export const PLAN = table(
  "plan",
  (t) => [
    sql`CREATE TABLE ${t} (plan TEXT PRIMARY KEY, maker TEXT NOT NULL, made TEXT NOT NULL, register TEXT NOT NULL, stamp TEXT NOT NULL, parts TEXT, filter TEXT NOT NULL, source TEXT NOT NULL, document TEXT, project TEXT, files TEXT NOT NULL, worked TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_made ON ${t} (made)`,
  ],
  { key: ["plan"], ...NEVER },
);
/** Whose act a plan was: by it the log of looks tells its maker alone of what a count asked, once the plan is
 *  forgotten too. */
export const PLAN_MAKER = table(
  "plan_maker",
  (t) => [sql`CREATE TABLE ${t} (plan TEXT PRIMARY KEY, maker TEXT NOT NULL)`],
  { key: ["plan"], ...NEVER },
);

/** An alert asked for, one for each number and project. `state` is `standing`, `stopped` or `ended`, moved by a member's
 *  act or its last day alone: why one that stands isn't asked about is judged afresh each time. `count_from` is the entry
 *  after which entries are new, `null` until the first answer; `counting` how far a count over several pages has come;
 *  `tried` when it was last asked about and got no answer, `null` once one came. */
export const ALERT = table(
  "alert",
  (t) => [
    sql`CREATE TABLE ${t} (alert TEXT PRIMARY KEY, service TEXT NOT NULL, identifier TEXT NOT NULL, project TEXT, behind TEXT NOT NULL, since TEXT NOT NULL, state TEXT NOT NULL, until TEXT, asked TEXT, tried TEXT, count_from INTEGER, counting TEXT, made TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_number ON ${t} (service, identifier)`,
  ],
  { key: ["alert"], bundleColumn: "alert" },
);
/** Each time a service told of new entries of an alert's number: its own word, and no evidence. */
export const ALERT_TOLD = table(
  "alert_told",
  (t) => [
    sql`CREATE TABLE ${t} (alert TEXT NOT NULL, at TEXT NOT NULL, entries INTEGER NOT NULL, newest TEXT, PRIMARY KEY (alert, at))`,
  ],
  { key: ["alert", "at"], bundleColumn: "alert" },
);
/** That a service was connected, by whom and when, `null` once it is off. */
export const ALERT_SERVICE = table(
  "alert_service",
  (t) => [sql`CREATE TABLE ${t} (service TEXT PRIMARY KEY, connected_by TEXT, connected_at TEXT)`],
  { key: ["service"] },
);
/** What a service's key is sealed as, held only while the service is connected, and how the service answers it: since when
 *  it refuses the key, or gives no answer; whether it is `sealed`, no sealing key being set to open it by; from when the
 *  service is to be asked again; and the claim on asking it. */
// canon:amzw46 — A claim carries its time and expires by itself
export const SERVICE_KEY = table(
  "service_key",
  (t) => [
    sql`CREATE TABLE ${t} (service TEXT PRIMARY KEY, secret TEXT NOT NULL, refused_at TEXT, unreachable_since TEXT, sealed INTEGER NOT NULL DEFAULT 0, due TEXT, claim TEXT, claimed_until TEXT)`,
  ],
  { key: ["service"], ...NEVER },
);

/** Who asked for a piece of the assisted part, for which project, and which of the three it is, by the request's id. What
 *  they wrote goes to whoever does the work, and isn't kept here. A purge of the project takes it. */
export const WORK_ASKED = table(
  "work_asked",
  (t) => [
    sql`CREATE TABLE ${t} (request TEXT PRIMARY KEY, by_actor TEXT NOT NULL, project TEXT, want TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["request"], ...NEVER, bundleColumn: "project" },
);
/** A proposal: `for_member` is who alone sees one of a search; `content` what it says, the JSON `null` once that was an
 *  AI's words alone, gone for good; `state` whether it is `open`, `taken` or `set_aside`, and `decided` how, by whom and when, with how one taken up had been set aside before; `claim` that an acceptance has
 *  it in hand, until `claimed_until` at most. A purge of its project takes it. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (n INTEGER PRIMARY KEY AUTOINCREMENT, proposal TEXT NOT NULL UNIQUE, request TEXT, by_actor TEXT NOT NULL, machine INTEGER NOT NULL, for_member TEXT NOT NULL, project TEXT, content TEXT NOT NULL, made TEXT NOT NULL, state TEXT NOT NULL, decided TEXT, claim TEXT, claimed_until TEXT)`,
  ],
  { key: ["proposal"], ...NEVER, bundleColumn: "project" },
);

/** Every act that removed what members had said of a register: the mark it leaves, with its reason. It travels, as the
 *  mark is what stays of what was removed, and doesn't say whether a hold stood. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const WORDS_EXPUNGED = table(
  "words_expunged",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, register TEXT NOT NULL, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["act"] },
);
/** Which of those acts were made while a litigation hold stood, or could not be asked. */
export const UNDER_HOLD = table(
  "under_hold",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, act TEXT NOT NULL, hold TEXT NOT NULL)`],
  NEVER,
);
/** The secret that positions are sealed under, how far each feed was read, and when the upkeep last looked at what is
 *  watched. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], NEVER);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  IMPORT,
  IMPORT_COVERS,
  READING,
  READING_FILE,
  ASKED,
  TURN,
  TURN_ROW,
  COUNT,
  COUNT_FILE,
  WORK,
  PIECE,
  LOOK_OWED,
  PLAN,
  PLAN_MAKER,
  ALERT,
  ALERT_TOLD,
  ALERT_SERVICE,
  SERVICE_KEY,
  WORK_ASKED,
  PROPOSAL,
  WORDS_EXPUNGED,
  UNDER_HOLD,
  KEPT,
]);
