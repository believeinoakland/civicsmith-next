`ui/action`: the eight screens by which members act on what their work has shown, over `slice/action`, `action-dates`, `action-keeping`, `filings`, `plans`, `plan-replies`, `litigation-holds` and `counsel-packets`.

## What is on each screen, and what it still lacks

- **The Action dashboard**: what can't wait, the numbers at a glance, every action with whose move it is and its next date. Lacks: eight weeks of work beside the numbers (no op gives them).
- **Start an action**: project, kind, whom it goes to, what it asks and rests on, each with what it is worth; what starting it would be refused for, with the ways on; its dates and what is open with the same office; then how careful to be, its laws and its dates. Lacks: starting one for a step of a question's work (`forStep`), copying other offices as it is started (Action does it after).
- **Action**: what it says and rests on, its risk, laws, claim, letters, replies, silences, promises, pressure, dates and reminders, proposals (taken as they stand, with changes, or in the member's own words), history. Lacks: a form for what a records request seeks, linking a project or question that stands already (`linkArisen`), asking the profile's status of a reply (no op lists them).
- **Start and send**: a letter from a template, the record or the member's own words; its blanks, sentences, exhibits, advice, approval, stamp and file; that it was sent, and comparing a copy; templates. Lacks: `expungeFromFilings`, `checkOwnWords`, `proposeForFilings`; citing a finding that no determination under the action rests on (no op lists them).
- **Request records**: the office, what is wanted, what the rules there say, the request, its letter and how the office takes it. Lacks: the profile's help for records requests (portal, faster request; no op gives it).
- **Litigation hold**: the holds that can be seen, placing and releasing one, legal threats that wait, pressure recorded outside any action. Lacks: `expungeFromHolds`; the title of a case still being prepared.
- **Hold notice**: its words from the record, the stamped file, and that it was sent.
- **Brief counsel**: the packets, each version whole under its marks, its file, a next version, theories proposed and asking for some. Lacks: `expungeFromPackets`, `proposeTheory`.
- On every screen: "Help me write this" waits for `ui/ai`; "Show me how" for `ui/wizards`.

Beside it: `ui/home` leads to these screens from the queue and from Action's name. `ui/projects` has a project's actions and records requests, says what went from a theme with a passage removed from a letter (notice `npxm65b0r`), and lets an owner beside others ask to stop being one and stay (`ngfq61qks`). `ui/find` still has the first to do.

## How it was checked

A blind check against the contracts, whose findings are mended; the screens were drawn in the browser at desktop and phone width against the design. Differences stand in `docs/engineering/slices/port/ui-drawings.md`. What `c415b81c4` changed after that check was tested and mostly run in the browser, and not checked blind again.

## Contract changes, and who must act

None. `ui/action` is new; `ui/projects` and `ui/home` keep their contracts.

## Technical decisions (as a §6 item)

Decided by the unit; readings are marked. (1) A part of an action that somebody else changed is begun again whole, on what now stands; against: what the member typed in it is done again. (2) An action's laws are changed by two lists, to take off and to add, so that a colleague's law stays; against: two lists for one. (3) The member says whether changed words are the proposal edited or their own; against: one more tick. (4) Tier, laws and dates are stated after an action is started, each by its own act, and so is the date of the next stage after a sending; against: more presses. (5) A letter's changes are kept by one act as one version; against: what was said of a sentence is lost if the member leaves first, which is marked. (6) Letters, notices and packets leave as plain text with the stamped text at the foot; against: no layout. (7) A packet's file names the documents that hold a rule and never carries their words, since a text may be one kept inside the team; against: counsel looks them up. (8) Reading: a lawyer has to be named at the third tier alone (`g65vv8`). (9) Reading: placing and releasing a hold are drawn for whoever takes no part in it, with that said, since no answer tells whether a reader sees it through a published case alone; against: such a reader is refused at the press. (10) At most 200 of each thing are read to choose from, and more is said to be missing. (11) `due.ts` and `naming.ts` are copies, since no screen package imports another; against: a change is made twice.

## Left open

`docs/engineering/slices/port/owed/ui-action.md`. No question for Bob.

## Known faults

- FAULT, unless `nmhcyeg4s` is met before this lands: a theory that the assistant proposed loses that label from a packet's next version on (`0xnnfv`), because `PacketShown` gives no proposal.
- FAULT of `slice/action-keeping` (`n30sb1md6`): a kind that a profile gives is shown by its key, since `KindShown` has no name.

## Notices it lands past (item 533)

(ask again at landing; read on 27 December at main's 995)
- `n4fh9ga3g`, `nbc3z53wx`, `n8rz1eg7e`, `n24anftec`, `na68fatab`, `n0ts8gnyx`: the slices don't yet hand on that something read from a letter was removed; none shows before `app/plane` calls `registerSentLetters`.
- `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h` (`slice/filings`) and `nemag8xpe`, `n4tscx3jk`, `np8r8egk5`, `nxm14zc0f`, `n2t9pdhcp`, `ntyfccyqs`, `n81m164bb` (`slice/plans`): flaws of their contracts, mended there before or with their code. See which are closed.
- `nb711pwe9`: a law's basis isn't given by `slice/action-keeping`.
- `nec51mt2e`: who has voted isn't given by `ui/feed`.
- The rest are of packages further below, on items this unit doesn't use.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
