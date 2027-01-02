Mends two flaws found on `main`, `naaxp5a7b` and `na311530b` (`substrate/calendar`), and makes one way for every dimension to follow an expunging. The branch was made from `claude/sm-22-f` (873), which is in it whole.

## What it does

- **`substrate/calendar`, a basis withheld.** A flow's definition whose basis cites a document or a norm that the call may not see is answered with `{ withheld: true }`, the member's statement gone too. The flow and its stages stay known to the team. The Timeline says so in words (`ui/subjects`, one new word in `edge/words`).
- **`substrate/calendar`, nothing kept of an expunged document.** A recurrence observed in it goes whole. A stage it excuses stays excused, by the document's id alone. Each version of a definition based on it stands with its basis withheld. What was raised as overdue by a day that it alone gave is answered no more, and the day goes from the row, with the day it was found where the other could be counted back from that.
- **`kernel/passages`.** `whenExpunged` makes the consumer by which a package removes what it read out of an expunged document, and `declareExpungedTables` its two tables. `despiteHold` reads the feed of what went on under a hold.
- **`substrate/time`** uses these in place of its own code. It also takes what rested on a dated fact that a purge took first. Its contract is unchanged.
- Mended on the way: `overdueRaised` refused a position resting on a document since gone that was all that attested the event, though its contract says such a position reads on.

## How it was checked

- `pnpm check` of `kernel/passages`, `substrate/calendar` and `substrate/time` passed. New cases show the basis withheld, an expunging in calendar and in time (also where a purge comes while the removal waits), a day that tells of no other's, the feed of what went on under a hold, and a stage whose norm the call may not see. Six users of the contracts were type-checked: `ui/subjects`, `edge/words`, `substrate/money-sums`, `slice/watches`, `slice/aspirations`, `app/plane`.
- A blind check of the first two commits gave seven findings. Six were mended in 875d653f4, one of them (V1) only as far as "What is left open" says, and one was rejected. That commit was not checked blind again; the session that lands this read its code through and found nothing.
- No case of its own: what tells rows raised before today's form which documents they rest on (`src/untold.ts`). No installed team has such rows.
- `main` was merged in without conflict. It changed none of these packages, so nothing was run again; the tests of `edge/words`, `ui/subjects` and `app/plane` run first in `ci`.

## Contract changes

Must act: none, for each. `canon merged --dry-run`: no contract notice.

- `substrate/calendar`, changed: `DefinitionBasis` (a further form; `ui/subjects`, which alone shows a basis, is in step here). Changed in their comments: `declareProgression`, `readProgression`, `progressionOf`, `startCalendar`, `StageUndetermined`. New: `CalendarUnderHoldPosition`, `CalendarExpungedDespiteHold`, `calendarExpungedUnderHold`.
- `kernel/passages`, all new: `ExpungedTables`, `declareExpungedTables`, `ExpungedDocument`, `OnceExpunged`, `whenExpunged`, `DespiteHold`, `despiteHold`.

## Technical decisions, as the text of a harvest map §6 item

**A flow's basis follows the sight of what it cites, and every dimension follows an expunging one way** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). It mends the flaws `naaxp5a7b` and `na311530b` (items 531 and 533). (1) *Reading* of `p80hn5` and `8vc2p7`: a basis that cites what the call may not see is withheld with its statement, and a stage whose norm the call may not see reads as with no norm named. *Tradeoff:* a norm that never was, or that can't be asked about, reads as withheld too, and two members may read one stage otherwise. (2) `whenExpunged` of `kernel/passages` removes in the package's own transaction, on the document's ground and by its member; what goes by another hold is asked of that one apart, and one stopped keeps the mark and not the rest. (3) *Reading* of `2fvj3r`: the member's statement goes with the passage, since it says what the document says; the version, its author and its date stay. (4) A definition belongs to no document. *Tradeoff:* any hold in the team keeps its basis from a removal as confidential. (5) A day that another source gives too stays, resting on that one. (6) A scan adds a row for each event that comes due, so no other event's day goes. *Tradeoff:* more rows, and their order still bounds the day that went between its neighbors'. (7) The consumers run at phase 35 in time and 30 in calendar.

Decided too, and not raised for Bob: a flow whose basis rests on a document that is gone stays out of every search, though it opens by its key. The contract already says that a record is answered only where the call may see the document it rests on, and it was so before.

## What is left open

- **A fault of `kernel/record`, `ng4zddcz1`, which this branch lands past.** A document purged between its expunging and the first firing after it leaves the ground and the member told by nobody (`bundleHistory`). What calendar and time read out of it is then marked, shown to nobody and tried again each day, but its content stays until the record tells them; `whenExpunged` says so in its contract. No package calls the purge of one document today. It is mended in `kernel/record`, which this branch doesn't change, and nothing here changes then.
- `app/plane` owes `calendarExpungedUnderHold` to `registerRemovedUnderHold`, once `slice/litigation-holds` has its code on `main`.

No known fault stands in what this branch changes but the notice `n3nxbtj6b`, below, which was there before.

## Notices

Closes `naaxp5a7b` and `na311530b`, and no other. It lands past these, by item 533:

- `n3nxbtj6b` (`substrate/calendar`, `instancesFor`): asks for a new feed of what is placed in stages, which nothing here touches; a piece of work of its own.
- `ng4zddcz1` (`kernel/record`): above.
- What the other dimensions keep of an expunged document, each mended in its own package with `whenExpunged`: `nnkv475yw`, `nh6ngtmtb`, `nr991nqsq`, `nyf25jxyw`, `nm0cjpkhb`, `nbpt7z43f`, `n8zddmx2v`, `npgyc4c6c`, `n3j4w5ps3`, `n0yvv2abf`, `nk29qkpb8`, `n6x6sw42v`, `nmk948zbq`.
- On packages that this branch doesn't change, each with its own job: `n04wdshqh`, `n0cd7hk4d`, `n0eydwcsg`, `n1psj4xka`, `n21zcw8gs`, `n3bnaecag`, `n41ymbjzx`, `n4n4mt5xs`, `n5fpf425m`, `n6h98r47s`, `n7frxafb7`, `n8k331wqm`, `nb42zqkk4`, `nd769mwqm`, `nehfdky7q`, `nhekq2s1j`, `nhhkz177h`, `nmv8bna9w`, `nn26qb5gn`, `nrbh5qnw7`, `nscep1k0p`, `nt6ptzn01`, `ntgfk1rjj`, `nycr84pmv`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
