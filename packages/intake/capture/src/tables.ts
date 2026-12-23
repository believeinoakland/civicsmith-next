// Capture's tables, in the corpus scope: the documents and each arrival of them, what members said of each, a page's
// parts and links, an archive's files, the requests and uploads under way, and the files that wait. None holds a byte
// of a file: those are in the file stores, and `held_file`, `waiting_file` and `named_file` say which are still named.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table's migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
const created = (...steps: readonly Migration["statements"][]): readonly Migration[] =>
  steps.map((statements, at) => ({ step: at + 1, statements }));

type Kept = {
  readonly key: readonly string[];
  readonly exportClass: ExportClass;
  readonly purge?: "clear" | "exempt";
  readonly mode?: "mutable" | "append-only";
  readonly derivedFrom?: readonly string[];
  /** Whether each row is of one document, whose purge or expunging takes it. */
  readonly ofDocument?: boolean;
};

const table = (
  name: string,
  kept: Kept,
  statements: Migration["statements"],
  ...later: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: kept.mode ?? "mutable",
      key: kept.key,
      purge: kept.purge ?? "clear",
      exportClass: kept.exportClass,
      derivedFrom: kept.derivedFrom ?? [],
      bundleColumn: (kept.ofDocument ?? true) ? "document" : null,
      migrations: created(statements, ...later),
    }),
    `the table ${name}`,
  );

// ---- documents ----

/** Each document: its capture, or why there is none (a source with no address is then described by its name); what it came with, where it is of, what its bytes are, the document it was made from
 *  (`parent`, and `made` how), whether it is limited to projects now, and how its source stands. `held_by` is the
 *  member who alone may open it, where that is not the one who brought it in (`holderOf`). `derive_due` is when what is made of it is next looked at. */
// canon:7q4pf8 — A file name the member gives is the member's statement; the stored file is named from its digest
// canon:1aq6vs — The address is stored in normalized form beside the raw form, never in place of it
// canon:32mpwv — A publisher's withdrawal is a separate axis from the lifecycle state
export const DOCUMENT = table(
  "document",
  { key: ["document"], exportClass: "exported" },
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL UNIQUE, capture TEXT, bytes INTEGER, uncaptured TEXT, name TEXT, name_from_address INTEGER NOT NULL, media_type TEXT, address TEXT, address_key TEXT, address_cut INTEGER NOT NULL DEFAULT 0, entered TEXT NOT NULL, sized TEXT, archive TEXT, page TEXT, evidence TEXT, brought_by TEXT NOT NULL, captured_by TEXT NOT NULL, parent TEXT, made TEXT, redacted TEXT, limited INTEGER NOT NULL, source_status TEXT, source_at TEXT, content_of TEXT, content_digest TEXT, derive_due INTEGER)`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
    sql`CREATE INDEX ${t}_by_parent ON ${t} (parent)`,
    sql`CREATE INDEX ${t}_by_limit ON ${t} (limited, seq)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (derive_due) WHERE derive_due IS NOT NULL`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN held_by TEXT`],
);

/** Each arrival of a document, numbered within it: who brought it or whom the fetch presented as; how it came; the
 *  letter it earns by itself and what that rests on; the words a stranger sent with it; the address it came at; when
 *  the source, or the archive, served it; what was observed of its fetch; and whether provenance holds a receipt of it.
 *  Of a file cut from an archive, `letter` is what the archive's was as the file was cut, or as the archive was
 *  removed (`lowered`, whether that was lowered): it counts once the archive is gone. `published` is 1 where the
 *  document it was cut or made from is gone and had been published; `unprotected`, where any of it came over http. */
