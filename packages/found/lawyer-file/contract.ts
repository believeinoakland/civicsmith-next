// The contract of `found/lawyer-file`: a locked file for a lawyer, and the page that opens it. The file is one web page
// that holds sealed pages, and has two halves here. The program's half writes it, and is given what seals and never what
// opens. The page's half runs in the lawyer's browser: it asks for the passphrase, opens the sealed pages there, and shows
// what they hold as text. What goes into a file, what stays out and who may have one is `slice/held-copies`'s.
//
// It keeps nothing and reads no clock. Neither half reaches a network. The page's own cryptography is that of the three
// packages of noble cryptography that `package.json` pins; a program that doesn't use `startLawyersPage` is bundled
// without them.

// Rule: the form. `civicsmith-lawyers-file/1`, in UTF-8. Another form has another name.
//
// | Part | As it stands |
// |---|---|
// | the shell | the web page that `lawyersShell` makes, the same in every file of a release. What follows stands where its one mark `<!--sealed-->` stood |
// | in the open | `<script id="open" type="application/json">` with the form's name, the taking's id and the part's number, and nothing else of the team's |
// | each sealed page | `<script type="application/octet-stream">` with the page in base64, sealed as version 1 of `found/part-locks` seals, and bound to the JSON text `["civicsmith lawyers-file",1,<taking>,<part>,<n>]`, with no white space, `n` the page's number from 1. From the second page on, the text has a sixth value: the 32 bytes of the public half with which the first page is sealed, in lower-case hexadecimal |
//
// So a page opens in its own place of its own file alone. The same part written again is another file, since a copy may
// have been destroyed between the two, and no page of one passes in the other.
//
// The lock is made of the passphrase as `found/part-locks` makes one, for the taking's id in the place of a copy's and
// `lawyer` in that of a handle. The page takes away blanks before and after what is typed, so the passphrase that the
// lock is made of has none there.
//
// A page, once opened, is one line of JSON, then bytes, then zeros up to its size. The first says what the file is. The
// pages between hold the copies, a line of JSON each, and the files, one after another as they were given and cut
// wherever a page is full at 4 MiB. The last says how many pages there are, how many copies, and how the bytes of the
// pages between are shared out, in their order: so many of copies, or so many of the file with that SHA-256 digest. Of a
// file whose pages aren't all there, each in its place and as the last one tells, the page says that it isn't whole, and
// shows nothing. Only once that is settled, by the seals and the last page alone, are the files in it held to their
// digests: one that differs was so as it was given to the writer, and is told of by itself.
//
// A page is 64 KiB long, or that doubled until it holds what it has to. Once a page between is full, all of them are 4 MiB.
// There is always one, though it hold nothing.

// Rule: what the file gives away unopened. Besides what stands in the open, the number of its pages and their sizes, and
// so two things, each rounded up as the form says: how much all its copies and files come to together, and, past the
// some hundreds of files that 64 KiB can list, how long the list of them is. The size of no one file can be read from it,
// nor whether it holds any.
//
// Who knows a document's size can still tell that it isn't in there, where it is larger than the whole. And where a file
// holds one document and little else, the whole's rounded size is as good as that one's.

// Rule: what the file doesn't prove. A sealed page tells that nothing of it was changed since it was sealed, and not who
// sealed it: whoever holds the lock can make another file that the same passphrase opens. And the page opens itself, by a
// script that stands in the file unsealed. Whoever has the file before the lawyer does can put another script there,
// which takes the passphrase as it is typed: somebody on its way, and as well the member who downloaded it, though they
// were never to have the passphrase. Nothing in the file can prevent or show that, so the page says it before it asks.

// Rule: the file's fingerprint. What shows such a change is told apart from the file: the SHA-256 digest of all the bytes
// that `writeLawyersFile` yielded, in lower-case hexadecimal. Whoever gives the file out takes it as the bytes go, and it
// is the file's once the last has gone: every writing has another, and one that broke off has none. It can't stand in the
// file, and nothing that a page says of itself is worth anything here.
//
// A member reads it to the lawyer from their own screen, by telephone or in person, and never sends it with the file. The
// lawyer's own device works it out from the file as it came, by a tool that the device has and not by the page, and every
// character has to be the same. The page tells how before it asks for the passphrase, and that the member's word goes
// before its own, as a page that was changed would tell it otherwise. A file handed over by somebody the lawyer knows
// can't have been changed on its way, but still before that, on the device it was downloaded to.
//
// It tells of the file that was compared, and not of a page that is open already, which may be another's: so the page says
// to open that very file once it fits. It shows nothing against whoever can change what the members' screen shows, or the
// file before it is given out, nor against a member who reads out another than stands there. So it is best read by somebody
// other than whoever gave the lawyer the file.

