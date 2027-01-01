# Part "slice": old cases held against the joined code (claude/sm-b27-old-slice)
No test ran. Types of slice/determinations ran after the one change: passed.

## What weighs
1. **slice/determinations test/workers/judging.cases.ts:574 (main chain, tests alone) would have failed.** "a look keeps a finding whose case has a newer edition, and none that was withdrawn, but for another" held the old rule. By the joined `pinAnew`/`newestWith` (src/findings.ts) a look pins the newest edition that stands, so (a) after one look, naming the older edition again is refused as newly named (`edition_not_standing`), and (b) withdrawing the first edition leaves it live. No unit had changed this case. Mended: the older one is named at the first look, then refused; the first withdrawal leaves "live"; the second edition's too makes it undetermined, and the rest goes as before.
2. Nothing found in the code to mend.

## Packages changed (34)
- determinations: see 1. Searched besides: `now` of HeldCases (the worlds fall back on `stands`), `published` now bearing (told.cases 263-345: mark unmoved), ids of withdrawn events, editions in standing/told/cause/evidence.
- case-checks: nothing. Held against it: custody of what nobody gave (`no_one` in after, chosen, settled: none asserts a custody or a fault of it), `called` (titles "again.txt", "paged.txt", "itself" in documents.cases), extracts (row fetched: all told), `cited_again`, expunged documents now `gone` (no old case asserts a want or `material_not_in_use` of one but moved.cases:466, by a comment), the archive's stamp.
- docket, docket-documents, docket-signing: nothing. Each filing whose bars or going are asserted, on what somebody gave, states an origin or is fetched; the ones without (acting, arriving, foreseen, filing, expunging, on-hidden) assert only how it stands. Addresses and numbers in documents: public page, covered copy, reaction or archive alone. Words in entries: none accuses.
- case-preparation: nothing. expunging.cases:73 (a comment's words under a hold) goes by the project's tombstone through `goAsWent`; holding and resting by `clearText`.
- case-document, case-words: nothing (rules, edition, evidence hold the new lines; `label.passage` is matched by its unchanged part).
- renditions, review-copies: nothing (no whole CoveredCopy or drawn row is compared but with itself).
- case-evidence: nothing (covers through the roster; `goneFor` now `thingsSeen`: still, rule-evidence:178 is a limited one, not a removed one).
- success-records: nothing (choosing:212 asks the certificate, not the rule's own paper; whole:243 mended by its unit).
- plans, action-dates: nothing. Day readers that go false -> null: day-gone and day-anew keep what they say by the version's own word; action-dates day-unfound tells by the text now.
- filings, contradiction, contradiction-acts: nothing (covers).
- reevaluation, project-journal, project-stances, question-reading: nothing (no list of all causes is counted).
- norm-answers: nothing. Every day in handed.cases lies on or after the paper's own.
- litigation-holds: nothing. One producer per kind: no case compares the order of items of different kinds but its unit's own.
- bias: nothing (sets.cases, policy.cases: each text that accuses is `verdict_stated` already).
- answer-check, assistant: every text with a word of the new list expects `verdict_given` already (answers, borne:454-456).
- export, restore, projects, case-drafts, case-facts, case-judging, citing, counsel-packets: nothing.

## Unchanged, resting on what changed
- Read where the search led: registers kept.cases:200 (an arrival now has its file's name: "PART", not the address), docket-inbox (no bars asserted), case-signing support (a pulled document), the determination held findings of action, action-keeping, breach-effects, escalation (they give `stands` alone, which the world's `now` falls back on).
- By grep alone (names of changed operations, codes, covers, custody, `arrivalsOf`, accusing words), no case file read: content, publication, public-docket, public-read, import-*, plan-replies, watches, aspirations, steps, follow-readings, find, standing and the ai-* packages: no hit that matters.
- Of the changed ones, by diff and grep alone: citing, counsel-packets, case-facts, case-judging, export, restore, assistant, bias, project-stances, question-reading, contradiction-acts.

## How the words were searched
A throwaway script ran the lists of en-blaming and en-accusing over every string in the slice's tests and tools/world*; hits are the ones named above.

## Not reached
- determinations, norm-answers, filings once b26-cure is in; obligations and time once b26-match is in.
- Cases in the units' own new files were read only where they bear on an old one (docket contacts, sent-here; case-checks how-it-came, gone-for-good; held-now, locked-text; editions).
- Types of the whole joint weren't run here.
- obligations `limitsOnce` (src/occurrences.ts) reads an event's limits by every attestation the record still holds, and not by the withdrawn alone. Whether that changes an answer for a merged or split event with nothing withdrawn wasn't followed into the slices' duty cases (case-evidence duty-apart, case-checks duty-not-shown).
