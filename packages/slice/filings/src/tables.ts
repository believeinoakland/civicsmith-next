// The tables. No statement applies a call's sight, so every read does. What was done is only added to; the words and the
// values that a member may have removed stand in `words` alone, and every row beside them says that they were given, so
// that what was removed never reads as none given. Each table names the bundle its rows go with in a purge.
import { declareExpungedTables } from "@civicsmith/kernel-passages";
import { declareTable, type Statement, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./values.ts";

type Creating = Parameters<Parameters<typeof declareTable>[0]["migrations"][number]["statements"]>[0];
const table = (
  name: string,
  create: (table: Creating) => readonly Statement[],
  more: Partial<Parameters<typeof declareTable>[0]>,
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode: "append-only",
      key: [],
      purge: "clear",
      exportClass: "exported",
      bundleColumn: null,
      ...more,
      migrations: [{ step: 1, statements: create }, ...(more.migrations ?? [])],
    }),
    `the table ${name}`,
  );

// ---- acts and their words ----

/** Each act here, by whom and when: the one place that says either. `bundle` is the text it was on. */
export const ACT = table(
  "act",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL UNIQUE, bundle TEXT NOT NULL, did TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
  ],
  { key: ["act"], bundleColumn: "bundle" },
);
/** That an act gave words in a slot, with the mark of the draft they began as. It outlives them. */
export const SAID = table(
  "said",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT NOT NULL, drafted TEXT, UNIQUE (act, slot))`,
  ],
  { key: ["act", "slot"], bundleColumn: "bundle" },
);
/** The words of a slot, while they are held. An expunging takes rows from here and from no other table that travels. */
export const WORDS = table(
  "words",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, slot TEXT NOT NULL, bundle TEXT NOT NULL, words TEXT NOT NULL, UNIQUE (act, slot))`,
  ],
  { mode: "mutable", key: ["act", "slot"], bundleColumn: "bundle" },
);

// ---- texts ----

/** A text prepared for an action, which never changes, nor the project that is the action's. */
export const OUTGOING = table(
  "outgoing",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL UNIQUE, action TEXT NOT NULL, project TEXT, purpose TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_action ON ${t} (action)`,
    sql`CREATE INDEX ${t}_by_project ON ${t} (project)`,
  ],
  { key: ["outgoing"], bundleColumn: "outgoing" },
);
/** A version of a text. `template` is the version of a template its words were taken from as it was written, `null`
 *  for a member's own; `starter_born`, whether that one was, at whatever remove, a starter's; `basis`, how all it rests
 *  on stood then (rule: what moved). */
export const OUTGOING_VERSION = table(
  "outgoing_version",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, language TEXT NOT NULL, names_ballot INTEGER NOT NULL, answer_by TEXT, template TEXT, starter_born INTEGER NOT NULL, basis TEXT NOT NULL, UNIQUE (outgoing, version))`,
  ],
  { key: ["outgoing", "version"], bundleColumn: "outgoing" },
);
/** A blank of a version that was filled: from what (`BlankFilled`), the acts of the action whose words it holds, and the
 *  documents by which what it was read from is known. Its value is a slot of the version's act. */
export const FILL = table(
  "fill",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, blank TEXT NOT NULL, source TEXT NOT NULL, acts TEXT NOT NULL, through TEXT NOT NULL, UNIQUE (outgoing, version, blank))`,
  ],
  { key: ["outgoing", "version", "blank"], bundleColumn: "outgoing" },
);
/** Each passage of documents in a blank of a version, a statement of Civicsmith's being one of all whose words or amounts it gives,
 *  or of the text itself where it gives none, in its order (`place`), by the document whose words it is, which is
 *  the one that another letter of the team's had them from where they came out of that: of several (`source`) for a
 *  value that a member changed, for words that two documents have, or where it can't be told which has them. `length` and `digest`, of its letters, digits and
 *  marks alone, stretch by stretch, tell it in the document of a letter that was sent, under a secret (`MARK_KEY`), once
 *  its words are gone here; they are 0 and empty for one that has none of those. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
export const PASSAGE = table(
  "passage",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, blank TEXT NOT NULL, place INTEGER NOT NULL, source TEXT NOT NULL, length INTEGER NOT NULL, digest TEXT NOT NULL, key TEXT NOT NULL, PRIMARY KEY (outgoing, version, blank, place, source))`,
    sql`CREATE INDEX ${t}_by_source ON ${t} (source)`,
  ],
  { mode: "mutable", key: ["outgoing", "version", "blank", "place", "source"], bundleColumn: "outgoing" },
);
/** Each statement of Civicsmith's that a version places, in its order: of which determination, norm and portion; the
 *  documents it was worked out from, and the passages of them, by their places alone. Its words are the passage of the
 *  blank `statement` at the same place, by the documents whose words or amounts it gives. No outcome is kept here. */
// canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
export const OUTGOING_STATEMENT = table(
  "outgoing_statement",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, place INTEGER NOT NULL, determination TEXT NOT NULL, norm TEXT NOT NULL, portion TEXT, documents TEXT NOT NULL, pieces TEXT NOT NULL, UNIQUE (outgoing, version, place))`,
  ],
  { key: ["outgoing", "version", "place"], bundleColumn: "outgoing" },
);
/** What a member said of a sentence of a version, which its key names (`sentenceKey`): how it is stated and how it was
 *  resolved. Why it stands is a slot of the version's act. Once words of the sentence are removed its key goes too,
 *  since a short one could be guessed by it, and `expunged.<mark>` stands there. */
export const MARK = table(
  "mark",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, mark INTEGER NOT NULL, sentence TEXT NOT NULL, stated TEXT NOT NULL, resolved TEXT, UNIQUE (outgoing, version, mark), UNIQUE (outgoing, version, sentence))`,
  ],
  { key: ["outgoing", "version", "mark"], bundleColumn: "outgoing" },
);
/** What a marked sentence cites, in its order: the determination, the entry, or the finding by its pin; the thing of
 *  the record that an edge to it names; and the edition that the member gave, where it was kept at a newer. */
export const CITE = table(
  "cite",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, mark INTEGER NOT NULL, cite INTEGER NOT NULL, form TEXT NOT NULL, named TEXT NOT NULL, thing TEXT NOT NULL, moved_from INTEGER, UNIQUE (outgoing, version, mark, cite))`,
  ],
  { key: ["outgoing", "version", "mark", "cite"], bundleColumn: "outgoing" },
);
/** A reason that stood as a sentence was resolved, by which it is told whether one came later. Its phrase is a slot of
 *  the version's act, but of a machine's proposal; `proposal` is the one it came by, which a copy put back
 *  holds no more. */
export const COVERED = table(
  "covered",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, mark INTEGER NOT NULL, reason INTEGER NOT NULL, pointed_for TEXT NOT NULL, pointed_by TEXT NOT NULL, proposal TEXT, UNIQUE (outgoing, version, mark, reason))`,
    sql`CREATE INDEX ${t}_by_proposal ON ${t} (proposal)`,
  ],
  { key: ["outgoing", "version", "mark", "reason"], bundleColumn: "outgoing" },
);
/** An approval, named by its act: the stamp but for the project's stake, which is a slot, with the instant it was
 *  declared; by what the words approved are known in a copy once a passage of them is removed (`Print`); how all the
 *  text rests on stood; and the act that took it back. The approved file is a slot. Of a version that isn't sent, the
 *  stamp's digest of its file goes with the words, and the fingerprint of those and the print are then kept under a
 *  secret (`MARK_KEY`), since it may be sent yet; and `named`, the documents that its file may call by a name in which a
 *  home address or the like stands, each with a print of that name under a secret, `NULL` of one given before that was
 *  asked; and `nobody`, the exhibits that read as lists of people, each with what its approver said of it and such a print of every
 *  column whose heading told them so, and of one that anybody can get, where that is no address, and a print of its file. A stamp by the author's cover says so and not which: with the act's
 *  author beside it a copy of the team's record would pair the two. Which it was is asked of the roster at each read. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:0mywrp — Only administrators, and the member themselves, see cover and handle together
export const APPROVAL = table(
  "approval",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT PRIMARY KEY, outgoing TEXT NOT NULL, version INTEGER NOT NULL, fingerprint TEXT, print TEXT NOT NULL, stamp TEXT NOT NULL, stake_since TEXT, basis TEXT NOT NULL, taken_back TEXT)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (outgoing, version)`,
    sql`CREATE INDEX ${t}_by_stake ON ${t} (stake_since)`,
  ],
  {
    ...{ mode: "mutable", key: ["act"], bundleColumn: "outgoing" },
    // Until this step the stamp held the cover.
    migrations: [
      {
        step: 2,
        statements: (t) => [
          sql`UPDATE ${t} SET stamp = json_remove(stamp, '$.author.name') WHERE json_extract(stamp, '$.author.level') = 'cover'`,
        ],
      },
      {
        step: 3,
        statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN named TEXT`, sql`ALTER TABLE ${t} ADD COLUMN nobody TEXT`],
      },
    ],
  },
);
/** A sentence of fact of the version approved with a figure, a day, a name or a quotation that is in nothing it cites
 *  (`missing`), that its approver lets stay: by its key, how it was stated and what it cited then, and the slot of an
 *  approval's act, this one's or an earlier one's of the same member, in which they said why. Once words of the sentence are
 *  removed, `expunged.<place>` stands for the key, and nothing for what was missing. */
// canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
export const STAY = table(
  "stay",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL, place INTEGER NOT NULL, outgoing TEXT NOT NULL, version INTEGER NOT NULL, sentence TEXT NOT NULL, missing TEXT NOT NULL, stated TEXT NOT NULL, cites TEXT NOT NULL, said_act TEXT NOT NULL, said_slot TEXT NOT NULL, UNIQUE (act, place))`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (outgoing, version)`,
  ],
  { key: ["act", "place"], bundleColumn: "outgoing" },
);
/** A version recorded as sent, by the entry of the action that records it, and the document that entry is held by. Whether that entry stands is the action's to
 *  say (rule: how a text stands). */
export const SENDING = table(
  "sending",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, version INTEGER NOT NULL, act TEXT NOT NULL UNIQUE, entry TEXT NOT NULL, document TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (outgoing)`,
    sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
  ],
  { key: ["act"], bundleColumn: "outgoing" },
);
/** A partner's signature: held by a document, or by an account, which is a slot of its act. Its fingerprint is
 *  kept as that of the approvals it signed. */
export const SIGNATURE = table(
  "signature",
  (t) => [
    sql`CREATE TABLE ${t} (act TEXT NOT NULL UNIQUE, outgoing TEXT NOT NULL, signed_by TEXT NOT NULL, fingerprint TEXT, document TEXT)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (outgoing)`,
  ],
  { key: ["act"], bundleColumn: "outgoing" },
);

// ---- what was removed ----

/** Each time a member removed words from a text or a template, `null` for a review of a starter one, or, for what went
 *  under a hold because a file gave way, that file's document: the ground, whole,
 *  and why, empty where that is said elsewhere, as of a document that was expunged; and what a litigation hold answered,
 *  `null` where none stood, or none that covers it, so that a locked copy stays. It is of no bundle, so that no purge
 *  takes what somebody is still to be told of. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export const REMOVAL = table(
  "removal",
  (t) => [
    sql`CREATE TABLE ${t} (removal TEXT NOT NULL UNIQUE, removed_from TEXT, project TEXT, ground TEXT NOT NULL, reason TEXT NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL, hold TEXT)`,
  ],
  { key: ["removal"] },
);

/** A slot of a text that held a passage of a document, and by which removal that went, whose day the text tells. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const EMPTIED = table(
  "emptied",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, act TEXT NOT NULL, slot TEXT NOT NULL, removal TEXT NOT NULL, UNIQUE (act, slot))`,
  ],
  { key: ["act", "slot"], bundleColumn: "outgoing" },
);

/** What was taken out of the document of a letter that was sent, by the document whose words it was, in the order it
 *  went; the documents that might hold it still (`removePassage`); and which passages were known to be of that one then
 *  (`knownBy`), since more may be known later, which goes in its turn. A document named here goes on being a letter sent. */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export const TAKEN = table(
  "taken",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, source TEXT NOT NULL, outgoing TEXT NOT NULL, elsewhere TEXT NOT NULL, known TEXT NOT NULL, UNIQUE (document, source, known))`,
  ],
  { key: ["document", "source", "known"], bundleColumn: "outgoing" },
);

/** Each secret under which a passage is known again, and the print of an approval once words of it went; no answer,
 *  log or refusal tells one. It is drawn at the first need. It goes along in the team's own copy, marked for administrators, or no copy put back could
 *  tell the letter that a sending recorded later was of; where it is missing, that can't be told, and another is drawn. */
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const MARK_KEY = table(
  "mark_key",
  (t) => [sql`CREATE TABLE ${t} (key TEXT NOT NULL UNIQUE, secret TEXT NOT NULL)`],
  { key: ["key"], exportClass: "administrators_only" },
);

// ---- what follows from the rows above ----

/** The removals that went on under a hold, by the positions they were given. */
export const FEED = table(
  "feed",
  (t) => [sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY, removal TEXT NOT NULL UNIQUE)`],
  { mode: "mutable", key: ["removal"], derivedFrom: ["removal"] },
);
/** What each slot of a text was drawn from, while its words are held: `act`, an act of the action whose words it holds;
 *  `edition`, the edition of another team's case whose publisher it names; `claim`, one of which it holds what a finding
 *  claims; `passage`, a document of which it holds a passage; `thing`, what an exhibit is a piece of, what a blank was
 *  read from and the documents that is known by, or what holds a signature. */
