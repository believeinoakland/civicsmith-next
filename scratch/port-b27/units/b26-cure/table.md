# What each thing read says once its event was withdrawn
**Since 9663af6591, in column (b):** to whoever was told before, a cure reads `event_withdrawn` and stands no more, and a harm's part reads `undetermined` with `event_withdrawn`; whether all was put right is `not_addressed` or `undetermined`. To whoever wasn't told before, both are as none, as the rows below have it. `mayTell`, and so escalations and plans, is unchanged.

(b) = could see the event, sees nothing of it now (`eventWithdrawn` answers them). "Hidden" = a paper that (b) can't see still holds the event; "none" = nothing does.

| Read | (a) never saw the event | (b) withdrew it, or saw only what was withdrawn: hidden and none alike | before the mend, (b): hidden / none | (c) sees it by another paper |
|---|---|---|---|---|
| A cure of an act, or by a later act, whose event was withdrawn: `cureOf`, `curedBy`, `cures` | as none, before and after | as none (`cure_unknown`); the determination's page says that something is withheld | no cure at all / told, standing no more | judged by all held, as before |
| A cure by the office's own paper, where the event that tells whose it is was withdrawn | by all held | there; `not_the_office`, nothing withheld | stood, where a row names that paper and a hidden one / `not_the_office` | by all held |
| A harm: `consequenceOf`, `consequencesOf` | as none | as none; all of it put right reads `undetermined` | no harm at all / `undetermined` | as before |
| What settles a breach: `breachEnded` | for the norms the escalation tells them of: none | the same: none is told | told untold / told whole | as before |
| `mayTell` of `determinationSight`: escalations, plans | no, before and after | no: `breach` null, nothing pursued, withheld; no ending, no reopening | no / yes | as before |
| `causesSaid` of a determination | none | none | none / each | as before |
| Linking a cure, recording or revising a harm | refused as of a norm they aren't told of | of a withdrawn act `not_a_breach`; by a withdrawn later act `not_compliant` | the same / went on, or otherwise refused | as before |
| A sentence on a duty set running by the event: `occurrenceTexts` | withheld where the record has it | nothing is found; nothing withheld | withheld / nothing | the duty's texts |
| A letter's day of the act: `act_day` | `withheld` | `undetermined`, nothing withheld | `withheld` / `withheld` | the day; `not_for_all` in a letter whose readers can't all see that paper |
| A letter's dates counted from the event | `withheld` | `undetermined`, also where a hidden paper says that it was canceled | left out where canceled, else `withheld` / `withheld` | the day, or as above |
| A letter's body of an office, by a line that the event bounds | `withheld` | `undetermined`, also where a hidden paper ends the line | left out where ended, else `withheld` / `withheld` | as before |
| `outcomeStands`, `undoingOf`, `cure_told` | for packages, by all held, to no member: unchanged | | | |

Said of the office: never that it did or didn't cure. By cases, hidden and none: a cure, a harm, the office's own paper, a duty's sentence, the day of an act. By reading alone: `causesSaid`, escalations, plans, a letter's dates and body, columns (a) and (c).
