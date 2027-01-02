# br-law-parts: findings of the second reader (30 December 2026, head read 4c97624a04; no test run)

## 1. MENDED since (third reader, see the end): "None listed here" is still read as a listed provision
`provisionsOf` (substrate/norm-binding src/provisions.ts), in claude/br-ends and in claude/br-joint-38 at ef77e3a004.
- A search gives whole pages. Page 4 of a law holds sections 5 and 6; only 5 is entered, with page 4. Section 6 imposes the standard. The member answers "None listed here, or it can't be told which" and picks page 4.
- The record holds `path: null` and page 4. `provisionsOf` finds one provision whose passage covers page 4, namely 5, and goes by it alone. If 5 is repealed, the imposition (or adoption, or taking in) ends for certain: the rule is said not to bind, falsely. (A repeal of 6 can only be recorded once 6 is entered; with page 4 it is then found too, and the answer is "undetermined", rightly.)
- The form then says what isn't true: "If any part of that rule is later changed or repealed, it then can't be told whether this still holds" (`screen.standard.part-unlisted-says`).
- br-joint-38 mends only a section and an item within it that share a passage. Its cases hold the rest as meant ("the item cited", nested: NOTHING).
- Proposed mend, there, once provisionsOf is free: where no section is named, a covering provision's passage never proves that it is the one, so ask the whole (`{ norm, path: null }`) beside those found. Then any change to a part leaves it "undetermined", as item 1276 asks where only a passage was cited and it can't be told whether the repeal reached it, and the form's sentence becomes true. A repeal of the whole law still ends it for certain. Tradeoff: more is undetermined, for older records without a section too; the pages now ask for it, so the way out is one choice. Three or four rows of ends.cases.ts turn from NOTHING or BINDS to FORCE. sections.cases.ts holds either way.

## 2. A provision entered wrongly stands for good: a flaw on main, raised as nxy87nzpv
On `withdrawFact` of `substrate/norms`. It answers `fact_unknown` for a portion, and `holdPortion` refuses a second at the path. The only way out is to declare the whole norm again as a correction. `vnn0g9` doesn't name portions, and norms-port.md D7 read it so; it matters now since a member can enter one. The form says it first, truly.

## 3. Mended here
- **The whole document was offered as the passage of a provision** (the search also gave documents). Section 5 entered so covers every passage of the law. The search for a provision now gives places alone.
- **What of the other rule it is done to was chosen by number alone,** with no passage in sight, so 5(b) taken for 5(a) wasn't noticed. It is now shown with its passage, and the member is asked to check it.
- **The override form gave a false reason** ("the record would say that it is done to the whole rule"); an override always names two provisions. It has its own words now.
- "Then come back" -> "then begin this again": a page opened anew remembers nothing of the form.
- "If it does, its words are shown as what the provision requires": it is the whole passage, often a page with more than the one section. Said so.
- **sections.cases, first case,** passed for an adoption that named no section once br-joint-38 is in, so it showed nothing. Now one names 5 and another 5(a), which answer differently.

## 4. Read and found right
- No form sends the whole by silence: nothing is preselected, a blank is refused, a choice no longer listed is refused, another rule chosen clears its provision, and each page opened begins with an empty form.
- `from` with no path (a law's own provision unlisted) is recorded as the rule, and said so. Nothing beneath decides anything by it for what one law does to another.
- `NormRead.overrides`: needed (no read told them) and safe. `overridesAt` gives one only to who may see both norms, the passage and the event that ends it (`factSeen`), so an override by a paper that somebody can't see isn't shown, nor hinted at. "No policy is recorded that overrides" then reads the same as where there is none, as `8vc2p7` asks. Its contract text says "that the call may see". No case of this unit covers it: it is norms' own rule.
- An adoption's `act.path`: needed. Judged like an imposition's: held, seen, and its passage covering the one cited; else `portion_unknown` or `adopting_act_refused`, both with words. Who sees the adoption sees the passage in the act already. No other package takes the act apart by its keys.
- Words: against the avoided words and British spellings of say.test.ts none is hit; every new key is used; both op names have their acts' words. The older cases of ui/subjects stay true; no list of app/plane names either op.
- Each new case was followed line by line through the code. None expected to fail.
- Pictures: readable, wide and phone. They were drawn before these mends (one passage more under "What of the other rule").

## 5. Small, left
- The passage shown is a document and a page, not its words. Showing the words needs one more read for each other rule.
- "5(a)" and "Section 5(a)" can both be entered as two provisions; `portionRelation` reads them as the same, so no answer goes wrong.

# Third reader (30 December 2026, head read 2f0d562a17 with claude/br-joint-38 at 495e16545c taken in; no test run)

## 1 above, mended as the coordinator decided
- `says` of `forceOn` (src/provisions.ts), the one place that all three ways go through: where the section was found by the passage and not named, "gone" stays only where the whole norm itself is over (asked as `version` asks it); else it isn't known. "Holds" is untouched. `provisionsOf` is as it was, since what an answer turns on, and its documents, are the same.
- Two sections that hold the page, both repealed: open now too, by the same reason.
- Callers looked at: `groundsOf` (impositions), `takingIn`, `stillHolds` (adoptions, their parts and `adoptionsFor`), `bindingTurnsOn` (days: the whole norm's end is a day of `laws`, of the taking norm's own entry and of each portion), norm-answers (`saysHere`: it compares how a section stood here and in the whole record, so it leaves a doubt or nothing more), obligations, determinations, success-records, case-checks and analysis (they go by the answer and by `provisions`): none needed a change.
- Rows changed: ends.cases (seven, with named ones beside them that still end), sections.cases (an adoption that names none), and norm-answers provisions.cases, which now names its section, since it is about a repeal of a known day.
- The form's sentences (`part-unlisted-says`, `part-none`) said that a change of ANY part leaves it untold. Not so where another entered section elsewhere changes. Now: "If a part of that rule is later changed or repealed, it may not be possible to tell whether this still holds."

## 3b916e6261, 2f0d562a17 and the unit read once more
Nothing wrong found in them. The second reader's forms, words and cases hold against the code as merged.
