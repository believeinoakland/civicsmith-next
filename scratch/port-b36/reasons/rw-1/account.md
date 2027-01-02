rw-1: account. Branch claude/rw-1, worktree /home/user/rw-1, one commit 48bf81a8e on origin/main 8bf24bc37 (holds #769, #770). Not pushed, no pull request.

DONE
- One `memberReason` beside `memberText` in src/shapes.ts of substrate/time, calendar, organisations, people (canon pv4be6): null where blank, too long, or `beginsWithAddress` of kernel/provenance says yes. It reads the reason in: time chooseGoverning, correctParticipant, mergeEvents, splitEvent, withdrawEventRelation, aliasAct; calendar placeInStage, takeOutOfStage, dischargeStage, decideQuestion, withdrawRecurrence; organisations withdrawLine; people withdrawIdentityClaim, withdrawPersonFact. Code `text_malformed`, detail as before (organisations and people name the field, time and calendar give none).
- setAsideTimeProposal, setAsideOrganisationsProposal: such a reason is refused after "not_a_member" and before the proposal is looked for; `null` is taken.
- Two reasons under other names, not in the notices, mended too:
  - calendar declareProgression, the basis's statement. The contract says "the basis's statement is the reason"; the screen sends it as the act's own reason.
  - people claimIdentity, `note`. The screen's label for it is "Why, in your own words".
- SourceLineRow's comment (nd4abbn9w): what system, identifier and key are. No field, code or row changed.
- edge/words: REASON_TEXT_MALFORMED, given to time, calendar, organisations, people; organisations and time taken out of SAME_CONDITION (calendar and people were never in it). Neither claude/fg-money-sums nor claude/cut-obligations is on the remote now, and main has no such pair, so it is ours.
- kernel/provenance in the four package.json, tsconfig.json and the lockfile; in no start. One line in each CLAUDE.md.
- Page: /home/user/rw-1/docs/engineering/slices/port/owed/rw-1.md

LOOKED AT AND LEFT (not a reason, by the task's words)
- time: testimony's basis, a stated place, a vote, a dated fact's method.
- calendar: actOnLocalFact `how` (how the member checked, not why); a dependency's `why` in proposeDeadline (a look, kept nowhere here); names of definitions and stages.
- organisations: recordLine's testimony statement and title, declareTie's note (what the tie is), a proposed person's label.
- people: a claim's memberWord (its basis), a person fact's value, linkSourceToPerson's evidence.

CONTRACT CHANGES AND USERS (`canon merged --dry-run`: "The merge would raise no contract notice")
- time TextMalformed (comment), setAsideTimeProposal (+TextMalformed): ui/find, ui/subjects, calendar (changed here). Must act none.
- organisations TextMalformed (comment), setAsideOrganisationsProposal (+TextMalformed), SourceLineRow (comment): ui/entry, ui/settings, ui/subjects, interest-checks, people (changed here). Must act none.
- calendar declareProgression (+TextMalformed): ui/subjects, substrate/money (its tests). Must act none.
- The two comments of TextMalformed name the definition's basis and the claim's note as reasons, since calendar and people take the type from there.
- Sizes: time 82,434 bytes; organisations 92,683.

NOTICES
- Met: nr029gaa8, nheebkqav, nrc18v947, n05pwe6th, nd4abbn9w.
- Also open on the four: ncev018xk, nzrbapjx5, nps1w313k, nbtmsvdsn (one fold of nj9e72, cited nowhere in these packages, asks nothing of the code). Glanced at; close with `canon notices-done <ids> --by <number>` once there is a pull request.

DECISIONS
- declareProgression refuses an address with text_malformed, and a blank statement stays basis_missing. Tradeoff: one more code on the act, but the member is told the true cause; basis_missing would say that nothing was stated.
- A set-aside reason goes through memberReason, so the package's own limit holds (2,000 UTF-16 units), where the envelope of kernel/work counts 2,000 characters. Tradeoff: a reason near the limit with many characters outside the basic plane (emoji) is refused text_malformed, as in these packages' other acts.

TESTS
- One refused reason in each package, in a standing case: time mergeEvents, calendar declareProgression, organisations withdrawLine, people claimIdentity (the calendar and people ones take the path that nothing else shows). In time and organisations also a proposal set aside, refused with an address, taken with none.
- `pnpm check` of the five packages, once: 163 tasks passed, 0 failed (108 ran). It ran before the CLAUDE.md lines and the page were written; no code changed after. Biome clean. Typechecks of ui/subjects, substrate/money, interest-checks and slice/following pass. ui/find, ui/entry, ui/settings not typechecked apart; `ci` does.
- Key lists agree with the canon (`package-keys --check`).

QUESTIONS FOR BOB: none.

LEFT FOR WHOEVER LANDS: push, pull request, the notices above.