// canon:047g5p — Re-capturing a held document creates an observation, not a new document
// canon:h8jsex — A capture with receipts by more than one route takes the strongest grade among them
export const ARRIVAL = table(
  "arrival",
  { key: ["arrival"], exportClass: "exported" },
  (t) => [
    sql`CREATE TABLE ${t} (arrival INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, turn INTEGER NOT NULL, at TEXT NOT NULL, by_member TEXT, came TEXT NOT NULL, note TEXT, from_document TEXT, from_at TEXT, signed_in INTEGER, route TEXT NOT NULL, confirmed TEXT NOT NULL, receipt INTEGER NOT NULL, letter TEXT, letter_by TEXT, lowered INTEGER NOT NULL DEFAULT 0, rests TEXT NOT NULL, address TEXT, address_key TEXT, address_cut INTEGER NOT NULL DEFAULT 0, served_by TEXT NOT NULL, served_at TEXT NOT NULL, transport TEXT, etag TEXT, last_modified TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN published INTEGER NOT NULL DEFAULT 0`],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN unprotected INTEGER NOT NULL DEFAULT 0`],
);

/** Where an arrival was fetched signed in, for a part of the page filed later: kept apart from the arrival, which leaves
 *  in an export. */
// canon:drdgpk — Supply your own source login so a refused capture can succeed
export const ARRIVAL_PLACE = table("arrival_place", { key: ["document", "turn"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, member TEXT NOT NULL, site TEXT NOT NULL, whose TEXT NOT NULL, PRIMARY KEY (document, turn))`,
]);

