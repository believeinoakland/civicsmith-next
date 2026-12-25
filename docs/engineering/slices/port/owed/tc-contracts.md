# tc-contracts: what a complete copy asks of `slice/export`, `slice/restore` and `tool/team-copy`, on paper

Harvest map §6 items 525, 528, 529, 532 and 556 (`5871np`, `m99y27`, `j3d8gp`). The papers are `slice-export.ts` (now the contract of [`slice/export`](../../../../../packages/slice/export/contract.ts)), `slice-restore.ts` (now the contract of [`slice/restore`](../../../../../packages/slice/restore/contract.ts)) and `tool-team-copy.ts` (now the contract of [`tool/team-copy`](../../../../../packages/tool/team-copy/contract.ts)), each its package's contract as it stands, changed: a `diff` against it shows what the copy asks. That of `slice/restore` starts from the contract as [`tc-told.md`](tc-told.md) left it, by which `completeRestoration` tells `intake/source-parts` of each copy put back. No package changes here. The papers were type-checked together, with what is asked of the packages beneath.

| Paper | Formatted | Bound, about |
|---|---|---|
| `slice-export.ts` | 87,370 | 88,000 |
| `slice-restore.ts` | 33,805 | 33,900 |
| `tool-team-copy.ts` | 15,950 | 15,950 |

`slice-export.ts` has two checkers, whose halves part at "the manifest". Its code is written by two, one after the other on one branch: first the signing (from "a complete copy, signed for"), `beginExport`, the log, the notice and the item; then the parts, `exportProgress`, the manifest, `completeExport` and the check. It has some 2,000 to spare under 90,000. Should it pass that, it is cut at "checking a copy": that section and "the parts of a check", 18 KB, are pure, and become a package beneath it.

## The states of a complete copy

One is taken at a time, from its signing to its end. "Members" are those who may see something of a source; everything they are told, `intake/source-parts` tells them.

| State | What moves it on | Who is told what then | What a stop leaves | A removal or a purge |
|---|---|---|---|---|
| **signed** | an administrator signs (`askForCompleteCopy`) | administrators, by `completeCopyAsked` on Your team | one row, or nothing | neither touches it: the rows are exempt from purge |
| → *given way, withdrawn or lapsed* | another signs; `withdrawCompleteCopy`; less than a day is left | the same | the same | the same |
| **choosing** | the operator begins it (`beginExport`), while the signer is accepted | every administrator, by the notice and the item: a complete copy was begun, by whom it was signed, the reason, that something of a source may stay out and that waiting files do. The members, that a passphrase is to be chosen, and until when | the log's row and the asking for parts are written with no wait between them, so both stand or neither. Where the answer is lost, beginning again answers the same export | an expunging changes nothing yet. A purge of the whole store ends the copy, and from that moment nobody is asked to choose |
| **making** | the day has ended; or the parts taken don't stand | the operator, by `exportProgress`: `making` | the making starts again from the start; nothing of the one before is given out | what was expunged is in no part |
| **taking** | the parts are made: all else is taken, then the pages of the parts; the manifest; the check of the copy | the members whose own is in nobody's part, that something stayed out. The operator, the making and the number of parts and pages | what was taken stands, and `exportProgress` says what is left | a row expunged elsewhere, as in a reduced copy: its table is taken again. One of a source's: nothing is said, and the parts are made again after the settling |
| → *making again* | `completeExport` finds that the parts don't stand, by an expunging or by chance | the operator, that something is still to be taken, and no more | the settling is kept, and asked again answers alike | |
| **completed** | `completeExport`: everything else stands, the signer is accepted, and last of all the parts stand | administrators, in the log: when, the fingerprint and the counts | the sealing and the settling are written with no wait between them; the parts, if still there, go at the next start | the sealed copy keeps what it holds; the operator is told that another is to be taken. Of a source's it is never told, and the program says so of every complete copy alike |
| **ended** | `withdrawCompleteCopy`; the export's end after `EXPORT_DAYS`; a purge of the whole store | administrators, in the log, how it was withdrawn. The operator, `export_ended`. The members' To-do leaves | the parts go at the withdrawal, or for the two others at the next export begun and at each start; after a purge nobody chooses, and nothing is made, before that either | |
| **from elsewhere** | the record was put back here with a signing in it that was neither completed nor withdrawn in the copy, as that of the very copy put back always is | administrators, by `completeCopyAsked`: it is from before, and nothing of it is begun or withdrawn here; another may be signed for at once | | |

