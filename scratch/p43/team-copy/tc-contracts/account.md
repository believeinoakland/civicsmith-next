# claude/tc-contracts: a complete copy, on paper

Committed on claude/tc-contracts in /home/user/tc-contracts, on origin/main at d38af5040. Not pushed; no pull request. Nothing under packages/ changed. An `origin/claude/tc-contracts` already stands at 6ceb8e00d, an ancestor of this, pushed by somebody else; a plain push goes over it.

**Done.** Three papers in docs/engineering/slices/splits/contracts/: slice-export.ts (85,771 bytes; bound about 86,700), slice-restore.ts (33,759) and tool-team-copy.ts (15,551). The page is docs/engineering/slices/port/owed/tc-contracts.md: states, holders, 16 decisions with their tradeoffs, the three answers to `qs50tj6m6`, what is owed beneath word for word, the work of each unit, screens, canon, "Must act".

**Waits on another branch:** slice-restore.ts starts from the contract of claude/tc-told (706946df1, pushed, not merged), whose field is `sourceParts` and which tells `copyPutBack` the manifest's `began`, not `made`. Diff it against `git show origin/claude/tc-told:packages/slice/restore/contract.ts`. If that branch changes, look at this paper again.

**Checked:** the three papers type-check together in a scratch copy, with the asks to found/signatures and `armParts` declared beside them (a wrong type put in on purpose was found). Existing items were checked as declarations, not against today's code, which doesn't have the new fields yet. Every title cited in the papers is the canon's. `canon merged --dry-run`: the merge raises no contract notice. No test was run, since no code changed. Biome's check ignores docs/; the papers are formatted by its `format`.

**What the design is, in short.** An administrator signs first (`askForCompleteCopy`), by a number and a day; the operator then begins with `take --complete`; members choose passphrases; the parts are taken last; `partsMade` settles inside `completeExport`, last of all; the restore is given each page of the parts twice, to check and then to keep. New in slice/export: `sourcesUnready`, `CHOOSING_DAYS_LEAST`, `CHOOSING_DAYS_MOST`, `COPY_LACKS`, `completeCopyAsked`, `askForCompleteCopy`, `withdrawCompleteCopy`, `takeSourcePage`, `lacksOf`, `readSourcePage`, `isSignedFor`. In slice/restore: `checkSourcePage`, `writeSourcePage`, `kept_closed`. In tool/team-copy: `--complete`, `pause`.

**Contract changes with users who must act:** none, being paper. When the code lands: tool/team-copy and slice/restore (`ExportCopy.sourcePage`; restore must refuse complete copies itself until its own unit, or it would take one without its parts), edge/words (14 codes), app/plane (four new fields of `ExportStart`), ui/settings.

**Notices.** Taken: none; the page says which unit closes which. Raised: `nbewfkkmk`, a flaw on intake/source-parts `askForParts`: nothing sets the alarm for parts asked for, or to be made again, so an idle Civicsmith makes them only at the next request. No one calls it on main yet. claude/tc-beneath mends it with `armParts`.

**Technical decisions, the ones most worth a look** (all are on the page):
- The signed text names no export and no fingerprint, so only the team's log ties a signature to a copy. A check of a copy alone says it can't tell whose key signed.
- At most 10 days from signing to the end of the day named, and at least one day left as the copy begins. The figures are mine; the canon gives none.
- A copy's manifest now states what it leaves out by its kind. Item 633 (2) had that follow from the kind.
- The program ends while passphrases are chosen and is run again; it pauses only while parts are made.
- `writeSourcePage` works while rows are written, since the table of kept parts never travels. Under option 2 of `qs50tj6m6` that must move after the store closes; the page says so.

**For the canon:** `2qtvrv`, `cvdzrd` and `pg8wrt`, with words, on the page.

**One possible question for Bob,** on `cvdzrd`; no open question stands on it. Decided by recommendation. Text to raise:

> When an administrator has signed for a complete copy of the team's record, what can still stop it?
>
> **Context.** You settled that one administrator's signature is enough for a complete copy, and that the others are told. Taking one goes on for up to two weeks, since members first choose passphrases. In that time the administrator may step down, their key may be revoked because it was lost or stolen, or another administrator may object.
>
> **Options.**
> 1. The copy can't be finished once the signer no longer administers or their key is revoked, and any administrator can withdraw it, with a reason that stands in the log. Cost: if a signer steps down for ordinary reasons, another must sign and members choose passphrases again; and one administrator can block what another allowed.
> 2. The signature counts for good once the copy has begun. Cost: a copy signed for with a stolen key goes on to the end, and the others can only watch.
> 3. As option 1, but only the signer can withdraw it. Cost: the others must first remove the signer, or have the key revoked, to stop it.
>
> **What I decided, while you are away (item 494).** Option 1, on paper; no code does it yet. The sources stay locked in any case, but a copy that has left can't be called back, so stopping should be easier than going on.
>
> **How to undo it.** Each part is one check in one package, and is cheapest to change before the code is written.
>
> Do you agree, Bob?
