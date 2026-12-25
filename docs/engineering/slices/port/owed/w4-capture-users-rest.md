# w4-capture-users-rest: case drafts, steps and restore's tests take the handles of capture's pieces, the last of the users

`slice/case-drafts` and `slice/steps`, with their tests' worlds, and the whole world of `slice/restore`. No user starts capture by hand any more, and none calls a piece with another's handle.

## Met

From `w4-capture-contracts.md`, "Owed by others":

- `slice/case-drafts`: takes `withholding` in place of `capturing`.
- `slice/steps`: `capturing` goes, and nothing stands in its place. That page names `reviewing` for `heldAt`, but `heldAt` is an op, called through `kernel/ops`, so nothing would read the handle. The package names `intake/review` in its declaration, and `intake/capture` still, which has the op until its code lands.
- `slice/restore`: its tests take readings and rebuilds from the lists beside the starter, and `reviewing` for `companionOf` and `digestsOf`. `linksOf` is an op.
- `slice/assistant`: its comment on `requestsEnded` names `intake/gathering`.
- `ui/feed`: nothing to do. Its world only starts the family, and gives no item of the three a handle.

From `w4-capture-starts.md`, "Owes": the steps for the last three of the 15. From `w4-capture-users-intake.md` and `w4-capture-users-slices.md`, "Owed by others": the worlds of `slice/case-drafts` and `slice/steps` give every package they start the right handles.

From `w5-users-rest.md`, "Owed by others": the world of `slice/steps` gives the starter of the inbox and sources capture's own handles, and `waitingFiles`, from the family's starter.

## Owes

**What the landing of capture's code changes outside the pieces, `app/plane`, `tools/world` and `tools/world-capture`,** one line for each package. Every other package imports each item from the package whose it is by the papers, and calls it with that one's handle.

- `intake/file-safety`: `keeping: FileKeeping` in its start, for `registerFileUse`, imported from `intake/captured-files`, which `declare.ts` and `startFileSafety`'s refusal then name. Tests: `tools.cases.ts` expects `@civicsmith/intake-capture` as the package that refused it, and `rebuilt.cases.ts` reads the files from capture's table `held_file`.
- `intake/acquisition`, `slice/case-drafts`, `slice/content`, `slice/contradiction`, `slice/docket`, `slice/find`, `slice/following`, `slice/import`, `slice/inquiry`, `slice/operations`, `slice/registers`, `slice/standing`, `slice/steps`: their worlds start `intake/file-safety` by hand, and give it `keeping` from what the starter gives back: one line each.
- `intake/acquisition`: `comparing.cases.ts` finds capture's table of arrivals by its name, `%intake_capture%_arrival`, and two of its columns.
- `slice/contradiction`, `slice/steps`: `intake/capture` goes from the declaration, since the op they call is `intake/review`'s own then.
- `slice/find`: `DocumentFacts` has no `setAside`: `src/reading.ts` takes it from `heldDocuments` of `intake/review`.
- `slice/following`: `capture_stopped` has a case, as `w4-capture-users-watch.md` says it. Its call of `armCapture` after `forgetRequestsUnder` comes with its new code in wave 8.
- `slice/inquiry`: when a leg came to stand so, from `outOfUseSince` of `intake/capture`.
- `slice/operations`: `capture_stopped` has its cases, as `w4-capture-users-watch.md` says them; by `served` it tells that a source went back to an earlier text (row 30 of `faults-now.md`); and `matching.cases.ts` renames capture's table `document` by name.
- `slice/registers`: `giveWayToCopy` may refuse a copy over its kind's limit (`OverLimit`).
- `slice/restore`: `whole.cases.ts` lists by name the packages that rebuild and the tables whose rows differ after a copy is put back: `REBUILDING`, `BEGUN_AGAIN` and `GIVEN_AGAIN` name `intake-capture` and its tables, which part among the five. The world needs nothing. Told to members after a reduced copy: that a note and an account's words are missing.
- `edge/words`: each code and act under the package that now has it; the acts `documentStanding` and `originsDeclared`; `OverLimit`'s codes beside `redactDocument` and `giveWayToCopy`; and the words and wordings of 400 that `w4-capture-users-watch.md` lists.
- `ui/document`: `keeping.ts` and `record.ts` look up a code's words under `@civicsmith/intake-capture`, and must do so under the package that then has the code; it shows `documentStanding` and `originsDeclared`.
- `ui/find`: `find-frontier.ts` (`repair`) and `parts.ts` (a document's state) look up words under `@civicsmith/intake-capture` in the same way; it shows `documentStanding`.
- `slice/assistant`, `slice/case-preparation`, `slice/projects`, `slice/understanding`: they have no code, and their starts give `capturing` alone. The landing breaks none. Whoever writes the code of each takes the handles of what it calls, `withholding` for `documentsGone` in `slice/understanding` and for `registerDocumentForgetter` in `slice/assistant` among them.
- `substrate/analysis`, `substrate/calendar`, `substrate/contracts`, `substrate/entities`, `substrate/judgments`, `substrate/money`, `substrate/norms`, `substrate/obligations`, `substrate/organisations`, `substrate/people`, `substrate/ties`, `substrate/time`, `slice/publication`: the comment on the reader each offers names `registerRestingReader` of `intake/capture`, and most of them `CaptureStart.resting`. Both are `intake/withholding`'s, and the second is there only once the landing has moved `resting`: `WithholdingStart.resting`.

## Must act

- `slice/case-drafts` `CaseDraftsStart`, `startCaseDrafts` -> none: only the composition root and its own tests' world start it, and both are in step.
- `slice/case-drafts` * -> none: the comments name the package that tells of removed documents and limits them now.
- `slice/steps` `StepsStart`, `startSteps` -> none: only the composition root and its own tests' world start it, and both are in step.
- `slice/steps` * -> none: the comments name the package that limits documents now.
- `slice/assistant` `AssistantConsumer` -> none: its comment names the package that has `requestsEnded` now.
