## Unit L: what binds a body, a check's parameter and an obligation keep nothing of a document that was expunged

**What it does.** `substrate/norm-binding`, `substrate/money-sums` and `substrate/obligations` each follow an expunging by `whenExpunged` of `kernel/passages` (`src/expunged.ts`, phases 31, 31 and 29) and take out what they had read in the document.
- *norm-binding:* an adoption or an imposition stays under its id without its passage, the day an adoption states and its detail; what cites the document goes from proposals; `bindingsChangedAfter` tells each that stood once, as `withdrawn`.
- *money-sums:* a check's or a detector's parameter loses its value with its passage, and says `sourceGone` only to who could see the document. The check is undetermined (`no_threshold_stated`), and the detectors run again.
- *obligations:* one adopted from the text of a law, a policy or a standard, or from a contract's clause, stays as the member adopted it (Bob on `qk8kzhwp1` and `qf6yh0hh1`, canon `te0cnm`), with its matches and recorded changes, seen by who saw it before; of its passages there, only where they stood goes. Any other that cites the document, by a passage or its matter, keeps who did what, when, and the member's reason; it is answered to nobody from the document's deletion, and whoever rested on it is told once. Recorded changes with a day read there go whole, and each pass of `obligation-transitions` tells of any other obligation that is answered no more.

**How it was checked.** `pnpm check` of money-sums and obligations passed on d3182297e, and of norm-binding before it, unchanged since. A blind check found nine flaws: six were mended, one is unit M's (the call in `app/plane`), and two were rejected, one on item 311 and one since unit J's feed meets it (by reading, not by trial). It raised two doubts, both met. What was mended after it (d3182297e) was read again in the source before the merge. **The change after Bob's answer (the last two commits, in obligations alone) has had no blind check**: the whole repository type-checks with it and `pnpm check` of obligations passed; one case shows both duties staying. After merging `origin/main` (to 898) and `claude/six-success-records` (whose slot main's `slice/case-checks` asks for): the whole repository type-checks, and `pnpm check` of `slice/determinations`, `app/plane` and `edge/words`, which both sides changed, passed (188 tasks, 0 failed).
Without a test: that detectors run anew; `TriggerItem.documents`; that declaring, revising, proposing and taking up ask again as they write; and that a table's money fact is told of at the next pass (tested with a matter instead).

**Contract changes, with who must act** (whole in `docs/engineering/slices/port/owed/fl22-l.md`):
- `substrate/norm-binding` `bindingsFollowExpunged` (new) -> `app/plane`: call it at startup, after `startNormBinding`. **In unit M.**
- `substrate/money-sums` `AmountCheck`, `contractChecks`, `flowChecks` (`shareSourceGone`) -> `ui/subjects`: say that the share's source is no longer held and that it may be stated again.
- `substrate/obligations` `TriggerItem`, `TriggerSource`, `registerTriggerSource` (`documents`, optional) -> `slice/action`: name what an item's day or label was read from.
- `CheckParameter.value` may be `null`, with `{ sourceGone: true }` in `cites` -> none: no package reads it.
- `BindingChanged`, `ObligationChanged`: told in more cases -> none.
- `ObligationVersion`: a passage in the text it was adopted from, held no more, names its document whole -> none.
- `BindingsUnderHold`, `MoneySumsUnderHold`, `ObligationsUnderHold` and their readers (new) -> none yet: they wait for `slice/litigation-holds`.
`canon merged --dry-run` raises three notices of these: on `app/plane`, `ui/subjects` and `slice/action`.

**Decisions, as the text of a harvest map §6 item.**

> **What binds a body, a check's parameter and an obligation keep nothing of an expunged document** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). (1) An adoption or imposition that cites the document stays under its id without what was read there, and its feed tells it as withdrawn. *Tradeoff:* a reader can't tell an expunging from a withdrawal. (2) *Reading* of `g5cxf1`: a threshold read in the document goes with its passage, and no earlier statement comes back. *Tradeoff:* a member states it again before the check answers; the document's id and the projects it was limited to stay in the row, told to nobody. (3) An obligation adopted from a norm's text or a contract's clause stays (Bob, `te0cnm`). *Readings:* its passages there lose their place and keep the document's id; the same holds of the text of another norm the obligation names, as the law that states its due date; the proposer's reason, and a proposal nobody took up, go. *Tradeoff:* a revision has to cite a text that is held. A money fact read in that text doesn't hide the duty by going with it. (4) An obligation answered no more for another cause is told at the next pass, within an hour. (5) Recorded changes go whole, and are derived anew from what is left. *Tradeoff:* one overdue by another source's day is told as noticed again. (6) Rows of no document go by the whole store's hold. *Tradeoff:* any hold in the team delays a confidential removal of them.

**Notices.** Met whole: `n8zddmx2v` (money-sums) and `npgyc4c6c` (obligations), which of a duty adopted from the document's text now asks only that the places of its passages go. `nm0cjpkhb` (norm-binding) is met only once M calls `bindingsFollowExpunged`.

**Known faults, not to land with.**
- Until `app/plane` calls `bindingsFollowExpunged`, nothing is taken out of norm-binding in the program. M closes this.
- What a detector noticed from money's facts of the document goes only once `moneyMoved` moves for them: unit J (`claude/sm-22-j`) must land with this or before.
- A document purged between its expunging and the consumer's first firing waits on `wholeExpunging` of `kernel/record`: unit K (`ng4zddcz1`).

**Open.** `ui/subjects` still says that nobody has stated the share, where its source is gone: undetermined, and not quite true.
**For Bob:** nothing open; `qk8kzhwp1` and `qf6yh0hh1` are answered and done here.
