# `slice/case-signing`: report on the contract

22 December 2026, branch `claude/contract-case-signing`. Mode: contract only; no implementation, nothing bound.

**Done.** The package did not exist. It is scaffolded as the merged ones are (package file, project files, `CLAUDE.md` with its keys generated, root reference, lockfile). `contract.ts` declares: what an owner is told before signing (`whatToSign`); the act (`signCase`), now or at a set time; moving and canceling a time; who signed what (`signings`); asking an owner to sign; judging what of a project's thinking would tell of a source; two slots; two kinds of item; two consumers. The notes are `case-signing.md`.

**The brief.** Its steps 3 and 4 (implement, port tests) don't apply in this mode. The package's `CLAUDE.md` and `contract.ts`, which it says to read first, did not exist. "It is pure" isn't so. The canon has its entry (`6b2qe8`), so none was made. Nothing was folded or raised.

**Tests.** None kept, dropped, added or run. `test/contract-types.ts` holds what the types must refuse, and that what is signed is what `slice/publication` takes; the type-check runs it. For the build, from the old tests' names (`ratification`, `publish-schedule`):
- carry over: a signature over other bytes, by an unregistered or a revoked key, or by a member who is no owner; a bearer token refused before anything is read; a retry answered as it stands, another signature refused; a commit refused or thrown half way leaves nothing; a case another project's; a set time never taken early, taken late, checked when taken, not taken twice by two alarms; stopped once, never tried again; a photo's mark withdrawn after signing; a consumer that throws after the commit;
- change: two ceremonies, now one; a hold compared with the one at signing, now any that stands; a read that fails stops at once, now tried again for a day; a doubled hour taken as the first, now refused;
- drop: the group's approvals, bulk release and retirement, the catalogue's own checks, re-fetching parts at signing, refusal numbers and sentences, signing for another's session to deliver;
- new: the same signed request arriving after a cancel; a stop between each two steps, the commit and what follows it above all; a withdrawal that arrives between the last file and the commit; a password wrong, and paused; a signer removed, or no owner any more, while the case waits; a preparation made again while it waits; every read and item searched for a held reference, a signature not public, and a failed check told to a member who is no owner; a second edition that withholds another source; a finding's parent published before, during and after.

**Checked.** `turbo run typecheck` on the package passes and `biome check` is clean on its folder. Every cited title was written from the canon by script; two entries are provisional there (`vkf4bz`, `50fjkk`).

**Contract changes elsewhere.** None made. Asked for in `case-signing.md`:

| Package | Item | Users to tell |
|---|---|---|
| `slice/publication` | `SignedAct.signedAt`, `PublishedEdition.signedAt`, `signing_misdated` | `slice/public-read`, which shows it, and here |
| `kernel/credentials` | the last sentence of `AwayCredentials` and `awayCredentials` | the keeper of standing questions, here |
| `slice/projects` | `thinkingOf`, `OpenedReader` | `slice/case-preparation`, here |
| `slice/inquiry` | a read of what a question was divided from | here |
| `slice/looks` | the authority `ratification` | none fills it |

**Notices.** The package has none open, so none was taken.

**Decisions.** Points 11 to 25 and structure 1 to 9 of `case-signing.md`, each with its tradeoff. Those that most deserve a second look: a hold at the set time stops it for good (12); files carried only at that time (14); the widest opening stands (19); each thing of a project's thinking judged by an owner (20); the time of signing by its day (23).

**Questions.** For Bob: none. To tell him in a line: publishing at a set time is in the contract, though his item 82 put its building after the beta; when its code goes in stays his. Technical: T1 to T6, each recommendation followed meanwhile.

**Not read.** The old code, and the old tests but by name; of `ratification`'s requirements the first half. `BELOW.md`, `SUMMARY.md` and the integration files by search for this package. Harvest map items 82, 309, 310, 316, 320, 344, 351, 357, 358, 360 and 363 to 367 in whole or large part, the rest of 309 to 362 by title. The contracts it rests on: `slice/case-preparation` and `slice/publication` whole or nearly so; `projects`, `docket`, `network`, `case-drafts`, `inquiry`, `case-document` and the kernel's by the items used here. The coding and test standards by title.

**For the blind check, where a fault is likeliest:** `lastLook` and the commit in one turn while `showStake` can fail; what `signings` and the items tell a joined member of why a case stopped; a judgment made against one prepared case and used for another; and a `SigningRef` used twice at once.

**Decisions, as text for a harvest map §6 item.**

> **The contract of signing a case** (22 December 2026, decided by the session under Bob's delegation, items 208 and 243; `../engineering/slices/contracts/case-signing.md`, points 11 to 25, which holds every other point with its tradeoff). (a) *The owner who prepared a case signs it, in their own session* (`ebenw9`, `syxd9g`). *Tradeoff:* nobody delivers another's signature. (b) *A litigation hold that stands at a set time stops the publishing for good, and none can be set while one stands* (`rab5ae`, `rtryvj`). *Tradeoff:* one more signing, against a case that comes out the day a hold ends. (c) *A case's files are carried only at its set time, so a large one appears some minutes late.* *Tradeoff:* a story may run first, against a canceled case's evidence left where it can't be removed. (d) *What can't be read is tried for 24 hours; what changed stops it at once.* *Tradeoff:* it may come out hours late. (e) *The widest opening of a project's thinking any edition chose stands* (`hcfewr`). *Tradeoff:* it can't be closed again. (f) *An owner judges each thing of that thinking against the sources a case withholds; what nobody judged stays back* (`98qhc1`). *Tradeoff:* a long reading. (g) *The time of signing is public by its day where the hour would tell of an unnamed source* (`tk2hrm`). *Tradeoff:* less exact for the reader. (h) *A member who has joined may ask the owners to sign a draft* (`cg6zej`). *Tradeoff:* one more item for owners.
