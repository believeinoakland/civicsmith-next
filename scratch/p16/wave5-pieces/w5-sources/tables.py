import re
p='src/tables.ts'; s=open(p).read()
start=s.index('// ---- the inbox ----'); end=s.index('/** Each entry of a source')
head='''// Sources' tables, in the corpus scope. No other package reads one, and a purge clears none. What is held of a source
// leaves locked; paid marks, that a document was shown genuine and what each document was made from travel in every
// copy; nothing else leaves. What is known of a person stands in tables of its own (`detail`, `consent_evidence`), so
// that it is removed for good while the row that says something was there stays.
//
// A row that a part of a team's copy brought says when its part was opened (`opened`), and one written here says `null`.
// The tables whose row one part can say more of than another are mutable, so that the rows of two parts are put
// together; nothing but that, an address cut back and an expunging ever changes a row of theirs.
import { declareTable, type ExportClass, type Migration, sql, type TableDeclaration } from "@civicsmith/kernel-store";
import { must } from "./outcome.ts";

/** A table with its migrations: the statements that made it, then each later change to its shape, in the order made. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
// canon:xvmk0h — A source's records are exempt from purge and never leak
const table = (
  name: string,
  mode: "mutable" | "append-only",
  exportClass: ExportClass,
  key: readonly string[],
  ...steps: readonly Migration["statements"][]
): TableDeclaration =>
  must(
    declareTable({
      name,
      mode,
      key,
      purge: "exempt",
      exportClass,
      bundleColumn: null,
      migrations: steps.map((statements, at) => ({ step: at + 1, statements })),
    }),
    `the table ${name}`,
  );

/** The class of what is held of a source: each member's part of a copy holds what of it they may see. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
const LOCKED = "leaves_locked";

// ---- sources ----

'''
s=head+s[end:]
# classes
for n,c in dict(reader='LOCKED',learned_from='LOCKED',knowing='LOCKED',asked='LOCKED',consent='LOCKED',consent_evidence='LOCKED',reading='LOCKED',paid='"exported"').items():
    s,k=re.subn(r'table\("%s", "append-only", '%n, 'table("%s", "append-only", %s, '%(n,c), s); assert k==1,n
for n,c in dict(telling='"never"',changed='"never"',place='"never"',made_from='"exported"').items():
    s,k=re.subn(r'table\("%s", "mutable", '%n, 'table("%s", "mutable", %s, '%(n,c), s); assert k==1,n
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
SEQ='seq INTEGER PRIMARY KEY AUTOINCREMENT, '
r('table("entry", "append-only", ','table("entry", "mutable", LOCKED, ')
r('(entry TEXT NOT NULL UNIQUE, source TEXT NOT NULL, at TEXT','('+SEQ+'entry TEXT NOT NULL UNIQUE, source TEXT NOT NULL, at TEXT')
r('''claim, and when. And where the public can already read it, which is told to everyone the entry is. */''','''claim, and when. And where the public can already read it, which is told to everyone the entry is; and, for one from a
 *  part, the audiences that this opened the detail to where the part was made (`stood`, as in `CONSENT`). */''')