import { startLawyersPage as startLawyersPageImpl } from "./src/page.ts";
import { lawyersShell as lawyersShellImpl } from "./src/shell.ts";
import { fingerprintGroups as fingerprintGroupsImpl } from "./src/spoken.ts";
import { writeLawyersFile as writeLawyersFileImpl } from "./src/writer.ts";

// ---- what a file holds ----

/** A day, `YYYY-MM-DD`, by the team's own clock. */
export type LawyersDay = string;

/** What a file says of itself in the open: the id of the taking it is of, and which of its parts it is, from 1. The id is
 *  of letters, digits, `-` and `_`. */
export type LawyersFileNamed = { readonly taking: string; readonly part: number };

/** Who did something, by name, and when. */
export type LawyersDoneBy = { readonly by: string; readonly on: LawyersDay };

/** What a file is, as its first page tells the lawyer: the team by name; the time zone of its days; how many parts the
 *  taking has, and `making`, one text in all parts that were made of the same things in the same order, and another where
 *  that changed between two downloads, so that parts with different ones may lack something between them; what the dispute
 *  is about, in the sentence its members read, `null` where that was never written down, or was removed, or whoever made
 *  the file can't read it.
 *
 *  `hold` is the file that two members make of a hold's locked copies, with the day the hold was placed, its reason, `null`
 *  where that was removed or can't be read, who asked and who agreed. Its copies are those made from the day `from` to the
 *  agreement's: the day the hold was placed, or a later one on which the team was put back from a copy, which brings no
 *  locked ones along.
 *  `member` is the file that a member makes of what they themselves may see of what stayed out of the other. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type LawyersAbout = {
  readonly team: string;
  readonly zone: string;
  readonly parts: number;
  readonly making: string;
  readonly dispute: string | null;
} & (
  | {
      readonly of: "hold";
      readonly placed: LawyersDay;
      readonly from: LawyersDay;
      readonly reason: string | null;
      readonly asked: LawyersDoneBy;
      readonly agreed: LawyersDoneBy;
    }
  | { readonly of: "member"; readonly made: LawyersDoneBy }
);

/** A value of a copied row. The page shows a number by its digits and bytes in hexadecimal. */
export type LawyersValue = string | number | bigint | Uint8Array | null;

/** One locked copy: the day it was made, `null` where the file isn't to tell that, the name of the table it was in, the row as it was, and the files it names, each
 *  by the SHA-256 digest of its bytes, in lower-case hexadecimal, and a name to save it by. Files that stand apart
 *  from any copy of this part are in one whose table is `files` and whose row is empty, since the page shows a file by what
 *  names it. */
export type LawyersCopy = {
  readonly is: "copy";
  readonly day: LawyersDay | null;
  readonly table: string;
  readonly row: { readonly [column: string]: LawyersValue };
  readonly files: readonly { readonly digest: string; readonly name: string }[];
};

/** The bytes of a file that copies name, once however many name it. They aren't held to their digest here. Where they
 *  differ, as those of a file damaged in storage do, the page says so of that file, still lets it be saved, and shows the
 *  rest. */
export type LawyersFileBytes = {
  readonly is: "file";
  readonly digest: string;
  readonly bytes: AsyncIterable<Uint8Array>;
};

/** What the last page tells besides: of files that copies name and that aren't in this one, those too large to be in any,
 *  and those in another part; and the counts for the whole taking, the same in each part, `null` where a file is to say
 *  nothing of them, as a member's own. `stayedOut`: how many things stayed out because they came from a person or may tell
 *  who a source is. `giverUnknown`: how many documents are in although nobody had recorded who gave them. `unread`:
 *  whether rows stayed out that can't be read as they are kept, or that are never given out; the page says that it is one
 *  or the other. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
export type LawyersLeft = {
  readonly is: "left";
  readonly files: readonly (
    | { readonly digest: string; readonly why: "too_large"; readonly size: number }
    | { readonly digest: string; readonly why: "other_part"; readonly part: number }
  )[];
  readonly counts: { readonly stayedOut: number; readonly giverUnknown: number; readonly unread: boolean } | null;
};

/** What a file is written from, in the order it is given: copies and files as they come, and one `LawyersLeft`, last. */
export type LawyersEntry = LawyersCopy | LawyersFileBytes | LawyersLeft;

// ---- in the program ----

/** Seals one page, bound to a text: `PartLocks.seal` of `found/part-locks` under the taking's lock. */
export type LawyersSeal = (bound: string, page: Uint8Array) => Promise<Uint8Array>;

