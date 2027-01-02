# br-cure-why: design
Base b429c7dc6c. Where a reason is found: slice/success-records (`why-out.ts`, new). Who words it: edge/words `case-checks`. Who shows it: ui/case (draft's page, Publish). Port B draws it in ui/matter from `OutcomeCarried.out`.

## Every cause for which an outcome is left out (read in for-cases.ts, outcomes.ts, undone.ts, breach-effects cures.ts/undoing.ts, case-checks settling.ts/notices.ts)
"B" = told beside the outcome before any draft too (`OutcomeCarried.out`), "C" = only a composed case can tell.

| Cause in the code | Code | B/C | What the member does, and where |
|---|---|---|---|
| its words were expunged (`carriedAs`) | words_removed | B | carry again in new words; act |
| a success replaced | newer_success | B | carry the newer |
| a success that only the team's own acts show (`ownActRefused`) | own_acts_alone | B | show it by something else |
| the cure was ended | cure_ended | B | take it back; act |
| cure/harm: the rule no longer reads not followed | breach_no_more | B | look at the act |
| cure: later act doesn't read followed on every broken part | later_act_otherwise | B | later act |
| cure: dates don't show the order any more | order_untold | B | read the days; act |
| document no more told as the office's own | not_the_office | B | record whose it is |
| passage unreadable, changed, or not what was linked | passage_gone | B | link anew; act |
| a harm's record replaced / its statement replaced | harm_replaced, statement_replaced | B | carry the newer; act |
| anything else for which it holds no more | over | B | - |
| rule not chosen, breach / later act | rule_not_chosen, later_not_chosen | C | put the rule in; draft |
| rule chosen, case doesn't state it broken / followed / on all parts | breach_unstated, later_unstated, later_in_part | C | at the rule; act |
| the whole document was linked | marked_whole | B | link the words; act |
| document's day not to be told / no whole day / passage too long / words not the day alone | day_untold, day_not_whole, day_line_long, day_not_in_line | B | read the day from the line that gives it, link anew |
| words or day's words read by a machine, unchecked | words_unchecked | B | check them; document |
| passage longer than a case gives | words_too_long | B | link a shorter one |
| the act's day untold; the document's day not after it | act_day_untold, not_later | B, C | days of the act |
| the document may not go (limited, out of use, no copy, unnamed unconfirmed, deleted for cause, passages only) | cannot_go + `cannotGo` | C | document |
| the copy has no grade | no_grade | C | document |
| what travels doesn't give the words / the day | words_not_in_copy, day_not_in_copy | C | document |
| nothing the case carries shows it | not_carried | C | cite what shows it |
| none of these, or what is behind may not be told | breach_not_stated, in new neutral words: "the case, as it stands, can't state it" | C | - |

Left as they are, each with a notice and words of its own: waits for a finding's publication; what showed it was removed for good; something out of sight (`unseen`, wanted); a copy still being made (wanted).

## Who is told
| | Owner who sees all | Owner who may not see the document or project behind it | Another member | Public |
|---|---|---|---|---|
| that it is left out | yes (the check) | only where they see the outcome (`outcomeSeen`), as today | no: the check is the owners'; but its own `out` where it is B | nothing: no notice is in a signed text |
| why, B | exact | exact where it is of the cure, harm or success as they already read it on Matter (`because`, `ended`, `replacedBy`); else `over` | the same | - |
| why, C, of a rule | that the case states none; what is behind is told at the rule | the same: it is said alike to everybody already; never what is behind | - | - |
| why, C, of the document | exact, with the document | the document is out of sight: no outcome is told at all (`#undoingUnseen`), as today; `whyUncarried` "not_told" reads as the neutral code | - | - |
| act's day (`not_later`, `act_day_untold`) | exact | where part of the act is kept from them: the neutral code | the same | - |

"Something you can't see holds it back" is NOT said: for a rule held back the checks tell "no more, not even that" (`whyUnstated`, `null`). The neutral sentence is true in every such case and tells nothing.

## Days (nwxwey0n8)
`madeOn`: the earliest day as before; where several readings may be of that same day, one whose words give it as a whole day wins. `dayOf` reads the kept reading anew: where it doesn't serve, one of the same document on which the event rests that tells whose it is.
`undoingOf` (above.ts, Port B's) gives the passage of the KEPT reading: two lines there are left to it (left.md). Until then a cure linked before is mended by ending the link and linking anew, which the words say.

## Found by reading against the walk
No code of a case looks at whether a member vouched for a copy (`collected`): the walk's first cause isn't in the code; the second, the day's line, explains it alone.
