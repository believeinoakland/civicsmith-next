# br-walk-told: what is left
Branch claude/br-walk-told, pushed, main of 1402 taken in. No pull request.

## For the lander
`pnpm check intake/sources slice/standing ui/feed ui/home ui/intake edge/words`
ui/feed test/asker.test.ts passed by `once` and is unchanged. intake/sources test/opening.test.ts and slice/standing test/kept.test.ts passed by `once` before the first reader's mends; since then their code changed and each has one new case that never ran ("nothing is told of a detail that an agreement stopped showing ...", "a question cleared twice at once ..."): those two files go first by `once`. By their inputs due too in ci: app/plane, ui/interface.
Requirement notices open on these packages, not of this work: 5qbxm3 (npkqtg6ta intake/sources, n6azrv5g5 slice/standing, nbmn7yyhn ui/feed: an AI's own words kept under a hold; I saw no such words in standing or sources, but whoever lands judges), vkn739 (nfbd4kbjt edge/words).
Questions to Bob: qxqcyc4vf (zy2aav, C7), qgsnevytj (5qbxm3, D20). If he answers otherwise: C7 is `opensUnread` and its two uses; D20 is `clearStanding`.

## Other places of the same kind
**A role in a project told to somebody outside it:** `check_untaken` had the same words (mended with it; its reader is the owner). Read and right: the owner in a task's routing (`project_itself`, `project_filed`, `project_citing` stay with who sees the project), `step_cost_shared` (told to owners; a message is sent on purpose and its act says so), `asked_to_sign`, `owner_objects`, `case_agreed`, `listing_chosen` (inside the project), `project_ownerless` (administrators), the refusals by `not_an_owner` (a project not seen answers as unknown first), what stands on a published case (public).
**A litigation hold told to somebody who may not know of it:**
- `hold_in_place` had one text for all, "covers part of this": mended to "covers this, or may cover it". So were "It was under a hold for a court case" (a document or register removed for good; the hold may be on a project the member doesn't see) and "A litigation hold keeps some of them" (copies of an imported case; ui/case itself untouched).
- Still told that some hold stands, by 5qbxm3, question qgsnevytj. Acts that ask the whole store, on the confidential ground, in: intake/inbox, intake/sources, kernel/members, kernel/passages, slice/action-dates, aspirations, assistant, case-checks, case-evidence, case-preparation, citing, contradiction, counsel-packets, determinations, docket, docket-inbox, docket-signing, filings, following, guides, import, import-arrivals, import-keeping, import-lens, looks, plan-replies, plans, project-journal, reevaluation, register-imports, review-copies, run-web, standing-acts, steps, sweeps, understanding, watches, wizard-scripts, substrate/organisations, substrate/people, ui/feed (`expunge_asked_words`, the caller's own words). Found by a search for the whole-store question; I didn't read each act to its end.
- `screen.deletion.under-hold` and `screen.docket.delete-under-hold` say "A litigation hold stands (in your team)" to an owner before a deletion that goes on in spite of it. Left: it is the same question of Bob's.
**An opening by somebody who may not read:** `settle_consent` (mended). Read and right: `open_observation` (author), `open_to_team` and `share_with_projects` (holder), `share_note`, `share_lead`, `disclose_tie` (one's own), `link_source_to_person` (opens to those named only), `record_disclosure` with a public address (the recorder's own words). `record_answer` stays open: the source's own secret.
Nothing is needed of claude/br-case.

## First reader (31 December): mended
- intake/sources: a reader was still told that a detail "may now be told" after it was expunged, or after the claim it confirms was confirmed no more (`opensNow` judged by `stored`, which stays set). It now judges as `mayBeShown` does. f: cb8d7b4a01.
- slice/standing: a second clearing sent at once was answered `cleared` where a hold kept the question and `standing_unknown` where none did, which told of the hold. f7dd7f2e29.
- edge/words: the screen says the way on where no reader is left in the team; `record_consent` no longer says that other members are told where the agreement is of no stored detail. cee514478d.
Both questions say truly what the branch does.
