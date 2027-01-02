# `parts`: what is done to one portion, asked of another (item 1266, flaw nh6e832yy)

Paper for Port B #16, 30 December 2026, on claude/sm-b16-norm-days (34b7595d2; main a632f5adb). By reading alone; nothing of it is built or run. Item 1266 isn't on main yet: Arch's three rules are taken as the coordinator gave them.

## 1. How portions are kept, and so which sign governs

- **Path:** free text "as the instrument writes it", trimmed, 1 to 200 characters (found/passages src/portion.ts:9). A member types it. Nothing checks it against the text, and nothing says what lies in what. In use: "5(a)", "§ 3(b)", "4.4", "12".
- **Passage:** one extent alone, usually a whole page (`pdf-page` with no region), the page where the portion begins. It is only checked to lie in the norm's text.
- Without a passage none can be held. When its document is expunged or its file gives way, the portion is gone for every read, while the relation's or override's row keeps the path. One path has one standing portion.
- A relation's end and an override's target must be held portions as they are written (src/relations.ts:366, :558). A relation may also act on the whole (`null`).

**The path governs; the passage decides nothing.** Against my reader's and the notice's "their passages show it":
- "5" and "6" on one page have the *same* passage: a repeal of 6 would end 5. A false "not in force".
- "5" begins on page 3 and "5(a)" stands on page 4: the passages are apart, though one lies in the other. A false "in force".
- The passage may be gone, or hidden from this call; then the answer would turn on who asks.

**Where the two disagree, the path stands**, since it is the instrument's own numbering and the passage says only where to look. A passage never makes an unsettled path firm either: no extent says that it is the whole of a portion.

## 2. The test: `portionRelation(outer, inner, points)` in found/passages

It answers what the second is to the first: `same`, `within`, `around` (the first lies in it), `apart` or `unsettled`. found/passages owns `PortionPath` and the one test of coverage of extents; its contract has 30,232 bytes. Pure, no sight, no storage.

A path is read as: a unit word or none; a number (a digit, then digits, letters, `.`, `-`); then marks in parentheses. Marks alone ("(a)(1)") are read too. White space doesn't count; "§", "s.", "sec." and "section" are one with no word. In this order:

| The two paths | Answer | Example |
|---|---|---|
| The same once so read | same | "§ 5(a)", "5 (a)" |
| Either can't be read so (words, lists, "§§", an en dash) | unsettled | "Schedule A, row 3"; "5, first sentence" |
| Another unit word, or only one has one | unsettled | "Part 3" and "12"; "Table 5" and "5" |
| Marks alone against a number | unsettled | "(a)" and "12(a)" |
| One number, one's marks begin the other's | within, around | "5" and "5(a)"; "5(a)" and "5(a)(1)" |
| One number, the first marks that differ are both digits, or both one letter of one case | apart | "5(a)" and "5(b)(1)" |
| The same, of two styles, two cases or several letters | unsettled | "5(a)" and "5(1)"; "5(a)" and "5(A)"; "5(b)" and "5(ii)" |
| Numbers that differ by case alone, or by a small letter after the digits | unsettled | "5A" and "5a"; "5a" and "5" |
| Two numbers with a hyphen that, read as ranges, overlap; or a range that holds the other | unsettled | "5-7" and "6"; "5-7" and "5-8" |
| One number is the other and a point or a hyphen and more | `points` | "5" and "5.1"; "12" and "12-3" |
| Any other two numbers | apart | "5" and "5A"; "5" and "6"; "12-3" and "12-4" |

**`points`:** by Arch's rule "5.1" is another section than "5", and stays. That is how laws number. A standard numbers the other way: clause 4.4 of a building code *lies in* chapter 4 (our own tests hold "4.4" of one), and its repeal would leave a false "in force". So `apart` for a law's and a judgment's kinds (statute, regulation, ordinance, court, agency), and `unsettled` for a standard, a policy and a commitment. It rests on his third rule; **his word is asked (open point 1).**

## 3. What is answered

Of the relation or override on portion P, asked of portion Q, from the day it takes effect; before that day it says nothing.