**A signer is accepted** while they administer the team and their key is not revoked. It is asked as the copy begins, not where one under way is asked for again, and as it is completed, inside the act that rests on it.

**The holder of each fact:**

| Fact | Holder |
|---|---|
| what was signed, by whom, with which key, for which number | `slice/export`, one row an asking; the log's row holds only its number |
| which askings were signed for in this Civicsmith | `slice/export`, a table that never leaves, so that one signed before a copy was put back can't serve twice, and the parts of a copy put back are never let go of |
| that a complete copy was withdrawn | `slice/export`, one row, beside the asking |
| whether somebody administers now | `kernel/members` (`custodyReader`) |
| whether a key is approved, or revoked | `kernel/credentials` (`keyStanding` as it is signed, `OwnerKeyReader.revoked` later) |
| the text that is signed | `found/signatures` (`copyStatement`) |
| until when passphrases are chosen, once the copy began; the making; whether it stands; the pages | `intake/source-parts` |
| which making was taken, and each page's fingerprint | `slice/export`, for the manifest |
| what a copy of each kind leaves out | `slice/export` (`COPY_LACKS`); of one that was made, its manifest (`lacksOf`) |
| the two kinds | `intake/source-parts` (`TeamCopyKind`), below `slice/export`, which passes it on under its name. `kernel/store` takes nothing for it |
| which copies were put back here, of which kind, and their parts | `intake/source-parts` |

## What was decided

1. **The asking comes first, then the export.** An administrator signs in the app, in their own session; the operator then begins the copy with the program. The other order would begin an export that nobody had permitted yet, log it as complete, and leave it waiting. *Tradeoff:* a signature can lapse unused; the administrator signs again.
2. **An asking is known by a number,** one more than the last, as a docket entry is. It serves for one copy, and a second one takes the place of one not begun; while a copy is taken it is refused (`copy_underway`). *Tradeoff:* two complete copies can't be taken side by side.
3. **The day named** ends at most 10 days after the signing, so 4 of the export's 14 are left for the parts, which may be taken more than once by chance; and the copy begins a day or more before it ends, so that members have a day at least. The first day that can be named leaves whoever begins the copy a day too (`BEGINNING_DAYS_LEAST`), so it ends two days or more after the signing. *Tradeoff:* a team can't give its members longer than about ten days, and can't have a complete copy within two.
4. **A copy asked for again while it is taken answers the same export.** An answer that was lost, and a folder that was lost, cost no signature. That holds where the signer is no longer accepted too: such a copy isn't completed, and administrators see by `accepted` that it won't be.
5. **What is signed:** the text of `copyStatement`, below, which holds the team, the number, the signer, the day and the reason, in a namespace of its own (`NS_COPY`). It names no export, for none exists yet, and no fingerprint. So it proves that the holder of a key permitted one complete copy, not that this is that copy. The team's log ties the two, by the fingerprint. `CopySigned`, `SignatureFault`, `isSignedFor` and `signer_unknown` say so.
6. **Who can tell what from it.** Anyone: that the key stated signed exactly that. A receiving Civicsmith, and anyone else with the fingerprint from the team's log: that this is the copy the team logged, and who signed for it, since the log says both. Nobody, from the copy alone: that the key was an administrator's, for the copy brings the list of keys itself; or that it was this copy the signer permitted. A check says both (`signer_unknown`). Among a stranger's means is the team's public page, but it lists the keys of owners, not of administrators.
7. **A signer who no longer administers, or whose key was revoked, stops the copy** until it is completed, and never after. A revoked key may be one that somebody stole. *Tradeoff:* an administrator who steps down within those days costs the members a second choice of passphrase. Any administrator may withdraw a complete copy that another signed for. Bob agrees to both (`qtwdp4caf`, item 769 (g)).
8. **The parts are listed in the manifest** as pages, by part, page, size and fingerprint, after everything else; `sources` states the making, the pages each part has and the locks (`PartsMade`, as `keepPartPage` takes it). The number of parts is that of the locks, and `ExportCounts` counts nothing of them. *Tradeoff:* the manifest tells how many active members the team had. The roster in the copy tells it too.
9. **`partsMade` settles a making in `completeExport` alone,** last of all, after everything that could refuse. It settles the first time it is asked after every page was given out, so nothing else asks it from then on: the first `takeSourcePage` of a making asks it before it hands anything over, and keeps the answer; `exportProgress` answers from what is kept, and asks only while nothing is, when no page has been given out and asking settles nothing. A look keeps nothing. Of the export's own answers none says why parts are taken again.
10. **A copy's manifest states what it leaves out by its kind** (`lacks`), where until now that followed from the kind. What a complete copy leaves out will change with Bob's answer to `qs50tj6m6`, and one made before must go on telling the truth. A complete copy's manifest without it is malformed, so none is taken for a reduced one's. The administrator reads the list before signing, and the program prints it before it begins a copy of either kind. This replaces point (2) of item 633 in that much.
11. **`kind_unread` stays,** for a kind of a later release. An export of an earlier release than this one's code answers it for a complete copy.
12. **`verifyExport` never verifies a complete copy without something unchecked:** `parts_sealed` is said always.
13. **In `slice/restore` a page of the parts is given twice,** as every page: checked and not kept, then kept. So a copy that is refused or given up leaves none, and `intake/source-parts` needs nothing to take pages back. *Tradeoff:* the parts, 4 MiB a member at least, are sent twice.
14. **`copyPutBack` stands where claude/tc-told has it,** after the store has closed and before the log. `keepPartPage` writes earlier, while rows are written: its table never travels, so the store doesn't watch it. Made again, both change nothing.
15. **The program doesn't wait days.** Its first run begins the copy and ends (status 2, "run again"). It waits, ten minutes at most, only while parts are made; `ProgramHost.pause` is new for that. *Tradeoff:* a person has to come back; the members' item and Your team give the day.
16. **`beginExport` takes the kind as an optional argument,** so that a program of an earlier release still takes a reduced copy.

