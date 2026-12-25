# `w5-sources-contracts`: the contracts on paper of the pieces of `intake/sources`

The papers are in [`../../splits/contracts/`](../../splits/contracts/), made by script from the contract on `claude/p11-arrivals` with what `main` has changed since. No package has changed. Sizes in bytes, formatted, and as a contract bound to its code (each item's import and binding counted):

| Paper | Formatted | Bound | Checkers |
|---|---|---|---|
| `intake-inbox.ts` | 66,903 | about 69,300 | one |
| `intake-sources.ts` | 87,383 | about 89,800 | two |
| `intake-source-parts.ts` | 22,064 | about 23,300 | one |

**Three pieces, and not the drawing's two.** What item 556 asks comes to some 22,000 beside what `intake/sources` itself must promise of it, and with that it would have stood near 110,000. So the locking of a copy's source part, and the opening of it, stand in a new package above both, `intake/source-parts`. It keeps who chose a passphrase, the parts made, and those not opened yet. What a member may see of a source, and what an opened part does to a consent, stay with the package that holds them, so each fact keeps one holder. The other cut, the givers down into `intake/inbox`, would have left the locking and its cryptography among the details of sources, and cost a slot.

All 146 items of the source stand: 142 in exactly one paper, 105 of them word for word; four are divided (`SOURCES_PACKAGE`, `Sources`, `SourcesStart`, `startSources`). About 200 bytes are left under 90,000 in `intake/sources`, and some 300 more once its paragraph "On paper alone" goes: nothing is added to it later without a cut first, and the givers are that cut. Each paper has such a paragraph, which names what it rests on that isn't on `main`; the pull request that brings the code leaves it out.

What stands under "Met" holds on `main` once the piece's code has landed.

## Met

- `intake/sources`, item 556 ("its rows locked for the complete copy", `OWED.md`): `inboxLocked`, `sourcesLocked` and the whole of `intake/source-parts`; paid marks, and that a document was shown genuine, in both kinds of copy (`SOURCES_PACKAGE`, `GenuineKept`); the read for the warning (`sourcePartStanding`, which names a copy once one was put back); a consent against an earlier withdrawal (rule: a consent in doubt; `settleConsent`, `WITHDRAWAL_ITEMS`). The notices `n4hm1vaqs`, `nrpr2h3xh`, `nttfhpd3y`, `n9ks6g4d0`, `nqbtwf5qa` and `nvfwbefak` are met in the words, and closed by the pull request that brings the code.
- `intake/sources`, "Keep an expunging `terminal`" (item 539): `markPaidResult`, `expungeItem` and `expungeDetail` say so.
- `intake/sources`, from the drawing: the kind `answer`, with its table of states (`intake/inbox`, rule: a source's answer), and the other new promises: `makeSender`, `senderBySecret`, `itemsKnown` by a source, an arrival or a document, `answersHeld`, `itemsChanged`, `recordAnswerItem`, `cutInReasons`. Two more were found in the code: `releaseSender` and `Sender.openly`, for the source whose last open knock was cleared, and `itemSeen`.
- `slice/docket`, item 546 and `39yen6`: the day a response was withdrawn (`WithdrawnTold`).
- `intake/sources`, 406: an arrival's name, `arrivalsGiven`, `withdrawnOf`, `fromCopy` and the rule "a copy put back" are kept. Each item it takes of capture (`ArrivalId`, `arrivalNamed`, `arrivalsOf`, `arrivalsUntold`, `Arrived.fromCopy`, `factsChanged`, `filesArrived`, `holdersOf`, `documentsGone`) stands in the papers of capture's family with what it rests on; none falls short.
- `intake/sources`, the first flaw that 406's page (`p11-arrivals.md`, "Owes") leaves, that five reads don't ask `arrivalsUntold`: mended in the words where it does harm. `withdrawalsWaiting` counts whoever sent the same bytes in a limited archive, so their waiting withdrawal holds a case that cites the open document; and `sameGiver` counts them, so two documents of one person aren't taken for independent. `attributionOf`, `restsOf` and `sourcesOf` go on leaving them out, and `attributionOf` says why: a case, or a member, would be told of a document they may not see. What they say of the open document stays true, since it is of the arrivals they name. The second, `fromCopy` as `null`, is no flaw: the contract says when it is so, and a member is asked.
- `intake/sources`, `intake/inbox`, from `w4-capture-contracts.md`: `inbox` takes the waiting files. After the commit in which `cutPaidAddress` is called, `armCapture` is.

`OWED.md`'s rows "A list of the sources the caller sees" and "`attributionOf` for a member who is away" stay as they are: nobody asks for the first, and the second is refused on purpose.

## Owed by others

**`kernel/store`: two classes of a table, a job of its own, checked blind, that lands before the code of this family.** `slice/export` changes with it, since its types name every class, and `edge/words` for the words of the classes. The new and changed items, word for word:

```ts
/** The table's rows never leave: the export names the table and carries no row of it. Secrets, and digests of
 *  secrets. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type NeverExported = "never";

/** The table's rows travel as they are in a complete copy; a reduced copy names the table and carries no row of it.
 *  Words that may name somebody who gave the team something, told to every reader of what they stand on, so that no
 *  passphrase locks them. While no complete copy is made, they travel in none. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type CompleteCopyOnly = "complete_copy_only";

/** The table's rows are a source's: they leave in a complete copy alone, and there only locked, each member's part
 *  under a passphrase of their own. No reader of an export is given one, in either kind of copy: every copy names the
 *  table and carries no row of it, and the table's owner answers, member by member, what is to be locked
 *  (`OwnerLocked`). While no complete copy is made, they leave in none. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:xvmk0h — A source's records are exempt from purge and never leak
export type LeavesLocked = "leaves_locked";

/** How a table's rows may leave the team, which every table states. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
// canon:j328nb — This dimension's sensitive tables carry export classes, a design constraint against a dossier
export type ExportClass = Exported | AdministratorsOnly | CompleteCopyOnly | LeavesLocked | NeverExported;

/** The two kinds of copy of a team's record: `complete`, which an administrator signs for; and `reduced`. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export type TeamCopyKind = "complete" | "reduced";

/** Takes the exporter, and returns the same reader for a complete copy, which alone reads the rows, the tombstones and
 *  the purges of a table of the class `CompleteCopyOnly`. The exporter as it was named reads for a reduced one. Whether
 *  a complete copy may be taken is judged before it reaches here. */
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export declare const ofCompleteCopy: (exporter: Exporter) => Exporter;

/** The table's rows do not travel in the copy the exporter reads for: its class is `never` or `leaves_locked`, or it is
 *  `complete_copy_only` and the copy a reduced one (`ofCompleteCopy`), or the table is derivable and travels as its
 *  rule. */
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
export type RowsWithheld = "rows_withheld";

/** One row that is to be locked, as one member may see it: its table, by its name; a key, the same for every member who
 *  may see the row, by which it is told whether it is in anybody's part; and the row, without what that member may not
 *  see, and without a word that anything is left out. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
export type LockedRow = { readonly table: string; readonly key: string; readonly row: Row };

/** What one package offers of its tables of the class `leaves_locked`, which its contract gives. `seen` takes the
 *  context of a call made for one member, who may be away, `kernel/ops`' own (`Call`), answers as in a session of
 *  theirs, and answers every row that member may see, at once, whole and awaiting nothing, so that all that is locked
 *  is of one instant. `expungings` answers how many rows were ever expunged of these tables, by which it is known that
 *  what was read before is to be read anew. `putBack` takes rows as `seen` answered them, whoever they were for, and
 *  the instant their part was opened, and writes them into its tables in one transaction of its own, keeping what is
 *  held there: the same rows again change nothing, and what two parts say of one row is put together, but nothing comes
 *  back that was expunged there, or that another part says was expunged. It answers how many of them it couldn't read,
 *  which it leaves out. What it puts back is seen by nobody who couldn't have seen it where it came from. */
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j3d8gp — A copy is put back without its source part where nobody opens it, and members are told what is missing
export type OwnerLocked<Call> = {
  readonly owner: PackageName;
  readonly seen: (call: Call) => readonly LockedRow[];
  readonly expungings: () => number;
  readonly putBack: (rows: readonly LockedRow[], opened: Instant) => number;
};
```

- `kernel/store`, comments and types that change with them:
  - `ExportedRows` and `ExportedTombstone`: `exportClass: Exported | AdministratorsOnly | CompleteCopyOnly`.
  - `exportTombstones`: "A tombstone in a table whose class is `never`, or that no bound package declares," becomes "A tombstone in a table whose rows do not travel in this copy (`RowsWithheld`) but for being rebuilt, or that no bound package declares,". So a marker in a locked table is withheld and counted in both kinds: its key alone could tell. The owner's own row that something was removed travels in the parts.
  - `exportPurges`: "A table whose class is `never`" becomes "A table whose rows never leave, leave locked, or do not travel in this copy by their class".
  - `exportIdFloors`: nothing. A floor is worked out of the ledger, which knows the ids of rows that never leave, and so of locked ones; it says only hundreds. The ids of sources and items are opaque and have none.
  - `isNewCopy`: "no declared table whose class is not `never`" becomes "no declared table whose class is neither `never` nor `leaves_locked`", and "Any other table whose rows never leave" becomes "Any other table whose rows never leave, or leave locked,". The rows of a locked table come later, by its owner, beside what is there. A table of `complete_copy_only` counts as one that travels.
  - `OwnerReadings`: "A table whose rows never leave, or which travels as its rule, has none" becomes "A table whose rows never leave, leave locked, or travel as its rule, has none"; one of `complete_copy_only` has one.
  - `OwnerRebuild`, `openRestoration`, `closeRestoration`, `CopyDisturbed`: nothing. A locked table takes no rows in a restoration.
- `kernel/store`, what is read and named: the exporter reads no row of a locked table in either kind; the manifest names the table with its class and says that its rows are in the source part or, in a reduced copy, not there. It reads a `complete_copy_only` table only through `ofCompleteCopy`; a reduced copy names it with no row. Until `slice/export` makes a complete copy, both classes travel with no rows, so nothing leaves that doesn't today.
- `kernel/store`, who declares which: `leaves_locked`: the items, what they hold, senders and removals of `intake/inbox`; the entries, details, readers, what an entry was learned from, givers, who knows, questions, consents with their evidence and doubts, readings and removals of `intake/sources`; `source_link` and `source_link_replaced` of `substrate/people`. `complete_copy_only`: the words that show a document genuine (`intake/sources`); the parts of a copy put back, sealed (`intake/source-parts`); a stranger's note (`intake/capture`); an account's words with their signature (`intake/review`); and, of `kernel/provenance`, the giver a member stated and what a member wrote of a record made or obtained in person.
- `kernel/provenance`: with the classes, those two tables become `complete_copy_only`, since every reader of the document is told what they say. `InHandNotCarried` and `PROVENANCE_READINGS` then say "in a reduced copy". It is a small job after the classes, and nothing waits for it.
- `found/part-locks`: a new foundation, which does the cryptography; none is there yet. Until it lands `PartLocks` is a port that nobody fills, and `intake/source-parts` isn't started. In the browser: takes a passphrase, the copy's id and the member's handle, and makes the lock, and again the opener: PBKDF2-HMAC-SHA-256 of the passphrase in Unicode's form NFC, 600,000 rounds, salted by the copy and the handle, gives the private half of an X25519 pair; the lock is the public half. In the program: `lockOf`, `drawn`, `matches`, `seal` (a fresh pair for each page, HKDF, AES-256-GCM, the text it is bound to as its additional data) and `open`. A passphrase has at least 12 characters, as `PASSPHRASE_LEAST` of `ui/signing`. Making the lock in the browser keeps the passphrase out of the program, and is needed anyway: Cloudflare's runtime is known to refuse more than 100,000 rounds, which its builder checks.
- `kernel/credentials`, before `intake/source-parts`: `AwayCredentials`, `awayCredentials` and the head name a third holder. In the comment of `AwayCredentials`, "Whoever holds this looks for a member only at what that member asked for, or to go on with what they signed. What is found is told to that member alone, but that a signed case was not published, and by which check, which its project's owners are told too." becomes "Whoever holds this looks for a member only at what that member asked for, or to go on with what they signed; but `intake/source-parts` looks for every active member at what they may see of a source, asked or not, while a complete copy of the team's record is made, to lock it for them alone or to tell them alone that it isn't locked. What is found is told to that member alone, but that a signed case was not published, and by which check, which its project's owners are told too." The line `// canon:m99y27` is added.
- `slice/docket`, `slice/case-drafts`: the `seen` of their kinds of inbox item is asked for a member who is away too (`InboxKindSpec`), and answers as in a session of theirs. The docket's asks `isSession`, which refuses one, so the responses and comments would be in nobody's part. It changes with the job that brings each of them the handle `inbox`, before `intake/source-parts` lands.
- `kernel/members`: a reader of every member active now, in order of handle, for `ActiveMembersReader`. `main` has a page by handle for a session, and no such reader.
- `slice/export` (its row on item 556): begins a complete copy only once `lockedOwners` names every package with a locked table; calls `askForParts` with the end of the day named, which leaves time within `EXPORT_DAYS`; takes pages by `partsMade` and `partPage`, last of all, and all again when `making` has grown, which it does by chance too, so it says no more of it than that they are to be taken again; says to whoever asks for a copy and whoever signs one, before they do, and to every administrator it tells, that a file still waiting in the inbox stays behind unless it is pulled first (Bob agreed, `qkrdzdmzv`, item 735), and in every complete copy alike that something may have stayed out; and calls `endParts` as it completes, is given up or runs out. It tells nobody who may see sources: `SOURCE_PARTS_ITEMS` does.
- `slice/restore` (its row on item 556): `keepPartPage` for each page checked, and `copyPutBack` for either kind, `reduced` for a copy that says none. It can't have the key that knockers' secrets are digested under (`KNOCK_KEY`) entered again: an installation draws it and shows it to nobody. So it is the same only where a copy is put back in the same installation, and elsewhere the restore says that sources from before aren't known by their secrets, and that a member records what they say. Whether the key may go along, locked, is asked of Bob (`qmxtm1q7x`, option 1).
- `tool/team-copy` (its row on item 556): carries the pages of the parts as bytes. It has nothing that opens one.
- `edge/words`, and the screens of Your team, a source and Add (their row on item 556): `partsAsked`, `lockMyPart`, `openMyPart` and `sourcePartStanding`: where it names any copy, the warning stands where a giver is stated or a consent recorded; `settleConsent`, `ConsentEntry.doubts`, with the day of the withdrawal, and its source only where the member may see it; `fileStayed` of an item; `GenuineKept` whose words stayed behind; the items of the two packages. The screens make lock and opener by `found/part-locks`. Where a passphrase is chosen it is said that a lost one can't be replaced, that a file still waiting in the inbox stays behind unless it is pulled first, and that a part of an earlier copy, not opened yet, can't be opened in the new one without it. Where something is expunged while the caller's standing names a complete copy, it is said that a part nobody has opened may hold it still, sealed, and won't bring it back. The page where a source answers says to everyone, beside the one refusal, that a team which moved may not know a secret from before, and that a withdrawal is then to be told to a member. `edge/words` divides the codes of `intake-sources` between the packages.
- `ui/intake`: `ConsentEntry.doubts`, `InboxItem.fileStayed`, and a reason and words of what shows a document genuine that may be `null`.
- `slice/publication`, `slice/case-preparation`: `Attribution.genuine` may be without its words (`GenuineKept`): a case that relies on it asks for the statement to be made again, since a case says how.
- `substrate/people`: `OwnerLocked` in place of readings for its two tables: `w4-organisations-contracts.md` says that `PEOPLE_READINGS` states both, and it states neither. A link goes into the part of each member whom `sourceLinksOf` answers it to; the root registers it with `intake/source-parts` last. That closes `nrh79ka8y`.
- `intake/capture`: the comments on `waitingFiles` and `holdersOf` name `intake/inbox`, and that on `arrivalNamed` both.
- `intake/file-safety`: nothing. `waitingFile` still comes by the root.
- `app/plane`: `startInbox` before `startSources`, with `waiting`, `forgetWaiting`, `secretKey`, `owners`, `gathering`, `withholding` and the hold on `SOURCES_ITEMS`; `startSources` with `inbox`, `withholding`, `localDay` (the team's zone by `governingZone`, UTC while there is none) and a hold on `WITHDRAWAL_ITEMS`. Neither takes `provenance`, which the code never used. `waitingFile` is given `inbox`. `INBOX_PACKAGE`, `INBOX_READINGS` and `SOURCES_READINGS` join its lists. `sourceReader` goes to people's slot, as today. Later `startSourceParts`, with its three owners. For `slice/action`, once it has code: `detailsExpungedUnderHold` beside `expungedUnderHold`.
- `slice/docket`, written anew in wave 10: `withdrawnOf` answers `{ withdrawn, day }`, and `day` is what an entry under `39yen6` says. It is of a recorded withdrawal that stands; while one only waits there is no day, and the response is held (`jp8djv`). The docket keeps the day with the entry it prepares, since a later consent can end the withdrawal. What the branch's page asks of it, and which this unit leaves as it stands:
  - keep `arrival` with a response as it is filed; it is the same each time it is asked.
  - choose a response's arrival from `arrivalsGiven` where it wasn't filed by its item. Compare the day with `reached`, never `at`; it is `null` for what was pulled before a team's copy was put back, until the part that holds its item is opened. Where `whole` is false, never take the only one left as the one it came by. A member who is asked which one names `of` and `at` together, and is shown no name.
  - never take, nor offer, an arrival whose `fromCopy` is `true`. Where it is `null`, take it by no rule, and only as a member names it.
  - ask `withdrawnOf` of a response, by the arrival kept, and hold it on `stands` and on `waits`; ask `withdrawalsWaiting` of a case's own documents only. Pass `given` only where `throughInbox` is false. `unstated` is the usual answer until somebody records who gave it: say what follows from it.
  - never read `none` or `unstated` in a copy put back as a withdrawal's having ended.

**Who takes the new handle.** By `canon uses` and `git grep` on `main`, 25 December: no import still names the old package for an item that moves; only the handle and the start are left.

- `slice/case-drafts`: `CaseDraftsStart` gets `readonly inbox: Inbox` beside `sources`; `src/start.ts` gives `start.inbox` to `bindInboxKind`. `sources` stays for `attributionsChanged`.
- `slice/docket`: `DocketStart` gets `readonly inbox: Inbox` beside `sources`; `src/inbox.ts` gives `state.given.inbox` to both `bindInboxKind`. `sources` stays for `restsOf` and `withdrawalsWaiting`.
- `slice/inquiry`, `slice/assistant`, `slice/case-preparation`: `sources` stays, and nothing changes in their contracts.
- `ui/document`, `ui/entry`, `ui/intake`, `edge/words`: types and names alone, each from the right package already.
- Tests' worlds that call `startSources` by hand: `slice/case-drafts`, `contradiction`, `docket`, `import`, `inquiry`, `steps`, and `sourcesOf` of `tools/world`. All must start `intake/inbox` too.

**The plan of the splits, for the coordinator:**

- `splits/ORDER.md`: one piece more, `source-parts`, **W**, last of wave 5's family, and three jobs before this family lands, below, with `kernel/store`'s and that of `found/part-locks`, which takes the comment of `kernel/credentials` with it: wave 5 is 3 + 7 + 7 in place of 3 + 6 + 2. "In short", the counts so; "Canon entries": `source-parts` and `part-locks` have none yet.
- `splits/README.md`, the row of sources: `inbox` 67 (69), `sources` 87 (90, at the line where it would be cut again), `source-parts` 22 (23).
- `splits/sources.md`, at its head: "Three pieces, not two: the locking of a copy's source part stands above both in `intake/source-parts`. The contracts are in `contracts/`, and what each promises beyond this drawing in [`w5-sources-contracts.md`](../port/owed/w5-sources-contracts.md)."

## Owes

For the builders, by piece.

**The order.** `main` is whole after each step.

1. `kernel/store`, with `slice/export` and `edge/words`: the two classes.
2. `intake/inbox`, while it still passes its items on, gets `INBOX_PACKAGE`, which names no table yet, `InboxStart` and a `startInbox` that is given sources' handle and answers it as its own; `app/plane` and `tools/world` call it. `tools/world-sources`, a new package beside `tools/world`, starts both for a world and answers both handles, over `startCaptureFamily` of `tools/world-capture`. It can't stand in `tools/world`, which rests on `slice/inquiry` and `slice/contradiction`, whose tests need it, nor in `tools/world-capture`, on which the tests of `intake/sources` rest.
3. `slice/docket`, `case-drafts`, `contradiction`: the first two take `inbox`, and the worlds of all three call the starter.
4. `slice/import`, `inquiry`, `steps`: their worlds call the starter.
5. `intake/inbox` and `intake/sources` in one pull request, since the code comes from a held branch, with `app/plane`, `edge/words` and `tools/world-sources`: five packages. `inbox` is built first and `sources` on it. In it the order of the two starts turns round, which only the root and the starter see. `ui/intake` reads the fields that are new at its next job; its tests make `InboxItem` and `ConsentEntry` by hand only if they are typed so, and then change with the landing.
6. `found/part-locks` with the comment of `kernel/credentials`, then `intake/source-parts` with `app/plane` and `edge/words`, each by itself, at any time after 5. Nobody uses it until `slice/export` makes a complete copy.

By piece:

- `intake/inbox`: takes `arriving`, `bounds`, `inbox`, `secret`, `words`, `notices`, and of `consumers` the clearing, the files, the bounds and the gatekeeper; of `removing` the item's half; of `view` the item's half. Tables: `item`, `content`, `file`, `putting`, `counted`, `turned_away`, `gatekeeper`, `source` (its name may stay), a `removed` for items and documents, a `cut` for the addresses cut back, a feed and a `place`. `leaves_locked`: `item`, `content`, `source`, `removed`; `exported`: `gatekeeper`; the rest `never`, `turned_away` too, as on `main`. It depends on `intake/capture` (`arrivalNamed`, `holdersOf`), `captured-files` (types), `gathering` (`admitPulled`), `review` (`heldDocument`, an op, so named in `dependsOn` and given no handle), `withholding` (`documentsGone`, `expungeDocument`), and `kernel/grammar`, `store`, `ops`, `record`, `scheduler`, `notice`, `authority`.
- `intake/inbox`, the consumers: `inbox-clear` is what `sources-clear` was but for what shows a document genuine, and `inbox-gatekeeper` is `sources-gatekeeper`. The item kind of `SOURCES_ITEMS` keeps its name; its owner is this package. An op's name doesn't change.
- `intake/inbox`, clearing a knock: marks the sender as openly seen in the same commit, where `outliveItem` judged what is held of them. What it judged is `sources-tell`'s now, by the feed: `releaseSender` with `nothing`, or `unseen` where members only said whether they know them. Until that run the sender is seen as they were a moment before.
- `intake/inbox`, `answer`: an item of this kind has no `about`; `seen` is asked by its source and `to`. One spelling of `to` is kept, as `spelled` of `consent.ts`, by which the same withdrawal is known again. `answer_entry` goes: the owner reads it out of `to`.
- `intake/inbox`, the secret: each sender's row says which key its digest was made under, by a digest of the key, so that `Sender.answers` is told. `senderBySecret` looks among those of the present key alone, and answers every sender with that digest; `Sender.same` is read so too.
- `intake/inbox`, `putBack`: a row of `item` takes `handled` and what goes with it from whichever has the later instant; a key in `removed`, here or in the part, leaves `content` empty. An address that stands alone in a reason and begins with one in `cut` becomes that one: the longer isn't kept anywhere to be compared with, and only what was cut here since the copy was put back is in `cut`. `intake/sources` does the same with evidence and citations, by the marks made here since. One test of each: the item returned here, the item expunged here, the address cut here, each before the second part is opened.
- `intake/inbox`, `fileStayed`: true of an item put back that waited with a file. The name, type, size and digest stay in `file`.
- `intake/sources`: takes `attribution`, `arrivals`, `consent`, `disclose`, `evidence`, `genuine`, `givers`, `history`, `knowing`, `origin`, `paid`, `telling`, the detail's half of `removing`, the source's half of `view`. Tables: `entry`, `detail`, `reader`, `learned_from`, `giver`, `knowing`, `asked`, `consent`, `consent_evidence`, `reading`, a `removed` for details, and a `doubt`, all `leaves_locked`; `paid`, `genuine` and `made_from`, `exported`; `genuine_words` (`who`, `how`, `reason`, by statement), new, `complete_copy_only`; `telling`, `changed`, `place`, `never`. It depends on `intake/inbox`, `capture`, `review` (`heldDocument`, an op), `withholding` (`cutPaidAddress`, `documentsGone`), and the kernel's as `inbox`. Not on `gathering`, nor on `kernel/provenance`.
- `intake/sources`, one transaction each: `recordAnswer` opens it, writes the consent and calls `recordAnswerItem`; `recordGiver` with someone new calls `makeSender`; `markPaidResult` calls `cutPaidAddress` and `cutInReasons` within `askHold`, and once it has committed `armCapture`. `answerAsSource` writes nothing itself: it works out whose the secret is and what the question was, both always, and calls `takeAnswer` with what each sender answered, none for what it doesn't recognize. A withdrawal by a known secret whose question it doesn't find is one of everything. That is new for a team with no copy put back too: a mistyped question withdrew nothing, and now a member is asked to record that everything was.
- `intake/sources`, `attributionsChanged`: what an item changes was said in the commit of the act; it is said at the run of `sources-tell` now, by the inbox's feed, as the contract allowed already for other changes. `withdrawalsWaiting` reads the inbox itself, so nothing is published meanwhile.
- `intake/sources`, `withdrawnOf`: the day needs the first instant as well as the last: `recordAnswer` keeps `AnswerHeld.first` beside `given`.
- `intake/sources`, `sourcesLocked`: a part's rows, member by member, by the `View` of an away context, whose sight is the member's own. An entry's row leaves out a reference the member doesn't see, a detail's row the evidence for whoever isn't a reader, and what an entry was learned from is given to those alone who see it by that, and to no reader or recorder, since its absence would tell them. The rows of `asked` go to whoever sees the source and what is asked about. A consent and a public citation have one column more, whether it opened its detail to each audience as the parts were made: `attributed` over the view of everything, without `everyone`, and `false` while a withdrawal of the source waits. It tells the part's member nothing that a case of theirs wouldn't have shown them. Put back, two rows of one key make one, each column taken from whichever has it, but for what `removed` names. So an entry whose `learned_from` isn't here is seen by its recorder and readers alone, which today's `entry` answers already. A consent's part always holds every withdrawal that ends it, since both are seen by the same rule.
- `intake/sources`, doubts: judged as rows are put back, and again when a waiting withdrawal that came with a part (`AnswerHeld.opened`) is recorded, against each consent recorded here since the copy was put back and before the part was opened. The item is seen by whoever sees the consent. One test walks the table.
- `intake/sources`, `isShownGenuine` stays true of a statement whose words stayed behind: the grade rests on the fact.
- `intake/source-parts`: written from its paper. Tables: `copy`, `choice` (member, copy, lock), `page`, `stayed_out`, `never`; `put_back`, `exported`; `part_page`, with the locks of the parts put back, `complete_copy_only`; `opened` (member, copy), `never`. Whose a closed part is isn't known until it is opened, and an opened one's pages and lock are written over with chance. Consumer `source-parts-make`. The contexts of all members are made first, since that waits; then every owner is asked for each in one turn; then the pages are sealed. What stayed out is told by the rows' keys: in some member's rows, and in nobody's part. A member who chose and was deactivated since has no part. The length is worked out of every owner's rows for all members, each key once, before anything is sealed.
- `intake/source-parts`: the packages it depends on: `intake/inbox` (a type), `kernel/grammar`, `store`, `ops`, `scheduler`, `notice`, `authority`, `credentials`. It is made from `tools/template`.
- `intake/inbox`, `intake/sources`: tests: `door` and `inbox` cases go to `inbox`, with their parts of `removing` and `refusals`, over a world that binds the kind `answer` itself; `consent`, `history`, `told` and `arrivals` stay, over a world that starts both. The case that imitates a copy put back by emptying the table of items goes by a world in which nothing was put back. New cases: the table of the kind `answer`; the table of a consent in doubt; the day of a withdrawal.

## For the canon

To be folded once this has merged and before a piece lands.

- `zrp515`. Title: "`intake/sources`: who a source is, and what may be told of them". Body: "Who a source is and what of them may be published, with their consent and its withdrawal: what became known of them, who may read it, who gave each arrival of a document, what shows a document genuine, and which results a paid service gave. What a source hands in or answers waits in `intake/inbox`." Its why stays.
- `r4pxde`: its last sentence goes. "Who a source is, and what they consent to, is `intake/sources`'." stays, and "It holds that a sender exists, and says of an item to nobody more than its kind's owner allows." follows it.
- A new package entry in `ywmjnp`. Title: "`intake/source-parts`: the source part of a team's copy". Body: "For a complete copy, each member's part of what is held of sources, locked under a passphrase of their own; and, where a copy was put back, which parts are still closed, and the opening of each by its member. It asks the packages that hold a source's records what each member may see, and never says who chose a passphrase or that anything stayed out but to the member concerned." Why: "What locks a source's records is kept apart from what they say, and together with `intake/sources` it passes the size that a contract is held to."
- A new package entry in `kr4e3c`. Title: "`found/part-locks`: locks that a passphrase opens". Body: "Makes of a passphrase, in the member's browser, a lock that seals and doesn't open, and again what opens it; and seals and opens pages under one. It keeps nothing." Why: "The program that seals a source's records is then never given a passphrase."
- `ywmjnp`: "sources" becomes "the inbox, sources and the source part of a copy" in its list.
- `ybn987`: `intake/source-parts` joins the packages named on the capture side.
- `j69h1r`: "A source's tables travel locked in a complete copy, and in a reduced one with no rows, as never-exported." gains: "Words that may name somebody travel in a complete copy as they are, and in a reduced one with no rows." `gas6th` needs no change.
- `j3d8gp`: "While any of it is closed, and always after a reduced copy, the place where" becomes "Once a copy of either kind was put back, the place where". That something stayed out of every part is told only to the members it concerns (`m99y27`), and which parts will never be opened is known to nobody, so no screen could say when the warning may end. It is asked of Bob (`q945n7yqb`), and folded only once he agrees; the papers warn more than the entry asks, and never less.
- `m99y27`, `xvmk0h`, `5871np`: their words hold. Of `jgdprv`'s group no other entry says a word that the two kinds of copy make untrue.
- The keys that `zrp515` and `r4pxde` implement alike, divided by script, by which items cite an entry under each: `d9hd76`, `pq4twv` and `5mwm51` are both's; `c9t9tb` and `qbvmsv` are sources' alone; `md6c9b` and `qfhazf` are the inbox's: sources cites one entry of the first (`wphg6m`, for the bound on answers) and two of the second (`5ybmez`, `8wv430`), and holds none of the doorbell. `intake/source-parts` implements `m99y27`, `5871np`, `j3d8gp` and `5mwm51`.

## Must act

- `intake/sources` * -> none: no contract of a package has changed; the papers are documents.
- `intake/inbox` * -> none: the same.
- `kernel/store` * -> none: its new words stand on this page alone, until their own job.