/** Every weighing a member, or an act, gave a document, in order. */
// canon:rwrmga — Every submission carries its classification and its criticality
export const WEIGHING = table(
  "weighing",
  { key: ["document", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, classification TEXT NOT NULL, criticality TEXT NOT NULL, by_member TEXT, at TEXT NOT NULL, reason TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
  ],
);

/** What each document was captured for, and who asked: kept apart from the document, and never exported. */
// canon:fycvfs — A project's interest in material is a property of the project
// canon:1zj258 — Captures still held are listed per member and per project, each with its age, and never notified
export const ASKED_FOR = table("asked_for", { key: ["document", "turn"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, question TEXT, project TEXT, asker TEXT NOT NULL, at TEXT NOT NULL, PRIMARY KEY (document, turn))`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question)`,
  sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
]);

/** Every setting aside and restoring of a document. */
// canon:46dfe4 — A capture for one member's question set aside by another is never silent
export const ASIDE = table(
  "aside",
  { key: ["document", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, act TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
  ],
);

/** Each release and retirement, with the member's words whole; `batch` is what they said of those released together. */
// canon:jxh2ye — Documents alike in trustworthiness may be released as a batch, each with its own release
export const JUDGED = table(
  "judged",
  { key: ["document", "act"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, act TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, batch TEXT)`,
    sql`CREATE UNIQUE INDEX ${t}_by_act ON ${t} (document, act)`,
  ],
);

/** Each time a document was limited to projects once it was held, opened to the team, or handed to another member who then
 *  holds it (`to_member`), with the member's words. The projects are the record's to keep. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
// canon:zfxwwe — A member who is leaving hands off the confidential material they hold first, since otherwise nobody can open it
export const CONFIDED = table(
  "confided",
  { key: ["document", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, act TEXT NOT NULL, by_member TEXT NOT NULL, to_member TEXT, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
  ],
);

/** The documents of which something changed that a search tells of and that no write to their bundle reports, the one
 *  that changed last at the end. */
export const CHANGED = table("changed", { key: ["position"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL UNIQUE)`,
]);

/** Every declaration of the system a document comes from; the latest governs. */
// canon:hwj2wk — A document's origin system: a member's declaration first, else a host that names one origin; never a per-document table a machine applies
export const ORIGIN = table(
  "origin",
  { key: ["document", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, system TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
  ],
);

/** Every match a member made of a document in hand with a posted copy, with what they compared. */
// canon:sp88mx — A document obtained in hand carries the issuing body's authority, and a member's cross-check against a posted copy corroborates it
export const MATCHED = table(
  "matched",
  { key: ["document", "posted"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, posted TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_pair ON ${t} (document, posted)`,
  ],
);

/** Every signed account of how a capture was made. */
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export const ACCOUNT = table(
  "account",
  { key: ["document", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, words TEXT NOT NULL, signature TEXT NOT NULL, public_key TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, turn)`,
  ],
);

// ---- a page ----

/** Each part of a page, in the order the page names them, and what became of it. `plan` rows of a page still being
 *  captured are written over as it goes on. */
// canon:dm07e0 — Each supporting file of a page is its own capture under its own digest
// canon:mqs8ht — A failed supporting file is recorded as failed
export const PART = table("part", { key: ["document", "place"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, address TEXT NOT NULL, address_key TEXT NOT NULL, kind TEXT NOT NULL, capture TEXT, bytes INTEGER, media_type TEXT, why TEXT, reused INTEGER NOT NULL, filed TEXT, served TEXT, PRIMARY KEY (document, place))`,
  sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** The plan a page's parts were captured by, from which the page as it looked and its links are made. */
export const PAGE_PLAN = table(
  "page_plan",
  { key: ["document"], exportClass: "exported", derivedFrom: ["document", "part"] },
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, base TEXT NOT NULL, charset TEXT, plan TEXT NOT NULL)`],
);

/** Each link a page carries, read once the page is in use. */
// canon:gh4hs4 — A captured page's outbound links are evidence, never blanked and never left live
export const LINK = table(
  "link",
  { key: ["document", "place"], exportClass: "exported", derivedFrom: ["document"] },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, written TEXT NOT NULL, address TEXT, address_key TEXT, sort TEXT NOT NULL, refused TEXT, host TEXT, in_furniture INTEGER NOT NULL, edge TEXT, at TEXT NOT NULL, PRIMARY KEY (document, place))`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
    sql`CREATE INDEX ${t}_by_host ON ${t} (host, address_key)`,
  ],
);

/** What members said of whether a link is a site's furniture. */
// canon:07z5wt — Site furniture is a classification on a link, never a deletion
export const LINK_SAID = table(
  "link_said",
  { key: ["document", "place", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, turn INTEGER NOT NULL, furniture INTEGER NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, place, turn)`,
  ],
);

/** Every verdict given on whether a link's target is the version the page pointed at; `rests`, whether it rests on the
 *  target's capture, which is read from the target, so that no digest of a removed document stays here. */
// canon:59fezs — Verdicts are dated and appended, never overwritten
export const VERDICT = table(
  "verdict",
  { key: ["document", "place", "turn"], exportClass: "exported", mode: "append-only" },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, turn INTEGER NOT NULL, verdict TEXT NOT NULL, basis TEXT, rests INTEGER NOT NULL, target TEXT, at TEXT NOT NULL)`,
    sql`CREATE UNIQUE INDEX ${t}_by_turn ON ${t} (document, place, turn)`,
    sql`CREATE INDEX ${t}_by_target ON ${t} (target)`,
  ],
);

/** Each document's digests for comparing, made once it is in use. */
// canon:qaxykg — Stable digest
export const DIGEST = table(
  "digest",
  { key: ["document"], exportClass: "exported", derivedFrom: ["document"] },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, rendition TEXT NOT NULL, evidentiary TEXT NOT NULL, normalized TEXT NOT NULL, method TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_rendition ON ${t} (rendition, method)`,
  ],
);

/** Each page as it looked: the derived file's digest, when it was made, and how many parts it could not show. */
// canon:vvhtje — Render companion
export const COMPANION = table(
  "companion",
  { key: ["document"], exportClass: "exported", derivedFrom: ["document", "part"] },
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, digest TEXT NOT NULL, made TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_digest ON ${t} (digest)`,
  ],
);

/** The addresses an archive's index lists in the folder a document came from; one row with no address says that the
 *  folder was read, and whether whole. */
// canon:0jk819 — The frontier has two sources: derived and authored
// canon:d06ah1 — An archive's index record is an immutable historical fact, never fetched again for an answer the record holds
export const BESIDE = table("beside", { key: ["document", "address_key"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, address_key TEXT NOT NULL, address TEXT, whole INTEGER, tries INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (document, address_key))`,
  sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
]);