**`qpbfggyy6`** (answered, item 734; a published case older than its last publishing) asks nothing of these packages. The published record writes by its own rebuild, at every restoration, that a copy was put back, and holds what may be done until an owner has compared. `slice/restore` tells nobody anything for it.

## If `qs50tj6m6` is answered

The papers hold as they are. In these three packages alone, this then changes:

- **Option 1, locked with the source part:** the complete list of `COPY_LACKS` loses `giver_words`. The four tables take `leaves_locked`, and `sourcesUnready`, `CopyRead.empty` (`kept_closed`) and the check go by the class. Nothing in `slice/restore` or `tool/team-copy`.
- **Option 2, open in a complete copy:** a table's class is then carried in one kind and not in the other. `carriedAs`, `TableStated` and `OwnCivicsmith.tables` take the kind; the complete list loses `giver_words`, and `earlier_parts` once `part_page` has the class; what is told before anybody signs says that such words go open, and `withdrawCompleteCopy` that they have gone. In `slice/restore`, `part_page` would travel and be watched, so the parts are kept after the store has closed and not before.
- **Option 3, left out for good:** nothing. The papers say this already.

## Met

On paper, for the unit that writes the code to make true:

- `slice/export`, of `OWED.md`: "The two kinds of copy"; of [`p16-copy-kinds.md`](p16-copy-kinds.md), [`w5-sources-contracts.md`](w5-sources-contracts.md) and [`w5-source-parts.md`](w5-source-parts.md): all they owe it with the complete copy; of [`fb-notices-told.md`](fb-notices-told.md): `EXPORT_BEGUN` says who signed.
- `slice/restore`, of `OWED.md`: "Both kinds of copy"; of the same pages: `keepPartPage`, the kind, and what comes back empty.
- `tool/team-copy`, of `OWED.md`: "Which kind is taken"; of the same pages: the parts as bytes, and what a complete copy lacks.
- `kernel/store`, of [`w5-sources-contracts.md`](w5-sources-contracts.md) and [`w5-source-parts.md`](w5-source-parts.md): that it takes `TeamCopyKind`. It doesn't: `intake/source-parts` keeps it.

## Owed by others

**What the packages beneath must give,** one job, claude/tc-beneath, before the code of `slice/export`:

