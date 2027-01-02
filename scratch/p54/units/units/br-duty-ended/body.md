A duty that ended with its law is no longer said to have fallen due.

Where the law or order that a duty rests on ended before the day the duty was due, nothing is owed any more (`xpbt1b`, built in 1152). Three places didn't know it yet.

**What changes**

- **A case** (`slice/case-checks`) gives no due day for such a duty. Until now its published page could say "Fell due" of it. An occurrence whose event was canceled already had none. One that a member matched to an exception keeps the day it was due.
- **A duty's page, its list of days, and a proceeding's page** (`ui/subjects`) say beside "Nothing is owed any more": "What it rests on has ended. Its last day in force:" and the day, or "Its last day in force, at the latest:" where the exact day isn't known.
- **The published page, and a case brought in from another team,** say "Due" and not "Fell due". A case may rest on a duty whose day is still to come, and "Fell due" was untrue of that too. "Due" is true before and after the day.
- A comment in `ui/home` names the one exception to "nothing about a capture still held is ever notified" (`1zj258`).

**Decisions, for whoever records them**

1. An excused duty keeps its due day in a case. The canon takes the day away where the law ended (`xpbt1b`) or the event was canceled (`0sqc31`), and nowhere where an exception holds (`qv9g37`); `slice/filings` does the same.
2. A case doesn't say that the law ended, nor when. What says so may be a document that the case doesn't carry, and a case states nothing it can't show. The day is only left out.

**Texts for the canon:** none is needed; `xpbt1b`, `tkkqcg` and `0sqc31` stand as they are.

**Looked for in its like:** `slice/filings` already leaves the day out; `slice/action-dates` and `slice/action` are mended on claude/br-law-ended; `ui/home` and `ui/matter` show no duty's day.

**Flaws found in other packages, each with its notice; they stood before this change, but for one half of the first:**

- `nymfre95t` (`CitedOccurrence`): the case's own document still prints "Fell due:", which was untrue of a duty whose law ended and of one still to come. For the first it now reads "Fell due: undetermined", as it did for a canceled event: still not right.
- `npbea1tyq` (`substrate/obligations`): a duty that was excused and whose law ended as well isn't said to have ended, so a case still gives its day.
- `njgrz556e` (`slice/case-evidence`): where only a document out of the preparing owner's sight says that the law ended, nothing is wanted and the case gives the day.
- `nqm1bkcbw` (`ui/question`): the list of a duty's times, as one is cited, doesn't say that the law ended.

Closes `n8wbt9j8w`, `ntj4dsh6h`, `n44m28yhw` and `n2b2a4k3e`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