| | Q same as P | Q within P | P within Q | unsettled | apart |
|---|---|---|---|---|---|
| repeals, renumbers, recodifies | ends it (today) | **ends it** | undetermined | undetermined | nothing |
| amends | ends it (today) | **undetermined** | undetermined | undetermined | nothing |
| override | overridden (today) | **overridden** | undetermined | undetermined | nothing |

- On the whole norm (`to.path` null): as today, it ends every portion.
- **An amendment of 5 that does print 5(a):** nothing in the record says so. The member then records an amendment of 5(a) too, and that ends it firmly, since a firm end is asked before any doubt.
- **A renumbering takes what lies within along,** so 5(a) ends at its old number as 5 does.
- **A chapeau** ("no person shall: (a) …"): asked of 5 after a repeal of 5(a), undetermined, whichever words the rule rests on: the record can't tell them apart. "5, first sentence" is unsettled against all of 5's.
- **A table, a schedule, a part, a chapter:** unsettled against bare numbers. Rightly: section 12 may stand in Part 3.
- **Two versions with differing numbering:** a relation acts on one version by its id, and only that version's paths are compared. That another version's "5" may be another provision is so today, and stays: the answer names its version, and norm-answers says "not in force" of any other.
- **A portion of a whole norm (asked with `null`): unchanged,** against my reader's word. That read says whether a law is in force, and one with a section repealed is; "undetermined" would unsettle each imposition by it, the search and the calendar. Whoever judges a rule by a whole norm must ask of its parts (open point 2).
- **A suspension:** the core has no such relation. It is an override, or a stay in `substrate/judgments`, which `inForce` doesn't read.

**A trap in the code.** A doubt can't be written as a relation's band in `endingOf`: `first` would then be set, and the days *before* it would read `in_force` with no end stated and nothing known (src/inforce.ts, `boundedAt`: only `first === null` asks for a known-through record). So `Ending` gets a list of its own, `doubts`, which leaves `first`, `last`, `open` and `boundBy` alone. In `boundedAt`, after all else: where the answer is `in_force` and the date is past a doubt's earliest last day, or a doubt's event has no day, it is undetermined. "Not in force" stays firm.

**Overrides.** `overridesSeen` reads all of the target norm's overrides and keeps those not `apart`. Of a doubtful one, `own` is at most `undetermined` (`not_in_force` stays). Then `overriddenAt` needs no new branch, and neither does norm-answers' `displacing` (src/list.ts:280), which takes that as "unsure". With no such mark it would read a doubtful one as displacing, and state no outcome.

**The overriding portion's own bounds** go by the same test: a repeal of "1" ends an override by "1(a)".

**Days.** `inForceTurns` needs nothing more: `turns` takes `relations` and `doubts` of `endingOf`, and `overrideTurns` goes through `overridesSeen`. So both the holding and the held portions give theirs. `heldOver` and `normHeld` ask of the whole, and are unchanged.

**What went (`removed.ts:274, :281`)** compares paths too, and must take the same ones: else an answer that turned on a removed paper doesn't say so.

## 4. What the member sees

- Ended by a repeal of 5: `excludedBy: "end"`, `boundBy` that relation. Overridden: `overriddenBy` names 5's override. No new word.
- A doubtful override: `undetermined` with `overriddenBy`, as today for one whose end isn't known.
- **A doubtful relation needs a reason of its own,** `{ partChanged: FactId }`. No standing code fits: `boundNotStated: "end"` reads "because its source states no end, and nobody has recorded a day it was still in force", which is untrue here. Words, `screen.standard.part-changed`: "because a part of it, or something it may be part of, was changed or repealed". No breach is worded and nobody picks an outcome.
- ui/matter src/rule.ts:102 and ui/subjects src/standard.ts:534 take whatever is left for `pastCurrentThrough`, so they stop compiling: two lines each. ui/subjects src/due-working.ts:342 has a general sentence that fits, and success-records says of every undetermined one that the case doesn't show it (src/ruling.ts:80). With several versions the reason is `noVersionDecides`, as today.