- `found/signatures`: the namespace and the statement. `NS_COPY` joins `Namespace`. Word for word:

  ```ts
  /** The namespace of an administrator's permission for one complete copy of their team's record. */
  export declare const NS_COPY: "civicsmith-copy";

  /** A field of the permission for a complete copy. */
  export type CopyField = "team" | "asking" | "signer" | "day" | "reason";

  /** What an administrator permits: the team by its slug; the number of the asking; their own handle; the day by which
   * passphrases are chosen, as `YYYY-MM-DD`; and their reason. */
  export type CopyPermission = {
    readonly team: string;
    readonly asking: number;
    readonly signer: string;
    readonly day: string;
    readonly reason: string;
  };

  // canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
  // canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
  /** The text an administrator signs, in `NS_COPY`, to permit one complete copy: `civicsmith-copy/1`; `kind complete`;
   * `team <slug>`; `asking <number>`; `signer <handle>`; `passphrases by <day>`; an empty line; and the reason exactly as
   * given, with nothing after it. Each line but the last ends in a newline. The slug and the handle must each be one
   * token of printable ASCII without a space, the number a whole number from 1, the day a real day of the calendar, and
   * the reason not blank and without half a character (a lone surrogate); so no two permissions make one text. */
  export declare const copyStatement: (permission: CopyPermission) => StatementText | MalformedField<CopyField>;
  ```

- `ui/signing`: `MemberNamespace` gets `| typeof NS_COPY`, and its comment reads "What a member's key signs for: ratifying, a "working on" notice, a docket entry, or, for an administrator, a complete copy of the team's record. No other namespace of `found/signatures` is a member's, a release's least of all."
- `intake/source-parts`, the flaw `nbewfkkmk`: nothing sets the alarm for parts that were asked for, or that are to be made again. The two functions stay as they are, since the export calls each with no wait before its own write. Word for word:

  ```ts
  /** Takes the handle, and sets the alarm for whatever of the parts of any copy is to be made. `slice/export` awaits it
   *  after it asked for a copy's parts, and after `partsMade` answered `null` as a copy was to be completed. */
  // canon:9pt351 — An act that creates work for a consumer leaves the alarm armed at that consumer's wake
  export declare const armParts: (parts: SourceParts) => Promise<void>;
  ```

- `intake/source-parts`, that a purge of the whole store ends a copy being taken. It goes by `lastWholePurge` of its own handle, against when the parts were asked for, so no call has to reach it: its tables are exempt, and `slice/export` is told of no purge as it happens. Without this, members are asked to choose for a copy that has ended, and its parts are made, until the next start. In the rule "the states of a copy's parts", the row "done with" reads: "`endParts`: the copy was completed, or given up, or its time ended; or a purge of the whole store after the parts were asked for, from its moment on and without a call | nobody chooses or is told anything of it any more, and nothing is made or given out; the locks and the pages are gone with `endParts`; what a copy holds is out of reach". The parts of a copy put back here are touched by neither.

- `kernel/credentials`, `kernel/members`, `kernel/store`: nothing. `keyStanding`, `ownerKeyReader`, `custodyReader` and the classes are enough.

**The others:**

- `app/plane`: `startExport` is given `sourceParts`, `custody` (`common.custody`), `keys` (`ownerKeyReader`, of which it takes `revoked`) and `zone` (`() => profiles.zone() ?? "UTC"`), and its own test holds `sourcesUnready` empty beside `readingsUnready`.
- `dist/bundler`, the entry of the program: `pause`.
- `edge/words`: under "Owes", by unit.
- The screens: under "Owes", claude/tc-screens.

## Owes

**The order of the work,** each a landing after which `main` is whole:

1. claude/tc-beneath.
2. claude/tc-export, with the lines of `slice/restore` and `tool/team-copy` that keep them whole: until claude/tc-restore, `readCopy` and `beginRestoration` refuse a complete copy as `kind_unread` themselves, since `readManifest` reads one from then on; and `copyIn` answers `sourcePage`, which `ExportCopy` has.
3. claude/tc-restore.
4. claude/tc-source-key, by [`tc-source-key.md`](tc-source-key.md): the key by which sources' secrets are known goes along, locked (item 736). It comes before any complete copy can be taken.
5. claude/tc-program, after which a complete copy can be taken and put back.
6. claude/tc-screens, before which nobody can sign for one. It may be built beside 3 to 5 and lands last.

**claude/tc-beneath:** the three packages above. It closes `nbewfkkmk`. The tests of `found/signatures` get one of the new statement; those of `ui/signing` and `intake/source-parts` change only where they name what changed.

**claude/tc-export:** `slice/export`, `app/plane`, `edge/words`, and the lines named in 2. Closes `n3f7kadte`, `nabnj6w2t`, `nap4j8g1v`, `ng9whkjat`, `njswq6e80`, `nmdz5sztv`, `ntq0d6rf9` and `nxv0wrp77`.

