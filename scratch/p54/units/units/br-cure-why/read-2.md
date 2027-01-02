# br-cure-why: second reading. Head 487ed4310a
Read: 2573e7680f, 4bb0687345, 5ce99eb3b3, 0179858bf0, 0e8b59e1a6, with the code they touch.

## My table (drawn before read-1.md)
| Answer | Owner, sees all | Owner who doesn't see a paper, project, person or the act | Member who withdrew an event that a hidden paper holds | Other member | Public |
|---|---|---|---|---|---|
| `holds`, `out` of `outcomesCarried` | exact | cure, harm or letter unseen: the outcome isn't listed | `false`, `event_withdrawn` or `not_the_office`, alike with and without the paper | as the owner | - |
| refusal of `carryOutcome` | exact | `..._unknown` | `nothing_to_carry`, alike | place first | - |
| which outcomes are listed, by whom carried and when | all | those seen | **told of one carried since the withdrawal: mended** | those seen | - |
| `outcome_left_out` | exact | neutral for `OF_THE_WHOLE`; nothing where the letter is unseen | as above | never | - |
| `undoing_not_vouched` | exact | an outcome whose letter is unseen isn't stated to them, so no line | - | never | - |
| what the case states | exact | `unseen` | **tells; left, below** | never | what is signed |

## Found and mended
1. **Weight 2-3.** Bo withdraws the event by which the letter is the office's own; Ann, who sees a hidden paper that holds it, carries the cure after that. Bo was refused the same and yet read "carried by Ann", later than his withdrawal: that told of the paper. Such an outcome isn't told to him now (`isCarriedSince`, success-records outcomes.ts), as breach-effects does with a cure linked since (`tellsRecord`). The same for the act's and the later act's event, by `toldBefore`. `undoingOf` of breach-effects gives `shownIn` for it: one added field; only success-records uses that item.
   Corner left: once the hidden paper's own attestation is withdrawn too, the outcome is listed to him, as one that holds no more.
2. ui/matter draws `out` (Port B's agreement): the cause, its document, once; the way back stays.

## Held against the code, and right
- `madeOn`: only readings that no other is before; the first whose words give that day alone. Following "read the day from the line that gives it and no other day, end the link, link anew" brings the outcome in, for a letter whose first line gives two days as well.
- `OF_THE_WHOLE`: complete. The rule's own sentence in the case is told to everybody alike.
- `undoing_not_vouched`: its three conditions are exactly those of `refusalsOf` (intake/review) for a release, which is team-wide, so no hidden vouching is told of.
- What is said of an office: a letter out of use, doubted or withdrawn reads `not_the_office` or `passage_gone`; removed for good `over`, with `removed`; a letter of a month alone `day_not_whole`; an act of a month counts to that month's last day (`not_later`).
- "There you can bring it back": whoever is told of a withdrawn event saw it, and `bringEventBack` is open to them.

## Not mended: read-1's "left open"
Not small: notice-case-tells.md has the text, NOT raised: an open notice on slice/success-records stands in the way of the unit's own landing, so that is the coordinator's to weigh. Older than this unit.

## Tests, each by `pnpm -w once`
ui/matter case-leaves-out passed. success-records withdrawn-since failed once by my case: I had made a paper of another project hold the ACT's event, and by such a paper the rule doesn't read as broken. Rewritten for the letter's event, where it does matter, and passed. breach-effects undoing (case changed for `shownIn`) passed. The branches of `isCarriedSince` for the act's events have no case: they reach only a reader from whom a paper that counts in the project is kept.
No suite. Types of the three packages, biome, parse.mjs, package-keys clean.

## Read by nobody but me
487ed4310a: outcomes.ts `isCarriedSince`; above.ts and contract.ts `shownIn`; carrying.ts `whyInNoCase`; three case files and given.ts.