export const DRAWN = table(
  "drawn",
  (t) => [
    sql`CREATE TABLE ${t} (outgoing TEXT NOT NULL, act TEXT NOT NULL, slot TEXT NOT NULL, form TEXT NOT NULL, named TEXT NOT NULL, PRIMARY KEY (outgoing, act, slot, form, named))`,
    sql`CREATE INDEX ${t}_by_named ON ${t} (form, named)`,
  ],
  {
    ...{ mode: "mutable", key: ["outgoing", "act", "slot"], bundleColumn: "outgoing" },
    derivedFrom: ["fill", "approval", "signature", "words"],
  },
);

/** Where the record's feed of documents expunged is read to, and those, and the files that gave way, of which words are
 *  still to go from texts here. */
export const EXPUNGED = declareExpungedTables();

// ---- what never leaves ----

/** What is still to be taken out of the document of a letter that was sent, by the document whose words it is, and when
 *  that is next tried; how often it was put off because the text of the letter was still to be read (`waited`); and
 *  whether it was `asked` for with nothing kept yet of what came of that, with the passages that were `known` to be of that
 *  document as it first was (`TAKEN`), since only those are gone if it went then. A copy put back works it out anew
 *  (`followCopy`). */
export const LEAVING = table(
  "leaving",
  (t) => [
    sql`CREATE TABLE ${t} (document TEXT NOT NULL, source TEXT NOT NULL, again_at TEXT NOT NULL, waited INTEGER NOT NULL, asked INTEGER NOT NULL, known TEXT, PRIMARY KEY (document, source))`,
  ],
  { mode: "mutable", key: ["document", "source"], bundleColumn: "document", exportClass: "never" },
);
/** The document of a letter whose sendings were all taken back after a passage went, while something stops the digest of
 *  what came from being forgotten, and when that is next tried. */
export const FORGETTING = table(
  "forgetting",
  (t) => [sql`CREATE TABLE ${t} (document TEXT PRIMARY KEY, again_at TEXT NOT NULL)`],
  { mode: "mutable", key: ["document"], bundleColumn: "document", exportClass: "never" },
);
/** A proposal of sentences to point out, and by whom it was made: `machine` for the assistant's work. It outlives what it
 *  says, so that one removed is known as such. */
export const PROPOSAL = table(
  "proposal",
  (t) => [
    sql`CREATE TABLE ${t} (proposal TEXT NOT NULL UNIQUE, outgoing TEXT NOT NULL, version INTEGER NOT NULL, request TEXT, machine INTEGER NOT NULL, by_actor TEXT NOT NULL, at TEXT NOT NULL)`,
    sql`CREATE INDEX ${t}_by_text ON ${t} (outgoing)`,
  ],
  {
    ...{ key: ["proposal"], bundleColumn: "outgoing", exportClass: "never" },
    // The project that the assistant's run was over, which alone is told of the proposal; `NULL` for any other.
    migrations: [{ step: 2, statements: (t) => [sql`ALTER TABLE ${t} ADD COLUMN project TEXT`] }],
  },
);
/** What a proposal says: its sentences, each by its key and with why (`SentenceProposed`). */
export const PROPOSED = table(
  "proposed",
  (t) => [sql`CREATE TABLE ${t} (proposal TEXT PRIMARY KEY, outgoing TEXT NOT NULL, says TEXT NOT NULL)`],
  { mode: "mutable", key: ["proposal"], bundleColumn: "outgoing", exportClass: "never" },
);
/** The secret that `TextSeen` and a page's positions are made under, the last position of the feed, and that
 *  what was still to go from letters sent was worked out. */
export const KEPT = table("kept", (t) => [sql`CREATE TABLE ${t} (name TEXT PRIMARY KEY, value TEXT NOT NULL)`], {
  ...{ mode: "mutable", key: ["name"], exportClass: "never" },
});

export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ...[ACT, SAID, WORDS, OUTGOING, OUTGOING_VERSION, FILL, PASSAGE, OUTGOING_STATEMENT, MARK, CITE, COVERED],
  ...[
    APPROVAL,
    STAY,
    SENDING,
    SIGNATURE,
    REMOVAL,
    EMPTIED,
    TAKEN,
    MARK_KEY,
    FEED,
    DRAWN,
    LEAVING,
    FORGETTING,
    PROPOSAL,
    PROPOSED,
    KEPT,
    EXPUNGED.read,
    EXPUNGED.gone,
    EXPUNGED.gaveWay,
    EXPUNGED.notes,
  ],
]);