- *Tables, in the head.* New: `asking` (number, signer, at, day, until, reason, key, signature, session; append-only, exempt from purge, `administrators_only`); `withdrawal` (number, at, by, reason; the same); `asking_here` (the number of each asking signed here, a row each; append-only, exempt, `never`); `source_page` (export, part, page, size, fingerprint; a working table, cleared by a purge). `log` gets the number of the asking, `NULL` for a reduced copy; `tally` the pages of parts that left; `run` the `PartsMade` that was taken up. The first two have readings that say nothing (`EXPORT_READINGS`). Each change is a migration with its test.
- *Beginning:* the log's row, then `askForParts`, with no wait between; then `armParts`. A copy that is under way is answered before anything else is judged, its reason and its signer included.
- *Completing:* what must be waited for first; then, without a wait, everything `completeExport` judges today, the signer, then `partsMade`, then the seal, or the manifest and the pages forgotten; then `endParts`; then `armParts` where the parts are to be made again. None of the functions of `intake/source-parts` is called within a transaction, since each opens its own.
- *Letting go:* `endParts` after the seal, after a withdrawal, and in the sweep at each start and each export begun, for every complete export whose asking was signed here (`asking_here`) and that is completed or has no working rows any more. One already let go changes nothing. The export that a copy put back came from stands in the log too, and is passed over: its parts are kept here under the same id, closed, and `endParts` would let go of them.
- *How an asking stands:* `completed` and `withdrawn` by their rows; else `elsewhere` where `asking_here` lacks it; else by the log and the working rows. Only one signed here stops another (`copy_underway`), is begun or is withdrawn.
- *The lock in a manifest* is read by `lockOf` of `found/part-locks`; what else is malformed, `ManifestMalformed` says. Its test takes each case: a kind that says complete without `signed`, `sources` or `lacks`; and a reduced one, or one that says no kind, with `signed` or `sources`.
- *Refusals that say more:* `day_unsuitable` tells the first day and the last; `asking_other` the number it would be; `copy_underway` the export; `sources_unready` the package and the table; `source_page_unknown` nothing.
- *Words:* `unchecked.signer_unknown` says both that it isn't known whether an administrator signed, and whether for this copy; the acts `ask_for_complete_copy` ("Ask for a complete copy", in the full dialog: with it the sources' records leave, locked), `withdraw_complete_copy` and `take_source_page`; `begin_export` anew, since it says that no copy has the sources' records; the 14 new codes; `LacksCode`; `complete_begun`, with `signer`; `screen.team.copy-lacks`, which says that every copy is a reduced one. `kept_closed` comes with claude/tc-restore, and the program's own words with claude/tc-program, but for `found.*`, `unchecked.*` and `lacks.*`, which come with the codes.

**claude/tc-restore:** `slice/restore`, `edge/words`. Closes `n049b2t3n`, `neqnpx95g`, `nrm72yf4t` and `n6c5b8h02`, all four open still. The pages noted of the parts are counts in `RUN` alone, since they are given in one order; which entry is the next stands in the manifest's part. `beginRestoration` forgets them. `judgeCopy` asks `isSignedFor`. `CopyIncomplete` holds while a page of the parts wants, in checking and in writing, so `copyPutBack` never throws.

**claude/tc-program:** `tool/team-copy`, `dist/bundler`, `edge/words`. Closes `n5qwgj44g` and `nbjhtb5sp`. `lacks.reduced` gives way to a sentence for each `LacksCode`; `empty.only_locked` says no more than that the copy is a reduced one; `empty.kept_closed` is new, and `program.parts_unfollowed`: said each time that a complete copy is told as completed, whether or not anything was expunged, that this copy may hold something of a source that was expunged since, and that Civicsmith never tells whether it does. It destroys the folder of a making that no longer stands before it takes the next.

**The tests' worlds:** those that start `slice/export` (`support.ts`, `full.ts` and `taking.cases.ts` there; `support.ts` of `tool/team-copy`) must be given `intake/source-parts` started, a custody, `keys` and a zone; those that start `slice/restore` (`support.ts` and `whole.ts` there; `support.ts` of `tool/team-copy`) are given it already, and their way serves for the others. A small world without a source's package registers one stand-in owner where it takes a complete copy, and none otherwise.