// ---- an archive ----

/** Each archive: how it is opened, how deep it lies, the outermost archive it is counted with, and how opening it
 *  stands: `waiting`, `cutting`, `memory`, `opened` or `refused`. `due` is when it is next worked, and `mark` whose
 *  claim it is. */
// canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
// canon:k2b07q — An archive that needs more memory than the main program has is read in a container, and until then waits and says so
export const ARCHIVE = table("archive", { key: ["document"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, format TEXT NOT NULL, tar INTEGER NOT NULL DEFAULT 0, depth INTEGER NOT NULL, root TEXT NOT NULL, state TEXT NOT NULL, why TEXT, limit_is INTEGER, unpacked INTEGER NOT NULL DEFAULT 0, files INTEGER NOT NULL DEFAULT 0, since TEXT NOT NULL, tries INTEGER NOT NULL DEFAULT 0, due INTEGER, mark TEXT)`,
  sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
  sql`CREATE INDEX ${t}_by_root ON ${t} (root)`,
]);

/** Each entry of an archive as it states it, and where it stands. `listed` is the entry as it was listed, by which it
 *  is cut. */
// canon:njnvtz — A file that cannot be cut out unambiguously is not filed at all, and the reason is named
export const ENTRY = table("entry", { key: ["document", "place"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, place INTEGER NOT NULL, name TEXT NOT NULL, bytes INTEGER NOT NULL, state TEXT NOT NULL, filed TEXT, capture TEXT, why TEXT, limit_is INTEGER, listed TEXT, PRIMARY KEY (document, place))`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
  sql`CREATE INDEX ${t}_by_state ON ${t} (document, state, place)`,
  sql`CREATE INDEX ${t}_by_filed ON ${t} (filed)`,
]);

// ---- redaction ----

/** Each place flagged on a document, and whether a member took it up or passed it over. */
// canon:jxjkb9 — A machine may flag candidates for redaction; carrying it out and approving it are a member's acts
export const CANDIDATE = table("candidate", { key: ["document", "turn"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, turn INTEGER NOT NULL, removal TEXT NOT NULL, by_assistant INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, ended INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (document, turn))`,
]);

/** Each redaction of a document, the copy's file, and its approval. */
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
export const REDACTION = table("redaction", { key: ["redaction"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (redaction TEXT PRIMARY KEY, document TEXT NOT NULL, turn INTEGER NOT NULL, removals TEXT NOT NULL, made TEXT NOT NULL, told TEXT, copy TEXT NOT NULL, bytes INTEGER NOT NULL, media_type TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, approved TEXT)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document, turn)`,
]);

/** Why each member's last try to have a copy of a document made here was refused. */
export const COPY_REFUSED = table("copy_refused", { key: ["document", "member"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, member TEXT NOT NULL, refused TEXT NOT NULL, PRIMARY KEY (document, member))`,
]);

// ---- files ----

/** Each captured file: its size, and whether it is `whole` under its digest, still in `parts`, or `unsound`. While it
 *  is in parts, `parts` lists them, `putting` says how far making it whole has come, and `due` when that goes on.
 *  A `loose` one is looked at by the next clearing after `kept_until`. `going` is 1 while it is being removed, and 2
 *  where the same bytes arrived again meanwhile. It outlives a purge, so that the files whose rows a purge cleared are found and removed. */
// canon:57kkxv — An upload is one capture under the digest of the whole file
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
export const FILE = table(
  "file",
  { key: ["capture", "kind"], exportClass: "never", purge: "exempt", ofDocument: false },
  (t) => [
    sql`CREATE TABLE ${t} (capture TEXT NOT NULL, kind TEXT NOT NULL, bytes INTEGER NOT NULL, state TEXT NOT NULL, parts TEXT, putting TEXT, kept_until INTEGER NOT NULL, going INTEGER NOT NULL DEFAULT 0, loose INTEGER NOT NULL DEFAULT 0, due INTEGER, mark TEXT, PRIMARY KEY (capture, kind))`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_loose ON ${t} (loose, kept_until) WHERE loose = 1`,
  ],
);

