# U2, the docket: account (1 January 2027)
Branch claude/br-p1-u2, commit 1fb6bbd873. **No test was run.** Type checks pass for slice/docket, docket-inbox, docket-signing, case-checks, case-preparation, edge/words, ui/case, ui/projects. Biome and `package-keys --check` are clean. origin/main was fetched, not merged in. slice/docket-signing's contract is 98,970 bytes, slice/docket's 87,294.

## What the docket says in public of an office, and who is told
The docket itself changes by an owner's signature alone. Ways of one thing: "otherwise" is any of over, undetermined, removed, act withdrawn.

| The docket's last standing word on it, of the newest edition | The record, as this owner can be told | This owner reads | Ends by |
|---|---|---|---|
| none | borne out | nothing | |
| none | otherwise | To-do as before | an entry; the outcome borne out |
| otherwise (entry N) | the same | nothing | |
| otherwise (entry N) | borne out | To-do `outcome_borne_out` (`stated_borne_out` without words), names N | N taken back; an entry that answers it; a newer edition the newest; the outcome open again |
| otherwise (entry N) | can't be told (`null`) | only that something couldn't be looked for; nothing of N or of "borne out" | |
| otherwise, of an older edition | borne out | nothing | |
| "borne out" (entry M) | borne out | nothing | |
| "borne out" (entry M) | otherwise | To-do as before: M isn't true any more | an entry |
| M taken back, N stands | borne out | the To-do again, since M was taken back | as above |
| any, edition withdrawn | any | nothing | |
| otherwise (N), and a copy put back hides what a later entry answered | borne out | first "may be on the docket already" (`listing_unsure_more`), then `outcome_borne_out` | as above |

Members who own nothing read none of it. Two owners may be told opposite things where one sees a paper that the other doesn't; each is told only what they can be told, as `ar00xf` has it already.

## Where the design was changed, and why
1. **A second code, `stated_borne_out`.** `OutcomeOver.says` is always `null` for an act, and for an outcome whose words the record holds no more. One sentence with “{says}” would have been empty there.
2. **`Owed` `late` gains `entry?`**, there only for `borne_out`, so that the To-do and the screen can name the entry. Optional, so no older whole answer changes.
3. **Unsure after a copy put back:** not `late_unsure`, whose sentence says that the edition would have to disclose something, untrue here. `listing_unsure_more` says what is so.
4. **`since`** is never before the entry that says otherwise was public: `OutcomeStands` of the design has none.
5. **`before`** asks `placed` first, then how the filing stands: once restated, a filing is `to_place` and has forgotten its entry, and restating is the only way in which the contesting can change. By the filing alone it would always have been `null`.
6. **`edition_names_nobody` is a second value of `NotNamedInCase`**, so slice/docket-inbox's op has it too. Its exhaustive list (src/suggestions.ts) got one line; that package wasn't among U2's.
7. **Words of the refusal:** "This edition names nobody the case is about." The design's "names nobody" is untrue: any name standing in the text is still accepted (`names`), as "the Port Board" in the case shows. What to do next says that an owner can give the right, since an owner can't name a subject either.
8. **ui/case:** `before: null` added to three typed fixtures (docket-word, docket-sent-messages, office-apart). No screen changed.

## Older cases, by reading
None turns. No case compares a whole `told` or a whole `late`; `said-each-way` and `outcome-stated` give no `borne_out`; `family` expects `late_unsure` of a disclosure without `stated`, as before; the refusals `not_named_in_case` in docket and docket-inbox are of editions that name somebody. test/say.test.ts: `docket_owes` got `entry`.

## Acts of the new cases, held against their ops (by reading)
| Case | Act | Refusals read | Why it passes |
|---|---|---|---|
| borne-out-owed | `place_entry` of a disclosure | docket-signing prepare.ts:169 `nothing_owed`; :576 `words_accuse`; `ofTheOwners` `says` | made only while that key is given and owed; the words accuse nobody; no document |
| | the same, refused | prepare.ts:169 | asked before any entry stands: `nothing_owed` is expected |
| | `place_entry` of a taking back | public-docket judge.ts:153 `entry_final` | each target is a disclosure, not final, not taken back yet |
| | second edition | world's `publish`, as owed.cases uses it | it is the newest |
| | a row taken out, `rebuild(null)` | as family.cases and owed.cases do | `placed` keeps entry 2 as a disclosure, `answered` lacks it: `#answersUnsaid` |
| listed-otherwise | `file_to_docket` | `letterFiled`, as it stands | the person is named in the case |
| | `place_entry` of the filing | prepare.ts `isToPlace` | never listed, or its entry taken back, or restated to be public |
| | `restate_filing` by ann | docket acts.ts: `unmoved`, `kind_fixed`, `owner_decides`; judge.ts `dayRefused` | `seen` is read just before; same kind, case and sender, so it is still owed; the day is the edition's own; fields are those of `letterFiled`, `copy: null` |
| names-nobody | `file_to_docket` | judge.ts `fromRefused`, `dayRefused`; filing.ts arrival | each files a letter of its own, received today; the edition has no office, no determination, no person |
| | `judgeOutline` | judge.ts `saidRefused` | no document, as filing.cases does |