**claude/tc-screens:** `ui/settings`, `ui/intake`, `edge/words`. Closes `nrmq5g5hj`. No drawing shows these acts; each is made of the standard components of `ui/shell`, and `ui-drawings.md` says so.

- *Your team, for administrators,* section "Copies of your team's record". Asking and signing: a `form` with a `field` for the day (`completeCopyAsked` gives the first and the last), one for the reason, one for the key's passphrase and one for its file, as the account of a capture has them; `facts` with what a complete copy leaves out, as a `list`, before the act; the text to be signed, shown whole in a `layout` as it is signed; and one `act` on `askForCompleteCopy`, `reason: "own"`, whose `first` signs by `signWith`. The screen writes the text itself, held to `copyStatement` by a test, as `accountText` is. Beside it: what the signature says, and what it doesn't (`bxjjh5`): that it permits one copy, and neither opens a source's records nor says that a copy is this one. It says that whoever holds the hosting account begins the copy next, with the program, and until when; and that a file still waiting in the inbox stays behind unless it is pulled first.
- *The last one asked for,* a `row` with its state as a `tag` (for one from `elsewhere`, that it was signed for before the record was put back here), its signer, its day, and `withdrawCompleteCopy` as an `act`. In the list of copies: who signed for each complete one.
- *Your team, for any member who may see something of a source,* in both forms of the screen, a section "Your part of a copy", which stands only where `partsAsked` answers one, or `sourcePartStanding` one that is `kept` and that they haven't opened. *Choosing:* `due` with the instant, a `form` with the passphrase typed twice (`takes: "password"`), and an `act` on `lockMyPart` whose `first` makes the lock by `lockFrom`. It says that a lost passphrase can't be replaced, that nobody else learns whether they chose, that a waiting file stays behind unless it is pulled first, and that a part of an earlier copy that they haven't opened does too. The item `choose_passphrase` leads here. *Opening:* a `field` for the passphrase and an `act` on `openMyPart`, in the full dialog, whose `first` makes the opener by `openerFrom`; after it, `unread` where it isn't 0. For one refusal alone, `part_not_opened`, the screen names every cause and none as the one.
- *A source, and wherever a giver is stated or a consent recorded* (`ui/intake`: A source, Add, and an inbox item as it is pulled): where `sourcePartStanding` names any copy, a `layout` of the kind `note` says that earlier withdrawals may be missing and are to be recorded again first, and that a source from before is known by their secret only once a member who may see them has opened their part, and never after a reduced copy (item 736, [`tc-source-key.md`](tc-source-key.md)). Where a part is opened, it is said that the sources in it can then answer by their secret again.

## For the canon

Before the code lands, by the architecture role; each is a reading, and none is Bob's words:

**Folded** (item 712, `cvtssyzww`): `2qtvrv` but for "Withdraw a complete copy;", and three entries this page didn't name, `y830vm`, `c6wr2r` and `t1np75`. What says that a copy can be withdrawn or stopped, in `cvdzrd`, `2qtvrv`, `pg8wrt` and `y830vm`, is folded as decided under item 494 (`csjg7rtxr`, `fold-712-copy-stopped.json`); Bob has agreed (`qtwdp4caf`, item 769 (g)).

- `2qtvrv`, its acts: "Take a copy of the record; Show the list of copies;" becomes "Ask for a complete copy, and sign for it; Withdraw a complete copy; Show the list of copies, and say how one is taken;". To it is added: "**Every member who may see something of a source:** Choose a passphrase for a complete copy; Open their part of a copy that was put back."
- `cvdzrd`: to its body is added "The administrator signs first, for one copy, and names the day by which passphrases are chosen; whoever holds the root of trust then begins it. Until it is finished any administrator can withdraw it, with a reason, and it isn't finished once the signer no longer administers or their key is revoked." Folded, and Bob has agreed (item 769 (g)).
- `pg8wrt`: after "who signed a complete one" is added ", and who withdrew one".
- `j3d8gp`, `v0y95w`, `j69h1r`, `r8305x`, `rv86d1` and `54qf6s` stand as they are. `5871np` and `m99y27` are reworded since, for the one key that goes along (item 736, `cq750h8f9`).

## Must act

- `slice/export` * -> none: the contracts are on paper alone.
- `slice/restore` * -> none: the same.
- `tool/team-copy` * -> none: the same.
