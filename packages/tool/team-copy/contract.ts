// The contract of `tool/team-copy`: the program by which whoever holds a team's root of trust takes the whole record
// out into a folder of their own, checks it, and puts it back into a new Civicsmith. The app cannot: it holds a session
// and not that credential. The program runs on that person's own computer. It never sees the credential either: its
// entry, which the edge builds, holds it and adds it to each call. It holds no words, and is given them. What a
// complete copy holds of the team's sources it carries as it comes, sealed: it has nothing that opens it, and asks for
// nothing that would.

import type { AdministratorAbsent } from "@civicsmith/kernel-credentials";
import type { JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { AdmissionCode } from "@civicsmith/kernel-ops";
import type {
  CopyDisturbed,
  CopyNotEmpty,
  FilesUnavailable,
  MigrationFailed,
  OwnerReadings,
  RowMalformed,
} from "@civicsmith/kernel-store";
import type {
  AskingAbsent,
  CheckCode,
  CopyLacks,
  CopyUnreadable,
  ExportCopy,
  ExportEnded,
  ExportUnknown,
  ExportVerdict,
  FormUnknown,
  KindUnread,
  LacksCode,
  LeftOutCode,
  ManifestMalformed,
  ReadingsUnready,
  ReasonMalformed,
  RemarkCode,
  SignerUnaccepted,
  SourcesUnready,
  TableExpected,
  TeamCopyKind,
  UncheckedCode,
} from "@civicsmith/slice-export";
import type { Misfit, NotCarried, RestoreUnready } from "@civicsmith/slice-restore";
import { copyIn as copyInImpl } from "./src/folder.ts";
import { runProgram as runProgramImpl } from "./src/program.ts";

// ---- what the program is given ----

/** The team's Civicsmith could not be reached, or did not answer as one does. What was asked may have been done. */
export type Unreachable = "unreachable";

/** A team's Civicsmith, as the entry reaches it: takes an op's name and its arguments, calls it at the door with the
 *  hosting account's credential, and answers what the op answered, a receipt or a value as it came, or the code it
 *  refused with. The entry asks again by itself where a connection breaks, as often as it sees fit, before it answers
 *  `unreachable`. */
// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
export type Civicsmith = (op: string, args: JsonValue) => Promise<Outcome<JsonValue, string>>;

/** A folder a copy is kept in. A name is relative, its steps divided by `/`, and the program makes every one it uses of
 *  letters, digits, `-`, `_` and `.` alone, never `..`. A folder a name needs is made with it. */
export type CopyFolder = {
  /** Reads at most so many bytes of a file from an offset: none only at its end. */
  readonly read: (
    name: string,
    offset: number,
    length: number,
  ) => Promise<Outcome<Uint8Array, CopyLacks | CopyUnreadable>>;
  /** The size of a file in bytes, or `null` where there is none. */
  readonly size: (name: string) => Promise<number | null>;
  /** Writes a file whole, so that a program broken off leaves the old one or the new; answers whether it could. */
  readonly write: (name: string, bytes: Uint8Array) => Promise<boolean>;
  /** Cuts a file to a size, 0 making it anew, and writes the bytes after it; answers whether it could. */
  readonly append: (name: string, size: number, bytes: Uint8Array) => Promise<boolean>;
  /** Removes a file, or a folder and all in it; one that is not there is accepted. Answers whether it is gone. */
  readonly remove: (name: string) => Promise<boolean>;
};

/** What the program does outside itself. It has no other reach. */
export type ProgramHost = {
  /** Reaches the Civicsmith at an address, having found the hosting account's credential for it where the person keeps
   *  it, never among the arguments; or answers `null` where none was found or the address is no address. */
  readonly connect: (address: string) => Promise<Civicsmith | null>;
  /** Opens the folder at a path, making it where asked; `null` where it is not there, or cannot be opened. */
  readonly open: (path: string, make: boolean) => Promise<CopyFolder | null>;
  /** Prints a line. */
  readonly print: (line: string) => void;
  /** Waits so many seconds, after which the program asks again. */
  readonly pause: (seconds: number) => Promise<void>;
};

/** What the program's own Civicsmith declares, by which a copy is checked and never by what came with it: every
 *  package's readings, and every table with how it is carried. The edge gives both as the composition root has them. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export type OwnCivicsmith = {
  readonly readings: readonly OwnerReadings[];
  readonly tables: readonly TableExpected[];
};

// ---- its words ----

/** The codes the program tells apart where a Civicsmith refuses to go on; any other is told as `other`, by its code.
 *  `manifest_malformed`, `form_unknown` and `kind_unread` say that the Civicsmith a copy is put back into cannot read
 *  it, though this program can. */
export type ToldRefusal =
  | Unreachable
  | Extract<AdmissionCode, "class_refused">
  | ReasonMalformed
  | ReadingsUnready
  | SourcesUnready
  | AskingAbsent
  | SignerUnaccepted
  | ExportUnknown
  | ExportEnded
  | FilesUnavailable
  | ManifestMalformed
  | FormUnknown
  | KindUnread
  | RestoreUnready
  | CopyNotEmpty
  | CopyDisturbed
  | MigrationFailed
  | RowMalformed
  | AdministratorAbsent
  | "other";

/** The keys of the words the program prints, a closed list: every code it can meet, and its own lines. `kind` says which
 *  kind the copy is, and `lacks` what it leaves out by its kind; `left_out`, what the copy leaves out of what
 *  members wrote, each of whom is told in the app; `unstated`, that the copy was made before exports said so.
 *
 *  Of its own: `usage`; `folder_unopened`, `folder_unwritten`, `folder_other` (the folder holds the copy of another
 *  Civicsmith) and `copy_unreadable`; `unconnected`; `begun`, `goes_on` and `took` a table, a scope's markers, files, a
 *  rendering or the parts of a complete copy; `folder_kind`, where the folder holds a copy of the other kind than was
 *  asked for; `signed`, who signed for a complete copy, with which key; `choosing`, until when members choose
 *  passphrases for it, so that the program is run again after that; `parts_unmade`, that its parts are still being
 *  made, so that it is run again a little later; `taking_again` what a check found torn, tables whose rows moved
 *  while they were read or that were written in since, or the parts of a complete copy, made again, so that the words give no reason; `parts_other`, that the parts the folder held of a complete copy are
 *  not those it was completed with, in another folder, and are destroyed; `restless`, where the record changed faster than it was taken;
 *  `completed`; the `fingerprint` to compare with the log; `destroyed`, what was removed from the record and so from the
 *  folder; `outdated`, where a copy completed holds what was removed since, so that another is to be taken and this one
 *  destroyed; `parts_unfollowed`, said of every complete copy that is completed, each time: whether its parts hold
 *  something expunged since is never told, so that it isn't known to be up to date; `more` findings than are listed;
 *  `other`, a code with no word here, as a newer Civicsmith may
 *  answer, by the code; `taken`, when the copy being put back was made, since whatever was removed from the record after
 *  that comes back with it; `checking_there`, `writing` and `put_back`; `enter_again`, what no copy carries;
 *  `unknown_secrets`, of a complete copy, that a source from before is known there by their secret once a member who
 *  may see them has opened their part, and of a reduced one, that none is;
 *  `founder_first`, the founder, who is to be named to get in first; `may_enter`, another administrator to be let in the
 *  same way after them, or first instead, whose words say that a reason is asked and every administrator is told it; and
 *  `let_in`, the one-time password of
 *  the one named, this once. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TeamCopyWordKey =
  | `verdict.${ExportVerdict["verdict"]}`
  | `found.${CheckCode}`
  | `remark.${RemarkCode}`
  | `unchecked.${UncheckedCode}`
  | `refused.${ToldRefusal}`
  | `misfit.${Misfit}`
  | `empty.${NotCarried}`
  | `kind.${TeamCopyKind}`
  | `lacks.${LacksCode}`
  | `left_out.${LeftOutCode | "unstated"}`
  | "program.usage"
  | "program.folder_unopened"
  | "program.folder_unwritten"
  | "program.folder_other"
  | "program.folder_kind"
  | "program.copy_unreadable"
  | "program.unconnected"
  | "program.begun"
  | "program.goes_on"
  | "program.signed"
  | "program.choosing"
  | "program.parts_unmade"
  | "program.took"
  | "program.taking_again"
  | "program.parts_other"
  | "program.restless"
  | "program.completed"
  | "program.fingerprint"
  | "program.destroyed"
  | "program.outdated"
  | "program.parts_unfollowed"
  | "program.more"
  | "program.other"
  | "program.taken"
  | "program.checking_there"
  | "program.writing"
  | "program.put_back"
  | "program.enter_again"
  | "program.unknown_secrets"
  | "program.founder_first"
  | "program.may_enter"
  | "program.let_in";

/** The program's words, a sentence for each key, `{name}` in one filled from what the program has to tell: `{what}`, the
 *  thing by its place in the copy; `{count}`; `{code}`; `{fingerprint}`; `{ends}`, the instant an export or a one-time password
 *  ends, or the choosing of passphrases; `{at}`, the instant a copy was made; `{key}`, the public key a complete copy
 *  was signed with; and `{password}`, a one-time password. The edge that builds the program binds them, so a code
 *  without words does not
 *  compile. */
// canon:19f91f — Packages return codes; words are bound only at the edge, and a refusal is a code, never an exception
export type TeamCopyWords = Readonly<Record<TeamCopyWordKey, string>>;

// ---- the copy in a folder ----

/** Takes a folder, and returns the copy in it as `verifyExport` is given one. The folder holds `manifest.json`, its
 *  parts as `manifest/<n>.json`, each page as `rows/<scope>/<package>/<table>/<n>.json`, each page of markers as
 *  `removed/<scope>/<n>.json`, each file as `files/<store>/<first two of its digest>/<digest>`, and each page of a
 *  complete copy's parts as `sources/<making>/<part>/<page>.bin`, its bytes as they are sealed; the manifest, its
 *  parts and the pages each being exactly the text its fingerprint is over. */
// canon:hv0erp — An export carries its own manifest and is checked on both sides
export const copyIn: (folder: CopyFolder) => ExportCopy = copyInImpl;

// ---- the program ----

/** How the program ended. 0: what was asked is done, and the copy is verified, with remarks or without. 1: the copy is
 *  not verified, or cannot be put back into that Civicsmith; the program said why. 2: it could not go on, which says
 *  nothing of the copy; run again with the same arguments, it goes on from where it stopped. A complete copy ends so
 *  while passphrases are chosen for it, which takes days. */
export type ProgramStatus = 0 | 1 | 2;

/** Takes the arguments a person typed, the host, its own Civicsmith and the words, does what they ask, and prints what
 *  came of it:
 *
 *       take <folder> --from <address> --reason <text> [--complete] [--render <format> …]
 *       check <folder> [--fingerprint <fingerprint>]
 *       put-back <folder> --to <address> --reason <text> [--fingerprint <fingerprint>]
 *       let-in <handle> --to <address> --reason <text>
 *
 *  `take` begins an export and takes every page, marker and file into the folder; has the manifest made, and checks the
 *  whole copy against it before it is sealed; takes again a table whose rows moved while it was read, one written in since it was, once the rest is there, and what the check finds torn, since work goes on meanwhile; and
 *  completes it. What is removed from the record meanwhile it destroys in the folder; what is removed once the copy is
 *  completed it tells, and changes nothing; of the parts of a complete copy it says each time that this is never told.
 *  `--render` adds the record in an
 *  open standard. Given a folder that holds an export it began, it goes on with that one. Each of the three commands
 *  says which kind the copy is, who signed for a complete one, and what it leaves out: by its kind, and of what members
 *  wrote, as the copy's manifest
 *  states them, whether or not the copy is verified; one whose manifest can't be read is said to be so. `take` says
 *  what a copy of the kind asked for leaves out before it begins one, and the kind and the signer as soon as the export
 *  has begun, or is gone on with, before anything is taken.
 *
 *  `--complete` asks for a complete copy, which an administrator has signed for in Civicsmith; without it the copy is a
 *  reduced one. The first run begins it and ends at once, saying until when members choose their passphrases. Run again
 *  after that, with the same arguments, it takes everything else, then the pages of the parts, and has the manifest
 *  made. While the parts are being made it pauses and asks again, ten minutes at most, and then ends, to be run again.
 *  They may have to be taken again once the copy is checked: it destroys those it has and takes the new ones, and says
 *  that it does and no more, since it is told no more. A folder lost while the copy is under way is made good by
 *  another: the same copy goes on there. Where it was completed there with other parts than the first folder holds,
 *  those are destroyed when the program is run on the first again, which says so: none can be taken any more.
 *
 *  `check` checks the copy in a folder, reaching nothing: `--fingerprint` is the one the team's export log states, and
 *  without it the program says that it cannot tell whether this is the copy the team took. Of a complete copy it checks
 *  the signature and every page of the parts, and says each time that it can't tell what is in them, and without the
 *  fingerprint, that it can't tell whether an administrator signed for this copy.
 *
 *  `put-back` checks the copy here first, says which kind it is and which tables will come back empty, and gives it to a
 *  new Civicsmith, which checks it again whole before it writes any of it, and completes it. It says when the copy was made, and the
 *  verdict given there, with every remark and what was not checked. A copy an earlier release took may state
 *  fewer tables than this program knows; that Civicsmith tells which. Of a complete copy it gives the parts too, and
 *  says that they stay closed there until their members open them, and that sources from before are known there by their
 *  secret only from then on; and after a reduced one, that none of them is.
 *
 *  It then says who is to be let in, since no password comes with a copy: the founder, before any other, where they still
 *  administer the team, and the other administrators, any of whom may be named first instead, with a reason. `let-in`
 *  names one, and prints the one-time password with which that administrator chooses their own: whoever runs it gives it
 *  to them. It is run once for each administrator, since no administrator's link opens for another in a copy just put
 *  back. Run again for one, it ends theirs from before and prints another. It serves a team at work too, for an
 *  administrator who lost their password, their recovery codes and every browser they had signed in from.
 *
 *  It asks for no credential and holds none, prints none but that one-time password, and prints nothing the record holds but the names of tables,
 *  digests, items' ids, the administrators who may get in first, and who signed for the copy, with their public key.
 *  Never throws for what a folder holds or a Civicsmith answers. */
// canon:cvdzrd — A full export of the working record needs the root of trust
// canon:hv0erp — An export carries its own manifest and is checked on both sides
// canon:p3qz7g — Exported rows travel in pages, each fingerprinted, fetched, checked and resumed alone
// canon:pz0s2d — A row removed as unlawful to hold is not exported; a marker travels in its place
// canon:awqq55 — A full export takes the leads shared with a project, and leaves out private ones
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
// canon:r1vgyv — A level 1 team's placement cannot be changed once its record is created; a team that must move makes a new copy by export and import
// canon:9w0rm1 — After a team's copy is put back, one of its present administrators gets in first
// canon:rhk8yx — A reset link that one administrator makes for another opens only in a browser where the one who lost their password has signed in before
export const runProgram: (
  args: readonly string[],
  host: ProgramHost,
  own: OwnCivicsmith,
  words: TeamCopyWords,
) => Promise<ProgramStatus> = runProgramImpl;