/** Every file a document holds: its capture, a part of its page, or a redacted copy that waits. */
// canon:xxbrrr — Every capture is queued for scanning from its receipt, each file cut from an archive as its own
export const HELD_FILE = table("held_file", { key: ["document", "holds", "capture"], exportClass: "exported" }, (t) => [
  sql`CREATE TABLE ${t} (document TEXT NOT NULL, holds TEXT NOT NULL, capture TEXT NOT NULL, bytes INTEGER NOT NULL, name TEXT, media_type TEXT, fetched INTEGER NOT NULL, at TEXT NOT NULL, given INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (document, holds, capture))`,
  sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
]);

/** The feed of files taken in: each given once its whole is held, and again if it is put again. */
export const FILE_GIVEN = table("file_given", { key: ["position"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL, holds TEXT NOT NULL, capture TEXT NOT NULL, sound INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The files that wait outside the record, and what each was found to be as it was put. It outlives a purge, as the
 *  inbox does whose files they are. */
// canon:zefg95 — Nothing leaves the inbox except by a signed-in member, or a gatekeeper the team turned on, recorded with when and by whom
export const WAITING_FILE = table(
  "waiting_file",
  { key: ["capture"], exportClass: "never", purge: "exempt", ofDocument: false },
  (t) => [sql`CREATE TABLE ${t} (capture TEXT PRIMARY KEY, bytes INTEGER NOT NULL, taken TEXT NOT NULL)`],
);

/** The files named by work under way: an upload, a request, or a file still in parts; and, until `until_ms`, one that a
 *  call has put and not named yet, by the work it put it for. */
export const NAMED_FILE = table(
  "named_file",
  { key: ["holder", "place"], exportClass: "never", ofDocument: false },
  (t) => [
    sql`CREATE TABLE ${t} (holder TEXT NOT NULL, place INTEGER NOT NULL, capture TEXT NOT NULL, bytes INTEGER NOT NULL, until_ms INTEGER, PRIMARY KEY (holder, place))`,
    sql`CREATE INDEX ${t}_by_capture ON ${t} (capture)`,
  ],
);

/** Each upload in progress: whose it is, what they stated, how much has come, and until when it is kept. */
// canon:tyq3dm — Only a signed-in member uploads
export const UPLOAD = table("upload", { key: ["upload"], exportClass: "never", ofDocument: false }, (t) => [
  sql`CREATE TABLE ${t} (upload TEXT PRIMARY KEY, member TEXT NOT NULL, stated TEXT NOT NULL, hand_over TEXT, held INTEGER NOT NULL, hash TEXT, taken TEXT, began TEXT NOT NULL, until_ms INTEGER NOT NULL)`,
  sql`CREATE INDEX ${t}_by_member ON ${t} (member)`,
  sql`CREATE INDEX ${t}_by_end ON ${t} (until_ms)`,
]);

// ---- requests ----

/** Each request to capture an address: who asked, what for, which formats another package's act takes and whether an
 *  archive may be asked for it (`null` where it does not say), where it stands, what is left to do (`work`), when that is
 *  next due and whose claim it is; and how it ended first. `stood_at` is when it last came to a stand: its end, or
 *  the login it waits for. `through` holds every sign-in its source was asked through, as JSON. */
// canon:18rb1g — The marker that says a piece of work is complete is written last
// canon:amzw46 — A claim carries its time and expires by itself
export const REQUEST = table(
  "request",
  { key: ["request"], exportClass: "never", ofDocument: false },
  (t) => [
    sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, request TEXT NOT NULL UNIQUE, address TEXT NOT NULL, address_key TEXT NOT NULL, address_cut INTEGER NOT NULL DEFAULT 0, asker TEXT NOT NULL, member TEXT, first_member TEXT, run TEXT, act_kind TEXT, act TEXT, look TEXT, page TEXT NOT NULL, weighing TEXT, question TEXT, project TEXT, archive_save TEXT NOT NULL, asked TEXT NOT NULL, begun INTEGER NOT NULL, signed INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL, work TEXT, outstanding INTEGER NOT NULL DEFAULT 0, tries INTEGER NOT NULL DEFAULT 0, document TEXT, outcome TEXT, refusal TEXT, until_ms INTEGER, expires INTEGER, due INTEGER, mark TEXT, answered INTEGER NOT NULL DEFAULT 0, ended TEXT, stood_at TEXT)`,
    sql`CREATE INDEX ${t}_by_due ON ${t} (due) WHERE due IS NOT NULL`,
    sql`CREATE INDEX ${t}_by_member ON ${t} (member, seq)`,
    sql`CREATE INDEX ${t}_by_run ON ${t} (run, seq)`,
    sql`CREATE INDEX ${t}_by_act ON ${t} (act_kind, act, seq)`,
    sql`CREATE INDEX ${t}_by_address ON ${t} (address_key)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
    sql`CREATE INDEX ${t}_by_expiry ON ${t} (expires) WHERE expires IS NOT NULL`,
  ],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN formats TEXT`, sql`ALTER TABLE ${t} ADD COLUMN archives TEXT`],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN browser_said TEXT`],
  (t) => [sql`ALTER TABLE ${t} ADD COLUMN through TEXT`],
);

/** The feed of requests that ended, in the order they did. */
export const REQUEST_ENDED = table(
  "request_ended",
  { key: ["position"], exportClass: "never", ofDocument: false },
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, request TEXT NOT NULL UNIQUE)`],
);

// ---- suggestions ----

/** Each suggestion that a held capture bears on a question, and how it was answered: a dismissed one is kept so that
 *  the same is not suggested again. */
// canon:sywts2 — The machine may suggest that a held capture bears on a member's work, only under six guards
export const SUGGESTION = table("suggestion", { key: ["suggestion"], exportClass: "never" }, (t) => [
  sql`CREATE TABLE ${t} (suggestion TEXT PRIMARY KEY, document TEXT NOT NULL, question TEXT NOT NULL, reason TEXT NOT NULL, connects TEXT NOT NULL, at TEXT NOT NULL, answered TEXT)`,
  sql`CREATE INDEX ${t}_by_question ON ${t} (question, answered)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The members who want no suggestions. */
export const UNSUGGESTED = table("unsuggested", { key: ["member"], exportClass: "never", ofDocument: false }, (t) => [
  sql`CREATE TABLE ${t} (member TEXT PRIMARY KEY)`,
]);

/** How many suggestions were taken up and how many dismissed, by no name. */
export const SUGGESTION_COUNT = table(
  "suggestion_count",
  { key: ["answered"], exportClass: "never", ofDocument: false },
  (t) => [sql`CREATE TABLE ${t} (answered TEXT PRIMARY KEY, counted INTEGER NOT NULL)`],
);

// ---- what is gone ----

/** Each document removed: how, on what ground, by whom and when, and what the litigation hold's check answered. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const GONE = table("gone", { key: ["position"], exportClass: "administrators_only", ofDocument: false }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, document TEXT NOT NULL UNIQUE, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT NOT NULL, reason TEXT NOT NULL)`,
]);

/** What is kept of a removed document while something still holds its bytes: the projects it was limited to; its digest,
 *  where a file of the same bytes waits outside the record; the archives and pages that hold them; and the numbers
 *  `kernel/provenance` gave of its removal, by which it tells of the documents that do. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const REMAINS = table("remains", { key: ["position"], exportClass: "never", ofDocument: false }, (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, limited_to TEXT, waits TEXT, holders TEXT NOT NULL, removals TEXT NOT NULL)`,
]);

/** That documents hold the bytes of one removed on any ground but the confidential: the ground, the day, and the numbers
 *  `kernel/provenance` gave of the removal, by which it tells of the documents that do; the archives and pages that hold
 *  them are in `still_holder`. It names nothing else of the removal, and not which it was, so an export carries it for
 *  administrators only, and in a copy put back whoever holds the bytes is still told. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const STILL_HELD = table(
  "still_held",
  { key: ["still"], exportClass: "administrators_only", ofDocument: false },
  (t) => [
    sql`CREATE TABLE ${t} (still INTEGER PRIMARY KEY, ground TEXT NOT NULL, day TEXT NOT NULL, removals TEXT NOT NULL)`,
  ],
);

/** Each archive and page that holds the bytes a row of `still_held` tells of. Its own purge or expunging takes the row,
 *  and an expunging leaves no tombstone here (`expungeIn`): either would say, in an export, that a document removed in
 *  confidence held those bytes. */
// canon:3d7khy — When bytes are removed from one home, what another home's readers are told depends on the ground
export const STILL_HOLDER = table(
  "still_holder",
  { key: ["still", "document"], exportClass: "administrators_only" },
  (t) => [
    sql`CREATE TABLE ${t} (still INTEGER NOT NULL, document TEXT NOT NULL, PRIMARY KEY (still, document))`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
);

/** The last number given to the rows of each table whose rows are numbered as they are made (`nextNumber`). It outlives a
 *  purge, and an export carries it for administrators only, so that no number is given twice, in a copy put back too. */
export const LAST_NUMBER = table(
  "last_number",
  { key: ["numbered"], exportClass: "administrators_only", purge: "exempt", ofDocument: false },
  (t) => [sql`CREATE TABLE ${t} (numbered TEXT PRIMARY KEY, last INTEGER NOT NULL)`],
);

/** When every file was last looked through for one that nothing names, and how far the looking has come. */
export const SWEEP = table(
  "sweep",
  { key: ["sweep"], exportClass: "never", purge: "exempt", ofDocument: false },
  (t) => [sql`CREATE TABLE ${t} (sweep INTEGER PRIMARY KEY, began INTEGER NOT NULL, reached TEXT)`],
);

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  DOCUMENT,
  ARRIVAL,
  ARRIVAL_PLACE,
  WEIGHING,
  ASKED_FOR,
  ASIDE,
  JUDGED,
  CONFIDED,
  CHANGED,
  ORIGIN,
  MATCHED,
  ACCOUNT,
  PART,
  PAGE_PLAN,
  LINK,
  LINK_SAID,
  VERDICT,
  DIGEST,
  COMPANION,
  BESIDE,
  ARCHIVE,
  ENTRY,
  CANDIDATE,
  REDACTION,
  COPY_REFUSED,
  FILE,
  HELD_FILE,
  FILE_GIVEN,
  WAITING_FILE,
  NAMED_FILE,
  UPLOAD,
  REQUEST,
  REQUEST_ENDED,
  SUGGESTION,
  UNSUGGESTED,
  SUGGESTION_COUNT,
  GONE,
  REMAINS,
  STILL_HELD,
  STILL_HOLDER,
  LAST_NUMBER,
  SWEEP,
]);

/** The tables whose every row is of one document, each cleared when it is removed. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const OF_DOCUMENT: readonly TableDeclaration[] = Object.freeze(
  TABLES.filter((kept) => kept.bundleColumn !== null),
);