r('table("detail", "append-only", ','table("detail", "mutable", LOCKED, ')
r('(entry TEXT NOT NULL UNIQUE, value TEXT, link_to TEXT, evidence TEXT NOT NULL, claimed_by TEXT, claimed_on TEXT, public_at TEXT, public_document TEXT)','('+SEQ+'entry TEXT NOT NULL UNIQUE, value TEXT, link_to TEXT, evidence TEXT, claimed_by TEXT, claimed_on TEXT, public_at TEXT, public_document TEXT, stood TEXT)')
r('''/** Every statement of who gave one arrival, by the arrival's name; the latest of an arrival governs. Its document,''','''/** Every statement of who gave one arrival, by the arrival's name; the one made last governs. Its document,''')
r('table("giver", "append-only", ','table("giver", "mutable", LOCKED, ')
r('(statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrival','('+SEQ+'statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, arrival')
r('source TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL)`,\n  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,\n  sql`CREATE INDEX ${t}_by_arrival','source TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL, reason TEXT NOT NULL, opened TEXT)`,\n  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,\n  sql`CREATE INDEX ${t}_by_arrival')
a=s.index('/** Every statement of what shows a document genuine'); b=s.index('/** Each question made')
s=s[:a]+'''/** Every statement of what shows a document genuine, the latest governing: by what kind of thing (`shown_by`, `null`
 *  where nothing does), whose it is and when. */
// canon:qbvmsv — A withheld source's document counts one letter lower in a published case, unless it is shown independently to be genuine
export const GENUINE = table("genuine", "mutable", "exported", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (seq INTEGER PRIMARY KEY AUTOINCREMENT, statement TEXT NOT NULL UNIQUE, document TEXT NOT NULL, shown_by TEXT, by_member TEXT NOT NULL, at TEXT NOT NULL)`,
  sql`CREATE INDEX ${t}_by_document ON ${t} (document)`,
]);

/** The words of each such statement, which stay behind in every copy: `who` and `how` are `null` where nothing shows the
 *  document genuine. They tell of what the document holds, so they go when it does. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export const GENUINE_WORDS = table("genuine_words", "mutable", "never", ["statement"], (t) => [
  sql`CREATE TABLE ${t} (statement TEXT PRIMARY KEY, who TEXT, how TEXT, reason TEXT NOT NULL)`,
]);

'''+s[b:]
r('''`null` for none); and when it was given, apart from when it was recorded. */''','''`null` for none); when it was given, and first where it was sent more than once, apart from when it was recorded.
 *  `opened` says of a withdrawal that waited in a part too when that part was opened. `stood` is, for a consent from a
 *  part alone, what it opened where the part was made: a list of audiences and, for a claim, `"confirm"`. */''')
r('given_ms INTEGER NOT NULL, recorded TEXT NOT NULL, by_member TEXT NOT NULL, by_secret INTEGER NOT NULL)','given_ms INTEGER NOT NULL, first TEXT NOT NULL, recorded TEXT NOT NULL, by_member TEXT NOT NULL, by_secret INTEGER NOT NULL, opened TEXT, stood TEXT)')
r('''/** Each reading of a detail''','''/** Each doubt of a consent against a withdrawal that came to light: the day that was given, which is told though the
 *  withdrawal itself is in a part still closed; since when; and which a member said holds, `null` until one has. */
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export const DOUBT = table("doubt", "mutable", LOCKED, ["consent", "withdrawal"], (t) => [
  sql`CREATE TABLE ${t} (consent TEXT NOT NULL, withdrawal TEXT NOT NULL, given TEXT NOT NULL, since TEXT NOT NULL, holds TEXT, by_member TEXT, at TEXT, reason TEXT, PRIMARY KEY (consent, withdrawal))`,
]);

/** Each reading of a detail''')
a=s.index('/** Each removal: of an item'); b=s.index('/** The documents of which it is still')
s=s[:a]+'''/** Each removal of a detail, in the order made. One put back from a part says only as much as that part's member could
 *  be told: `hold` and `reason` may be missing. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const REMOVED = table("removed", "mutable", LOCKED, ["removal"], (t) => [
  sql`CREATE TABLE ${t} (position INTEGER PRIMARY KEY AUTOINCREMENT, removal TEXT NOT NULL UNIQUE, entry TEXT NOT NULL, ground TEXT NOT NULL, by_member TEXT NOT NULL, at TEXT NOT NULL, hold TEXT, reason TEXT)`,
  sql`CREATE INDEX ${t}_by_entry ON ${t} (entry)`,
]);

/** Each address a longer one was cut back to here, and how many places were rewritten by it. The longer is kept
 *  nowhere. */
// canon:pv4be6 — A paid or account-gated result is marked only by its capturer
export const CUT = table("cut", "mutable", "never", ["kept"], (t) => [
  sql`CREATE TABLE ${t} (kept TEXT PRIMARY KEY, times INTEGER NOT NULL)`,
]);

'''+s[b:]
r('/** How far each feed was read, and when clearing is next tried after a litigation hold stopped it. */','/** How far each feed was read. */')
a=s.index('export const TABLES')
s=s[:a]+'''export const TABLES: readonly TableDeclaration[] = Object.freeze([
  ENTRY,
  DETAIL,
  READER,
  LEARNED_FROM,
  GIVER,
  KNOWING,
  GENUINE,
  GENUINE_WORDS,
  ASKED,
  CONSENT,
  CONSENT_EVIDENCE,
  DOUBT,
  READING,
  PAID,
  REMOVED,
  CUT,
  TELLING,
  CHANGED,
  MADE_FROM,
  PLACE,
]);
'''
open(p,'w').write(s)