## 5. Who else compares paths letter for letter

| Where | What goes wrong | Whose |
|---|---|---|
| substrate/obligations src/ended.ts:65 `actsOn` (used :135, force.ts:161) | **Gets worse by this mend alone:** a renumbering of 5 would make 5(a) "over", and `wentOn` wouldn't see it: a duty is dropped that went on | ours, same pull request |
| slice/determinations src/forces.ts:47 `actingOn` (used by grounds.ts:103) | a repeal of 5 isn't pinned among what 5(a) rests on | Port |
| slice/determinations src/moves.ts:82, forces.ts:146, grounds.ts:67 (`normKey`) | a change on 5 doesn't have an outcome on 5(a) worked out anew | Port |
| slice/success-records src/rests.ts:112 | the relation's paper is missing from what an answer rests on, so one that may not go outside goes unnoticed | Port |
| substrate/judgments src/standing.ts:66 | a decision "modified" at 5 stands unmodified at 5(a) | ours, own notice |
| substrate/law src/provision.ts:24 | an exception to 5 isn't read with 5(a) | ours, own notice |
| substrate/law src/addresses.ts:34 | the way of 5(a) isn't followed when 5 was renumbered | ours, own notice |

No fault: substrate/norm-binding (keeps `by_path`, never compares), slice/norm-answers (all relations of the norm, list.ts:234; overrides by the read), obligations src/whom.ts:152 (all), substrate/analysis src/stated.ts:105 (the whole alone), and every `one.portion === portion` in slice/* and ui/*, which only finds the same rule again. src/facts.ts:154 and :282 (one portion, one force at a path) stay letter for letter: they ask what is held there.

**Order.** The filters of the third and fifth rows may go first: a relation pinned that turns nothing does no harm. norms must not merge before determinations and success-records have theirs, or an answer turns on a paper that nobody names.

## 6. Cost, bytes, size, tests

- **Read:** `relationEnds` reads all temporal relations of the norm already. Overrides are read by `target_norm`, which leads the index `(target_norm, target_path)`, and filtered by path before anything else is asked. Two short strings are parsed for each row. No search, no new table, no migration.
- **Contract of norms:** 99,999 now. Added 466: the reason 37, its comment 102, `inForce` 235, `overridesAt` 92. Cut 512: the bracket in `startNorms` that three of its canon lines repeat (112), half of `NotAMember` (55), and the comments of seven codes that only say their name again, such as `FactWithdrawn` and `PeriodInverted` (345). Counted on a copy in memory: **99,953.** After that the package must be split before it gets another item.
- **Contract of found/passages:** some 1,000 bytes; edge/words lists the new type (test/unmet-types.ts:422). ci then checks the types of all above it.
- **Lines:** found/passages 70 of code, 45 of tests (one table in plain Node). norms 45 of code, 120 of tests in a file of its own: each cell of 3 that changes; the trap; a doubtful override through `overridesAt`; a repealed "1" that overrides by "1(a)"; days; what went. obligations 5 and one case. ui and words 8. Port: some 30 and three cases.
- By the paths in the tests of norms, law, judgments and obligations ("1", "2", "3", "12", "31", "100(a)", "102(a)") I expect no standing case to change.
- No firm answer becomes another firm one, but "in force" to "not in force" or "overridden" where the path shows it. All else goes to "undetermined".

## 7. Open points

1. **Arch:** `points` in a standard, a policy and a commitment (2). If he holds to "another section" everywhere, one argument goes.
2. **Port:** a rule judged by a whole norm (`portion` null) of which a portion was repealed or overridden reads in force. Not mended here; a notice on norm-answers.
3. **Arch:** his rules name a repeal and an amendment. That a renumbering, a recodification and an override also reach what lies within is my reading.
4. **A price:** where numbering doesn't settle it, a member can make "not in force" firm by recording the repeal on the very portion, but has no way to record that 12 does *not* stand in Part 3. It stays undetermined. A record of it would be a new fact, and Arch's.
5. n2.md (a version that doesn't count in the project) still loses a relation on the portion in norm-answers; this mend doesn't reach it.
