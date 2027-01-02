# Third reading: claude/sm-b28-keepers with claude/sm-b28-figures in it (merge 6d66e64638, no conflict; head 249da9dcf6, pushed)
**SOUND with the three mends below.** Two places of question 3 stand open, told at the end. Nothing of them is raised as a notice.

## 1. The two commits
- **d5d931638b (datasets class-of.ts): sound.** A line that the maker sees always has one way at least, since `lineView` asks the same `knownBy` by the same instant; a testimony gives a way with no document. `lineSeenBy.at` is `null` only of a line that isn't seen.
- **605d26617e (plans): sound against hidden events, but a member could lose a date of their own (weight 3). Mended, 249da9dcf6.** "First stated with that basis" also caught a basis GIVEN again: whoever knew the event only by a later paper, and gave an old date the same basis, was told neither basis nor day of what they had just written; so too a basis changed away and back. Now a basis given to a date that was there keeps the act that gave it (`DateHeld.stated`, in the option's JSON, no migration), and `statedAt` goes by it. Leaving the basis as it was (`null`) carries the old one on, so the fault that the commit mended stays mended.
- **Found beside it, same commit (weight 3):** `basisShown` answered the id as it was written. Of a date written after a joining by who knew the hidden event, whoever sees only the other was given the hidden event's id. It answers by `eventKnownAs` now.
- This replaces the first tradeoff that read-j3.md adds to pr-j3.md: the basis given again IS told.

## 2. A purged paper: yes, it counted for everybody. Mended in time, b3cf71f2d1
- The line: `seenOrGoneOf` (time/src/events.ts) goes by `wholeRestriction`, which is `null` of a purged paper; `idsSeenBy` passed it no limits (`[]`), so `gone` was true and nothing held anybody back. An EXPUNGED paper was right all along: the record tells its limits still.
- **Who was told too much:** every caller that asks whether the call sees the event, and then only `knownBy(..).length > 0`. With the joined event open, those are calendar (`placingSeen`, `wasPlaced`), norms and norm-binding (`seesEvent`), obligations (`usesSeen`, `usesRemoved`, `wasSeen` by `since`), analysis and datasets (`restSeen`, `startedSeen`, evidence), organisations (`knewEvent`), people (`eventSeen`), office-acts (`knew`), money (`eventTold`, `factsNamedTo`, `datesRemoved`), plans (`Eyes.knew`), projects (`isKnown`), understanding (`knewEvent`).
- **Safe before:** those that ask each document of a way besides: norms `seenOnce`, organisations `sawEvent`, people `eventSaw`, obligations `sawEvent`, analysis `readInLetters`.
- **The mend:** the record forgets a purged paper's limits, so time keeps them: a column `limits` on the attestation (step 7), written as an event gets a paper and as two are joined (`keepLimits`). `seenOrGoneOf(.., null)` reads it, for a purged paper alone, and for one that a copy put back knows nothing of. `idsSeenBy` is the one place that asks so; `knownBy`, `eventIdsSeen`, `eventKnownAs` and `asTold` all go by it. Callers unchanged.
- It agrees with what calendar's case promises ("a limited document ... purged, to whoever could see it and to no other").
- **Tradeoffs:** (a) of a paper whose limits weren't kept (attested before this step, and its event neither joined nor given a paper since) nobody is told by it once purged, but who sees every project; (b) a limit set or released after the last paper or joining isn't known at a purge: a later limit doesn't hold back, a later release isn't counted.

## 3. Rests from obligations
- **`standsOn`: yes, of a line by which a due date was counted (weight 3). Mended, cd7c45a49e.** It named the line's documents and the event that stands, so a table made after the joining was shown to who sees that one alone. Now, for each bounding event with others joined in, one way by which the maker knew it as the line was recorded (`boundsKnown`), unless one is named already, as `readBy` does for a match. One way and not any, since `on` can't say "or": who knows the event by another paper alone isn't shown that table.
- **`obligationRests`: no.** It names norms, documents and facts, and no line.
- **Recorded changes (`transitions`):** by reading, a hidden bound makes readings apart (`limitsOfLine` with `limitsOnce`), so each hears its own. Not tried.
- **OPEN, obligations, weight 3:** the source's answer in `standsOn` (`forceBehind`, and `bindingBehind` in displaced.ts) names raw ids of events that bound a norm, an override or a line by which a norm binds. A table made after the joining judges them by its own time, so who sees only the other event reads "in force" or "not" by a hidden one. It needs when each was kept, from norms and norm-binding: far over ten lines.
- **OPEN, slice/determinations, weight 4, Port's package:** `hearsLine` (src/above.ts) asks of a line's events only that `eventOf` is ok, so who sees the other event hears of a line bounded by a hidden one. The mend is small: `knownBy(time, ctx, event, by.at).length > 0` beside it. Ours to tell Port, not to change.

## Runs
Types green: time, obligations, plans, and all that the branch changed, app/plane too. `pnpm once`, each once, green: time known-by (new case), obligations line-joined (new file), plans event-joined (longer). No needless run. biome ci 0 errors, package-keys in order.
## To run, once, by the last reader (beside left-j1.md and left-j3.md)
Whole suites of substrate/time, substrate/obligations, slice/plans; and substrate/calendar, which has the cases of purged papers.
`canon merged --dry-run` still wants who must act for slice/understanding and substrate/organisation-forms. The contracts of time and obligations changed in comments alone: nobody must act.
obligations' contract.ts stands at 99,635 bytes, plans' at 99,994.
## For the folds
Time keeps whom an event's papers were limited to, as last written there. It does NOT follow the record's limits between, nor fill them in for papers attested before.
