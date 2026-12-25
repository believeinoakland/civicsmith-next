# p16-instance-lists: the deadline rules and the kinds of proceeding that the places chosen give

`kernel/instance` has two looks more, `deadlineRules` (`deadline_rules`) and `proceedingKinds` (`proceeding_kinds`), each for a member's session and taking nothing. No item that stood has changed.

## Met

- `kernel/instance`: `p14-subjects-2.md`, "a read of the deadline rules and of the kinds of proceeding that the chosen places give, with their words and citations"; notice `n7j9tkp30`. The lists of `ui/subjects` are still to be built on it ("Must act").

## Must act

- `kernel/instance` `deadlineRules`, `DeadlineRule`, `RuleAppliesTo`, `RuleFact` -> `ui/subjects`: in How this date was worked out (`due-rule` in `src/due-date.ts`) the member chooses the rule from the list of `deadline_rules` in place of typing its key, and the `rule` of the one chosen is sent to `propose_deadline`. Each choice shows `label` where there is one, `time` with `direction` and `countedFrom` ("10 days, every day counts, after it is received"; for `third_party` the office named), `onlyOn` where it is given, what it applies to (`label` of an `action_kind`, never its `kind`; the word of `claim` for a claim), whom it binds, `citation`, and `changes` with its day and citation. What it rests on (`bases`) stands behind the information mark. A fact named in `withheld` reads "undetermined", with the word of its code and that the team's places differ on it; a `null` that `withheld` doesn't name reads as not said. No `places` is said as "your team has chosen no place" with the way to Places and offices, and places with no `rules` as their giving none; the other three bases of a date stay open in both cases. The words of every code are in the vocabulary `instance` of `edge/words`.
- `kernel/instance` `proceedingKinds`, `ProceedingKind` -> `ui/subjects`: in Proceeding, `KINDS` in `src/proceeding-forms.ts` goes, and the kind is chosen from the list of `proceeding_kinds`: each shows `label` and the word of `forum`, with `bases` behind the information mark, and its `kind` is sent to `register_proceeding`. One with `differs` is not offered; it is said by its `kind`, there being no agreed name, that the team's places differ on it. No `places`, and places with no `kinds`, are told apart as above.
- `kernel/instance` * -> none: nothing else has changed.
