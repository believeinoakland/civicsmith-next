# Unit 13 on today's code

Read on claude/br-13 (from claude/br-12b at d48f5056d; the joint and origin/main are in it), Bob's items 1087, 1088, 1094, 1103, 1158, the entries `1ps0f1` `c5ryvs` `brt1ka` `581nzs` `x4f8n3` `j08amc` `cg6zej` `tngehn` as the canon has them, 30 December 2026. It goes over design-13.md where the two differ; what isn't named here stands as there. The readings are a worker's, none of them Bob's words. Nothing was run.

## 1. What differs from design-13.md

1. **The fixed words are in slice/case-words** (split off by 12b): the page's sentences go there, no contract of a form of a case grows. All contracts have room (case-judging 87,804 bytes is the nearest that is opened; case-facts and case-evidence aren't).
2. **The pins don't change.** The confirmation isn't pinned (as design-13 has it), so 13 adds nothing to form 7; 12b, 13 and 15 share it, and nothing waits on that.
3. **The table of whose words a text holds** has rows since: `leftOut.events[].what` (Civicsmith's words: `fact`), `leftOut.suggestions[]` (a kind `suggestion`: printed apart already, not looked through, not the publisher's to change; its reason is a reason), `lens.*` (`bias`) and `thinking[].why` (`thought_why`). The kinds of a member's text are: `fact`, `reason`, `opinion` (the recommendation in a finding against an office, by `c5ryvs`; nothing fills it now), `stated` (by the sentence's own `as`), `suggestion`, `bias`, `thought_why`.
4. **It is asked once the case's text is whole** (no other want but those that leave the text standing), not beside every other want. So an owner reads the marking of what would be signed, and isn't asked again because a reason they had yet to give changed the text. *Cost:* it comes up last; the screen of part B says so in the list of steps.
5. **A recommendation as evidence:** unit 11 already moved it to `membersWords`, which show only a sentence on what the team says. It is still taken out there: an opinion supports nothing.
6. **What an opinion cites is what it "speaks of"** for a question and the team's own reason too: by the contract a reason "has no evidence but its word".
7. **Owners who agree** (14a, in the joint) confirm nothing: slice/case-preparation judges a prepared case by its pins, and the want is asked only of a draft composed anew. Another owner who prepares confirms it themselves.
8. **`marking_unconfirmed` finds no fault by itself:** whoever prepares is refused by the want, as with `person_fact_unsaid`; the check names what the open checker can't tell.
9. Notices: `n9qwg9xve` (slice/case-evidence) and `ny62jzm3r`, `n1xykp2kn` (slice/case-preparation), `nmvnje1z7`, `nt3m7c9rt` (slice/case-signing) ask no code of their packages but their test helpers; `n0p9zqa7s` (slice/case-check-forms) and `n65asyv7n` (slice/case-checks) are met with A. `nme2dn68p` (ui/case) and `n97w1295j` (ui/published) go with B. They hang on nothing else.

## 2. The parts, each for one worker

| | Packages, in this order | Notices |
|---|---|---|
| **A** the look and the confirming | slice/case-words, slice/case-document, slice/case-judging, slice/case-drafts, slice/case-check-forms, slice/case-checks, the helpers of slice/case-preparation, slice/case-signing, slice/success-records, tool/case-checker (specification), edge/words (codes), ui/case (three rows and one plain act) | `n88tsgtw8` `naapy77a0` `nx4asg9kz` `nr5q4babn` `nm4m1wzc7` `n49hte2wj` `n0p9zqa7s` `n65asyv7n` `n9qwg9xve` `ny62jzm3r` `n1xykp2kn` `nmvnje1z7` `nt3m7c9rt` |
| **B** the step "Facts and opinions" of the ceremony, the hint beside a sentence in the draft, ui/published | ui/case, ui/published, edge/words | `nq9wc6kn1` `nytgv3wzn` `ntvxh3k4d` `nme2dn68p` `n97w1295j` |
| **C** a law's open words (design-13 §3) | as there, its words in slice/case-words | `np8wrzgqb` `n3y4w6wx0` |

A before B; C after B or by itself. Never beside 14b or 15 (ui/case, slice/case-checks).

## 3. The forms that A gives B

- slice/case-judging: `MarkedAs` = fact, opinion, question, own_reason, comment. `textsMarked(document)`: every text of a member's or a reviewer's with how it is marked, by its path (`at`, as `words_accuse` gives it). `seemsMismarked(document)`: those that seem to be in the wrong place, each with why: `states`, `says_a_finding`, `cause_or_motive`, `reads_as_fact`, `reads_as_view`.
- the want `marking_confirmed {seems, shown}`, told to owners; the act `acknowledgeForCase` with `of: {marking: true}`.

## 4. Decisions with their tradeoffs

1. **Asked last** (§1.4). *The other way:* at once, and again after each later change: more acts for nothing.
2. **`shown` leaves out what is opened of the project's thinking, and the day in "as of …" that Civicsmith writes itself.** *Cost:* none seen: neither is a marking of the publisher's.
3. **"should" and the like in a sentence of fact is passed over where a word such as "says" or "requires" comes before it** ("The code says that the council should ask first"). *Cost:* "The report says it was late, and it should be" isn't shown.
4. **Words that judge in an opinion but are plain in a fact** ("fair market value", "right of way", "best bid") spare an opinion and never show a fact. *Cost:* fewer facts that read as a view are shown.
5. **A person counts as named by their whole name or its last word.** *Cost:* an opinion that names an official is always shown, a harmless one too. The other way misses "Reed met the builder first".
6. **Comments by outside readers are held to `words_accuse`** (design-13 §6.1). *Cost:* as there.

## 5. Questions for Bob

None. Items 1087 and 1088 with their entries settle what design-13 §6 lists. As readings, to be told him: that every case is confirmed, not only one with an opinion; that an outside reader's comment which says that a rule was broken stays out of the case; that facts which read as a view are shown too.

Added while building, to §4:
7. **What is confirmed is each text with its place and its kind,** and not what a sentence cites, which is checked by itself. *Cost:* an owner who only gives a fact another cite isn't asked again; a changed order asks again though no word moved.
