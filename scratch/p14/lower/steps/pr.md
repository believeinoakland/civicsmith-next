What the designs of `slice/action` (C3, C4, C11) and `slice/projects` (C7) ask of `slice/steps` before either is written.

## What it does

- **`productWithdrawn`, new:** the package whose act tied a product to a step takes that tie back, as where a reply was recorded by mistake. The product stays tied while another act counts for it. A tie a member made by hand, before the act or after, then stands by itself. Otherwise the tie ends, and the history says so. Repeated, it changes nothing.
- **`recordProduct`** is told which act brought the product (`BroughtBy`: a run, or an entry of an action's correspondence).
- **A member's own tie is kept beside an act's.** Before, a member who tied by hand what an act had tied left no trace, and a hand tie that an act came to count for was forgotten. It rests on the document all along, so the document can't be limited meanwhile to projects that leave the step's viewers out (`72kdx3`).
- **`StepListed.ended`,** and so `StepShown` and `stepOf`: when the step ended or was set aside; `null` for one planned, under way or started again.
- **`stepsExpungedUnderHold` gives `over`:** the project the hold was asked of, or `null` for the whole store.
- **Both feeds say that `next` is the position given where nothing followed.** Their code did so already.

The table `product` has a second migration step, with two columns. A tie an act made earlier stays tied and reads as it did; no package ever called `recordProduct`, so no copy should hold one.

## How it was checked

- A blind check found two faults, both mended: `restingReader` passed over a hand tie while an act counted for it, and a hand tie made after an act's was lost.
- `pnpm check packages/slice/steps` passed on d3648e4f. `edge/words` and `app/plane`, the users with code, type-checked on 52ec6da6; only contract comments changed for them since.
- New tests: withdrawal with two entries and a run, on an ended step, and repeated; a hand tie standing again, in either order; the migration from the previous shape.
- `main` was merged in at be67b174 with no conflict and no file changed on both sides, so no check was run again; `ci` runs the rest.

## Contract changes, and who must act

Nobody: `canon merged --dry-run` says the merge raises no contract notice. Stated in `docs/engineering/slices/port/owed/steps.md`.

- `recordProduct` takes a fifth argument, and `productWithdrawn` is new: only `slice/action` and `slice/assistant` are to call them, and neither has code.
- `StepListed`, `stepsExpungedUnderHold`: a field more each, which no package reads yet.
- The comment alone: `StepShown`, `TieRecorded`, `tieProduct`, `stepsChangedAfter`, `restingReader`. `app/plane` uses the last two, and has nothing to do.

## Decisions, as the text of a harvest map §6 item

**The act that tied a product to a step takes it back, and a member's own tie outlasts it** (24 December 2026, decided by the session under Bob's delegation, items 208 and 243; this pull request). (a) *`productWithdrawn` applies no sight and never refuses:* a reply recorded by mistake must go even if whoever takes it back no longer sees the step. *Tradeoff:* a caller that gives a wrong id isn't told. (b) *An act is kept as a digest of its id with the tie's,* since the table is exported and a run's id could tell of a hidden project (`5cnh6y`). *Tradeoff:* the rows don't say which act tied a thing. (c) *While a tie remains, the history says nothing of a withdrawal. Tradeoff:* it is read from the act's own package. (d) *A thing that several acts brought shows who tied it first,* even once that act is withdrawn. *Tradeoff:* the later act's member isn't shown. (e) *A hand tie rests on the document while an act counts for the thing too, and can't be untied until the act is withdrawn. Tradeoff:* until then the document can't be limited to projects that leave the step's viewers out. (f) *One hand tie is kept for each thing on a step, the first. Tradeoff:* a second member's isn't recorded.

## Left open

- `ended` on `WaitShown`, the other half of C7, is `slice/inquiry`'s, and is for the job that writes that package.
- `slice/action` must not repeat `recordProduct` for an entry already taken back: that ties the product anew, as the contract says.
- No question was raised for Bob.

## Known faults

None known in what this changes.

## Notices

None is open on `slice/steps`. Seven stand on items it uses. Each was read; nothing here touches them, and each is mended by the job that writes or moves its package (items 531 to 533):

- `nee07ts06` (`intake/capture` `NotCaptured`): wave 4.
- `njkw330j4` (`slice/looks` `SubjectSeen`): wave 4, with pull request 403.
- `nwn652cc4` (`makeTeamQuestion`), `nsebscrpg` (`QuestionOrigin`), `nh6bnf90p` (`LegUncitable`), `nc31fb0qs` (`RequirementHeld`) and `n67v3w6ae` (`BasisShown`, raised since the unit began), all of `slice/inquiry`: wave 8.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhceeaP173JYcjbhbhiCz
