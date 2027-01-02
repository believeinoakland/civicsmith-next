# Item 1418's newest against P1 (by reading alone; no test run, no branch touched)
Held: claude/sm-b32-joint **a1602ab30e** (f7d9384b97 with main and 1399 taken in; the newest at writing) against claude/br-p1-u7 **f702af736b**. New since c07a8d5b03, without what came from main: 16 commits, 28 files. Paths from packages/. I ran no type check either: what is said of types is read.

**To mend when main is taken in: A (wanted) and B (owed by 1418's page to ui/matter). All else: none.**

## 1. The merge
`git merge-tree --write-tree claude/br-p1-u7 a1602ab30e`: **no conflict** (tree 0e4fb4be792ff6358d42ef48a2f42c5de436738a). With origin/main 4f3f7c5b46 alone: none either.
- All 28 files stand in the merged tree exactly as in 1418: P1 changed none of them since c07a8d5b03.
- `pnpm-lock.yaml`: no conflict, and the merged one is P1's own, byte for byte. No package.json, tsconfig or turbo.json changes by the merge. So `pnpm install --frozen-lockfile` has nothing new to fetch.
- Over 1418 the merged tree differs in P1's packages alone; beneath the slices only in found/jurisdictions.
- After the merge, as ever: `canon package-keys --check --since origin/main`.

## 2. What changed, who uses it in P1, what holds
| Changed | Who in P1's packages | Judgment | Mend |
|---|---|---|---|
| obligations: a prohibition never reads pending, met, met late or overdue; `undetermined` (`kept_untold`), or `discharged` | case-checks cited.ts `dutySaid` | **a case prints of a matched prohibition "was met by" and "This event met it."** `metBy` of obligations (src/neighbours.ts:138, 175) goes by the match alone and still gives that line | **A** |
| the same | ui/matter plan-seen.ts:507, plan-laying.ts:69, 244-247 | a phase can be made to wait until a prohibition is met, met late or overdue, which never comes | **B** |
| the same | slice/plans phases.ts `changedTo`, laying.ts, promises.ts | hold: such a phase hasn't begun, as before for a state that never came. A promise adopted as a prohibition never counts as met (`everyDutyMet` says so) | none |
| the same | case-checks ended.ts `endOf`, `toldApart` | hold: they ask for `met`. A matched prohibition whose law ended first now says that it ended, which is right | none |
| the same | filing-facts worked-out.ts `occurrenceTexts` | holds: `met` is null, so no letter is borne out by a day on which a prohibition was "met" | none |
| the same | case-evidence duties.ts; case-document (`due` alone) | hold: days, not states | none |
| `UndeterminedReason` has `kept_untold` | edge/words codes (word is there); plans phases.ts:161 (`CONDITION_UNDETERMINED`, unchanged); ui/matter `timeSaid`, by `codeWord` | hold | none |
| `MeasuredEvidence.withheld`; `occurrenceEvidence` gives a calculation that is withheld only since an event in a row of its table was lost | **filing-facts worked-out.ts:102 `measuredBy`, the one caller outside obligations.** 1418's owed page says that obligations alone reads it | holds: such an id comes through `made(eyes.ctx)` now, `tellsOfFew` answers `unseen`, and `beneathLeg` passes `isTold` false, so nothing is kept back or told. The whole record loses nothing | none |
| an occurrence has neither a withheld calculation nor, in `withdrawn`, an event that another was joined into | filing-facts worked-out.ts:99 (ids alone); nobody in P1 reads `evidence[].withdrawn` | hold | none |
| such a duty reads `undetermined` (`event_withdrawn`), no longer overdue | the readers of a state above | hold: none of them takes "not overdue" for met | none |
| `standsOn`: also of a duty still to come, asks the evidence anew | nobody in P1; datasets alone | - | none |
| `countedThrough`'s `SeenThrough.at`; `countedLost` | app/plane assisting.ts:342 takes `project`, `ids`, `stated`; nobody builds a `SeenThrough`; nobody asks `countedLost` | hold | none |
| analysis `restsOnWithdrawn`, `calculationRow(.., lost)` | internal, and asked with `lost` by `occurrenceEvidence` alone: `readCalculation`, `calculationForCase`, `gradeFactsOf` answer as before, so determinations, breach-effects, success-records, counsel-packets and case-checks do. filings basis.ts has a `restsOnWithdrawn` of its own, unrelated | hold | none |
| understanding: nothing overdue of a prohibition | ui/projects (type and item kinds alone) | holds | none |
| ui/subjects standard.ts `boundSaid`: a lost bound is said as "an event" | P1's own line there, 940-946 (`!norm.period.end.withdrawn`), fits it: neither says that no end is stated | holds | none |
account-lost.md (1) said that 26293facfe wasn't taken, and that P1 reads bounds, repeals and overrides by the whole record: that still holds, since none of the 16 commits touches norms or time. `eventLost` is unchanged, so (2) to (4) there hold whole.

## 3. Mend A, slice/case-checks (weight 3)
On main today too, but there the record said "met" as well; with 1418 the case says what the record denies.
`src/said.ts`, after line 112 (the end of `MATCHED`):
```ts
/** The same beside a prohibition, of which nothing shows whether it was kept (`kept_untold` of `substrate/obligations`). */
// canon:8ghvb1 — Undetermined is a first-class answer
export const MATCHED_BESIDE = {
  relationship: "was matched to",
  says: "This event was set beside it, which doesn't show whether it was kept to.",
} as const;
```
`src/cited.ts`: `MATCHED_BESIDE,` in the import after line 45 (`MATCHED,`), and line 396 becomes
```ts
  const matchedAs = (happened.isUnheld ? MATCHED_UNHELD : MATCHED)[is];
  const { relationship, says } = modality === "prohibition" ? MATCHED_BESIDE : matchedAs;
```
That the event was canceled or put off stands in `happened.words` already (cited.ts:457-460). No older case has a matched prohibition (legs.cases.ts:255-300 and 375-424 go by a duty and a power), so none turns. Check `canon:8ghvb1` with package-keys.
The root is obligations' `metBy` line itself, drawn of a prohibition too ("Was met by" in the exploration, edge/words find-screens.ts:816): **Port B's, to be told; I raised nothing.** If Port B takes that line away for prohibitions, A isn't needed: a leg on it then asks to be cited again.

## 4. Mend B, ui/matter (weight 3; `nbgpdm772` on 1418's owed page, line 18)
The page asks that the three states not be offered of a prohibition. What is left, "undetermined", holds from its first day, so nothing is worth waiting for: offer no prohibition. Small, and a session's to decide.
- `src/plan-seen.ts:507`: `modalities: ["duty", "prohibition"]` -> `modalities: ["duty"]`.
- `src/plan-seen.ts:487-488`, the sentence "What an office only may do is no duty: nobody meets it or misses it." -> "What an office only may do, or may not do, is no duty: nobody is ever told to have met it or missed it."
- `test/not-known.test.ts:82`: the title -> "a phase can wait for a duty, and not for what an office only may do, or may not do"; line 88: `["duty", "prohibition"]` -> `["duty"]`.
- `docs/engineering/slices/port/owed/sm-b32-norms.md:18`: "-> `ui/matter`" -> "-> none", and its last sentence -> "`ui/matter` offers a phase duties alone to wait for (`nbgpdm772`)."
A phase laid out earlier on a prohibition stays as it is and can be taken off; the words (`screen.plan.duty-*`) speak of a duty already.

## 5. Cases
Searched in the merged tree: every `prohibition`; `standsOn`, `countedThrough`, `occurrenceEvidence`, `evidence` compared whole; `mergeEvents` beside a calculation, a frozen table or a duty; bounds with `withdrawn`; the overdue item.
- **P1's, older and new: one turns, by mend B alone** (ui/matter not-known.test.ts:88). No case in a slice of P1 declares a prohibition. Those that join events (case-checks joined-since, gone-then-joined, timeline-out; determinations judging; and P1's own) have no calculation over a table with an event as a row, nor a measured duty. filings small-kept and small-told fill the evidence slot, but join nothing.
- **ui/subjects:** no case has a bound lost to the member; the two that look for `screen.explore.an-event` (moved:117, event-withdrawn:166) ask whether it is there, and count nothing. matched-to goes by duties.
- **understanding:** overdue.cases turned, and 1418 has brought it up to date. **analysis, obligations, datasets:** of older cases those that compare `evidence` whole (analysis fence:206, slots:72) lose no event, so `withheld` comes in none. Obligations' older prohibitions (beneath, powers, reads, resting) compare terms, lists and money, not a state.
- edge/words: `kept_untold` has its word, so `bound.test.ts` finds nothing more; the sentence has none of the words that `say.test.ts` bars.

## 6. Seen beside, weight 4, not P1's
ui/subjects due-met.ts:121 `metBy`: of a prohibition with a calculation by which its rule is met, the page names no calculation, since `kept_untold` isn't in `UNSETTLED` (97-103). Port B's, if wanted.
**Least sure:** that Port B doesn't mean to change `metBy` itself (A); and in B that nobody wants a phase that waits on a prohibition's `undetermined`.
**The worktree /home/user/br-p1-u7 isn't clean:** at 01:15 UTC six files stand changed there and not committed (docs SUMMARY.md, and five of edge/words' words), which weren't at my start and aren't mine. They touch no file of 1418. All above was held against f702af736b as committed.