/** Takes the shell, which file it is, what seals, what it is and what it holds, and yields the file's bytes as they are
 *  made, so that no more than some pages of it are held at once (rule: the form). A file that a copy names, and that is
 *  neither given nor told of in `LawyersLeft`, is told to the lawyer as one that Civicsmith no longer has.
 *
 *  It throws what reading the entries throws; what was yielded by then is a file that isn't whole, and its page says so.
 *  It throws as well at what is a defect of its caller: a shell without the one mark, an id or number in another form, a
 *  file given twice, entries that don't end with the one `LawyersLeft`. */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export const writeLawyersFile: (
  shell: string,
  named: LawyersFileNamed,
  seal: LawyersSeal,
  about: LawyersAbout,
  entries: AsyncIterable<LawyersEntry>,
) => AsyncGenerator<Uint8Array, void, void> = writeLawyersFileImpl;

/** Takes a file's fingerprint, and returns it as it is shown and read aloud: sixteen groups of four characters, as the
 *  lawyer's own tool writes them but for the spaces between. Throws at what is no SHA-256 digest in lower-case hexadecimal
 *  (rule: the file's fingerprint). */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export const fingerprintGroups: (fingerprint: string) => readonly string[] = fingerprintGroupsImpl;

// ---- as a release is built ----

/** The page's words, by key. What fills a placeholder: `{part}` of `{parts}` in `part.of`; `{making}` in
 *  `part.making`; `{by}` and `{day}`, who did it and when, in `hold.by` and `own.what`; `{from}` and `{until}`, days, in
 *  `hold.copies`, and `{from}` in `hold.copies_later`; `{zone}` in `days`; `{count}` in `counts.stayed_out` and
 *  `counts.giver_unknown`; `{name}`, a file's, in `file.save`, `file.gone`, `file.too_large` with
 *  its `{size}` in bytes, and `file.part` with the other `{part}`; `{digest}` in `file.fingerprint`. */
export type LawyersPageWordKey =
  | "title"
  | "reading"
  | "no_script"
  | "what"
  | "nothing_sent"
  | "cannot"
  | "cannot.changed"
  | "cannot.device"
  | "cannot.maker"
  | "cannot.unlocked"
  | "cannot.lost"
  | "check"
  | "check.handed"
  | "check.fingerprint"
  | "check.windows"
  | "check.mac"
  | "check.differs"
  | "check.wrong"
  | "passphrase"
  | "passphrase.show"
  | "open"
  | "opening"
  | "fails.passphrase"
  | "fails.not_whole"
  | "part.of"
  | "part.making"
  | "about"
  | "about.team"
  | "about.dispute"
  | "hold.placed"
  | "hold.reason"
  | "hold.asked"
  | "hold.agreed"
  | "hold.by"
  | "hold.unsaid"
  | "hold.copies"
  | "hold.copies_later"
  | "hold.unchosen"
  | "own.what"
  | "days"
  | "counts.stayed_out"
  | "counts.giver_unknown"
  | "counts.unread"
  | "remover"
  | "unsafe"
  | "open_now"
  | "copies"
  | "copies.names"
  | "copies.day_unsaid"
  | "copies.none"
  | "files_alone"
  | "files_alone.why"
  | "value.none"
  | "file.save"
  | "file.gone"
  | "file.too_large"
  | "file.part"
  | "file.fingerprint"
  | "file.damaged";

/** The page's words, a sentence for each key. The edge that builds the page binds them. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type LawyersPageWords = Readonly<Record<LawyersPageWordKey, string>>;

/** Takes the page's script, bundled from a start by `startLawyersPage`, and its words, and returns the shell that every
 *  file is written into. By the policy it states, a browser loads and sends nothing for the page, and runs no script and
 *  takes no style but these two, known by their digests. The page asks besides that no browser translate it, which would
 *  send its text away. Throws where the script holds text that would end it early in a web page, which a bundler writes
 *  otherwise. */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export const lawyersShell: (script: string, words: LawyersPageWords) => Promise<string> = lawyersShellImpl;

// ---- in the lawyer's browser ----

/** Begins the page that the script stands in: says what it can't protect against, and how the file is checked without it
 *  (rule: the file's fingerprint), asks for the passphrase, opens the file, and shows it, or says that the passphrase
 *  doesn't open it or that it isn't whole. Everything from the file is shown as text. A file in it is only saved, never
 *  opened here. */
// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export const startLawyersPage: (words: LawyersPageWords) => void = startLawyersPageImpl;
