**Stands on #1108** (`claude/sm-b9-aide`, the assistant) and lands right after it. Until 1108 is on `main`, this page's list of changes shows its files too; this unit's own are in `ui/ai`, `ui/shell`, `ui/interface`, `edge/words` and three documents.

The assistant had no screen. This is its panel, docked beside every other screen, with what it shows when the AI can't go on, and the test of a connection.

## What it does

- **Asking.** A member asks about what they have open: a question, a project, a document, a rule or a duty; else about the team's record. Before anything is sent they see what the work would take, on whose account, who receives it and what it may do, and begin it by a press.
- **While it works** they see each step and how much was looked at, and can stop it.
- **An answer** shows once Civicsmith's check has let it through: each sentence with what it rests on, what was left out and why, what was proposed with the way to where it is held, where it looked, and what it cost by who paid. Nothing is taken up, concluded or sent from the panel.
- **What Civicsmith states** stands under an answer that bears on an act set beside a rule, apart from the assistant's words, and is read anew while it is shown: each rule's outcome in a word or two, and beneath it the whole of Civicsmith's own statement. Where none is stated, or something is withheld, it says so. While a finding under a determination has fallen it reads undetermined, with why, and no statement stands there. The assistant never says whether a rule was followed, and no control lets a member say it.
- **When the AI can't go on** it names the one account that stopped the work, who could change that, and each way on. With a provider down a member can switch at once, or wait first and have it switch by itself.
- **What was said is kept on the member's own device** for 30 days, or until its project next publishes a case (item 996). The team's copy goes only once the device was read back with the answer in it. Nothing is kept on a shared device, and nothing is deleted under a litigation hold.
- **A connection can be tested** harmlessly before it is switched on, and later from the account's row.

## How it was checked

- `pnpm check` of `ui/ai`, `ui/shell`, `ui/interface` and `edge/words` passed.
- The panel was read blind twice, and the mends of the second by another reader; all they found is mended. What was changed after that, to bring it in step with 1108 as it stands, was read by another too: which accounts "Wait first, then switch" lists, and six wordings.
- **The last change was read by nobody but the session that wrote it:** what Civicsmith states now comes whole from `readDetermination`, as 3b-3 (#1104) gives it. All five outcomes, none stated, withheld and a fallen finding are tested, and most were looked at on the bench.
- **The screens were looked at on a bench, not in the running app:** drawn in a browser from made-up readings, in light and dark at 380 pixels. No real AI was asked.

## Contract changes, and who must act

Nobody must act now (`owed/ui-ai-panel.md`, "Must act").

- `ui/ai`: `assistant` is new, and joined to `ui/interface` here; `connectAi`, its comment.
- `ui/shell`: `DeviceKept` and `message` are new; `ScreenDesk` gains `tell`, `isBefore` and `kept`; `Panel` gains `uses`; comments of `each` and `startInterface`.
- **Whoever later draws `expungeFromAssistant`** (no screen has it) must also take the run's answers off the device (`DeviceKept.drop`), since the program can't reach what a device keeps.

## Decisions, as the text of a harvest map §6 item

> **How the assistant's panel shows, keeps and waits** (27 December 2026, technical, decided by the sessions that built it, under Bob's delegation, items 208 and 243; none of it Bob's words).
>
> (1) What the device keeps is the one truth of answers, over all the browser's tabs: an answer is only added or filled in, and the team's copy goes only after it was read back. *Tradeoff:* while a device can't be read, the team's copy stands until its own time. (2) That work gave no answer is said only where its record shows so. *Tradeoff:* of work stopped on another device less is said. (3) Where it can't be told whether an answer waits, the program is asked once for each such piece of work. *Tradeoff:* up to 50 looks when the panel first opens, and up to 20 more for each thing it is opened beside.
>
> (4) By itself, once the member has waited, work moves only to their own account or to one whose owner may pay already, and whose recipient they were told of (`vm0wjs`, `236385`). *Tradeoff:* any other they switch to themselves. (5) The one account that stopped the work is named; one whose owner may not be told is said to be set by its owner; a limit the provider sets itself is nobody's here to change (`avjdqm`, `m8v6tg`). (6) A wait that no account caused, and a search whose words are missing, are said with each reason there may be, since the program doesn't tell which.
>
> (7) What Civicsmith states is asked anew every 45 seconds while it is shown, and never kept with an answer. *Tradeoff:* for each act three looks, and one for each rule, each time. (8) A rule's outcome and the whole statement beneath it are `reads` and `says` of `NormShown`, and the panel words neither why nor what is missing; all outcomes look alike, and undetermined always says why. While the determination itself is undetermined, what the documents show meanwhile isn't said in the panel. *Tradeoff:* the reader finds that on the determination's page alone, once `ui/matter` stands. (9) The first ten acts that the reader may see are shown, and that there are more; nothing tells of hidden ones. (10) An act held as an instant in UTC shows its time and claims no day. *Tradeoff:* a time stands beside some acts.
>
> (11) What the work may do is what its quote names, so nothing is offered that this copy has no tool for. (12) An answer given in the interview is one turn's, and is sent again after work that failed without being shown twice. *Tradeoff:* where another device took it, it may stand twice.

The rest: `packages/ui/ai/CLAUDE.md`, `ui-drawings.md`. This unit raised no question that is open.

## What comes later, and what for

- A way from what is stated to the act's own page: with `ui/matter`.
- The day of an act that is held as an instant: once `NormRead` tells it (`n3e2qxnzh`, which 3b-3 left open).
- Judging a pair or a candidate, and searching the registers: the assistant takes neither yet (1108), so the panel offers neither.
- "Help me write this" beside a field, a sign-in at a source for the assistant, speech, and a wizard's steps in the panel: units of their own (`owed/ui-ai-panel.md`, "Owes").

## Notices

**Closes**, on `ui/ai`: `n5p8nhefa` (`jyarfw`, as folded by `cqezpvp25` too), `ncskeafaj` (`fwe55q`), `nm4b11g1f` (`7h7gk4`). No other is open on a package this unit changes.

**Landed past,** on packages whose items the panel uses and this doesn't change: `nw7g5vgd9` (what waits for an account's owner isn't in the queue), `n3e2qxnzh` (above), `ng9bjrcz0` (a flaw found here, in `actCalled` of `slice/determinations`: the statement calls an act held as an instant in UTC by its day in UTC, which can be the day after the one it was held on; the panel shows the statement as it is given), `nch7epqhw` and `ng2cn4z21` (laying documents before a rule, which the panel doesn't do), `n9xwqhfc7` and `nnqmt961s` (`slice/determinations`: the published form, and a member's reason for an act; the panel only reads), `np3apf9n9` (`placeHold` of `slice/litigation-holds`; the panel only asks which holds there are), and the notices on entries of the canon that `substrate/time`, `substrate/entities`, `kernel/instance` and `slice/litigation-holds` have open, which ask nothing of a screen that only reads from them. Those on the assistant and its packages are 1108's.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
