# The small units (C): 26 notices in five units, in the order recommended

Read in the code of main at ad6af93b4; nothing was run. Sizes are guesses of lines changed.

## 1. `link-told`: whoever agrees to a new administrator is told of an administrator's link used on that account

**First: Bob's own answer (item 1159), and it waits for nothing.** The page is `docs/engineering/slices/port/owed/link-told.md` on main since 1188.
Packages: `kernel/credentials` (contract 77,808 bytes), `ui/settings`, `edge/words`, **and `ui/home`, which the page misses**; one comment in `intake/review`. Some 200 lines with tests.

- `kernel/credentials`: the look `administratorLinksUsed({ member })`, over `RESET_LINKS` (`src/tables.ts:92`; a link is marked used at `src/passwords.ts:473`). The hosting account's links have `issued_by` = `OPERATOR` and are left out.
- `ui/settings` `src/one-member.ts:285` `administering`: shown above "Endorse an administrator".
- **`ui/home`:** the page's last paragraph says that the feed's item "leads to the member's page". It doesn't. For somebody who is a member already, the queue draws the act itself (`src/acts.ts:131-143`; `ui/feed` `src/items.ts:370-371`; `home.test.ts:251` holds it so). An administrator so agrees in the queue without being told, against `xr00fe` ("whoever is asked to agree is told so before they do"). Smallest mend: the item leads to the member's page for a member too, as it does to Members for an invitee (`ELSEWHERE`, `acts.ts:346`; `onMember` is there, `acts.ts:289`). Three lines and the test. Tell Arch, so that the page is put right.
- `intake/review` `contract.ts:720`: a comment for `1zj258`'s one exception. It belongs to Port #31's notices unit 16, whose branch claude/br-duty-ended leaves this package out: look at its last head first. Taken along here because `kernel/credentials` reruns the suites above it anyway.

Closes 10: `n02x7ebjy` `nb0r453a4` `nqgbg0hh8` (kernel/credentials), `ndw3cx1rd` (kernel/members, no code), `n8yn0fj39` `ne0r0k0g8` `nh9gevx2k` `nzewqnnpy` (ui/settings), `nxpq41dna` (ui/home), `nacewqp5b` (intake/review).

## 2. What two pages tell of days: `ui/ai`, `ui/question`

Some 60 lines with tests.
- `ui/ai` `src/stated.ts:149-155`, `nrz7egzvx`: beside the act stand the days of `dated` (`{ zone, days }`) where a rule of the determination tells them, in place of an instant held in UTC; the event's own `when` where none does. `dated` is in what the page reads already, so no new link in package.json. Two rules of one determination may have lists of two places, so two zones: say what is shown then. Can begin now.
- `ui/question` `src/citing.ts:375-378` `ofDuty`, `nqm1bkcbw`: beside "Nothing is owed any more", that the source ended, and the day. **The words come with Port #31's claude/br-duty-ended** (`screen.subject.source-ended`, `-latest`); begin this half once that is on main, and add no words of its own.

Closes 2.

## 3. Joined to workers who have those packages now

- `npbea1tyq`, `substrate/obligations`, **to the worker of `nfzahd6gp`**: `endBy` (`src/occurrences.ts:731-732`) answers `null` for `discharged`, which an exception gives as well. Tell the two apart there, and see that `src/transitions.ts` (228-262) records no second change. Some 15 lines and a case. Mind: claude/sm-b8-plans changes `rests.ts` and `transitions.ts`; and Port #31's notices unit 16 lists `nfzahd6gp` as its point 3: tell it that Port B has it.
- `n3xe3fecd`, `slice/run-kinds` `src/kinds.ts:26`: one old title of `n6hchy`. With whatever opens that package next (slice/plan-replies, or the worker of `n9z1467dw`).

Closes 2.

## 4. `substrate/analysis`: its key list and three old titles

No behavior changes. `canon package-keys packages/substrate/analysis` (the one list out of date), and the titles: `72kdx3` at 13 sites (`contract.ts:1623`, `src/resting.ts:152`, `:160`, ten in `test/workers/resting.cases.ts`), `v9cwcd` at 2 (`contract.ts:1103`, `test/workers/for-case.cases.ts:76`), `vf1wqe` at 1 (`src/state.ts:243`). The contract stands at 96,630 bytes, and grows by a few. 17 lines. It reruns the suites above the package, so put it into one pull request with unit 1 or 3.

Closes 9: `n0apj0qgc` `n7krmdwzn` `ncce4ec5w` `nmb7a949r` `nqkqq3xc4` `nvgkjbga2` `nfyncne22` `n9nckd97v` `nw0yv6579`.

## 5. `Unbound` out of `substrate/norms`

Read by nobody, and its comment is against `jkdhqp`. Out: the type and `KindRegistration.unbound` (`contract.ts:196-216`), that part of `kindHeld` (`contract.ts:1755-1757`, `src/beside.ts:71-73`), `unbound` in `src/start.ts` of `substrate/law`, `judgments`, `policies` and `standards`, `Norms.Unbound` in `edge/words` `src/words/codes/substrate-norms.ts:17`; there the word `benchmark` goes only if no other code needs it, and `undetermined` stays. Then 41 lines in 28 files name it in all, most in the worlds of tests; two of those are Port #31's (`slice/review-copies`, `slice/case-drafts`, `test/workers/world.ts`): the smallest change that lets them compile. It frees some 600 bytes of a contract at 99,993.

Some 70 lines, simple, but it reruns nearly every suite and meets the worlds that others have open. **Last,** or left for held-to unit 8, which opens the same packages.

Closes 3: `ng8s4vdq1` `nsapf3b8r` (substrate/norms), `n6esmxzas` (substrate/policies).

# Wholly in our packages, but counted by Port #31 as its own: to be settled between the two

- `n7bb45kqx`, its notices unit 18: the assistant may ask for a due date and whether it is reached (`substrate/calendar`, `app/plane`). Some 100 lines. Arch is to be asked first whether one tool more touches the tests of AI models.
- `nbxh6a7e9`, the same unit: the act that asks for the assistant's work in analysis (`substrate/analysis-proposals`, `app/plane`, some 120 lines); its buttons are `ui/subjects`', Port #31's.
- `nw7g5vgd9`, its unit 6: an AI account's matters in the queue (`slice/ai-use`, `edge/words`, `app/plane`); designed; some 200,000 tokens; after 9b-3, which has `app/plane` open.
- `n271fb665`, `nsexf7gv1`: two lines in two test worlds, in its claude/br-law-ended.
