# Reading 1 of br-docket-says (025f6a9e05)
Written before account.md, body.md and left.md were opened; the mends were added after.

| # | Weight | Finding | What was done |
|---|---|---|---|
| 1 | 2 | **registers: `origin_changed` named the act of an expunged document, and not which file of the register it was.** The case's half (for-the-case.md) gave that act to every row of the register that a case quotes, so a case quoting January's file would have gone for good, under a standing hold, because March's file was unlawful to hold | No act is told of `origin_changed`; the table `origin_gone` is gone. `removed` keeps its act |
| 2 | 2 | **success-records: `cause_expunged` doesn't say which of a determination's causes went.** A determination keeps every cause ever said of it, so an earlier one, unlawful to hold, would have had a case go for good that states only the later, lawful one. An `act` of `null` doesn't help: `wayOfText` finds the act by id and instant | A cause is named in `gone` only where the feed shows that the determination had no other. Else `gone` is left out, and the text is locked while a hold stands |
| 3 | 2 | **docket-signing: the To-do "couldn't be looked for" went too far.** The reader answers `null` alone as soon as one calculation or one acceptance can't be told, and then keeps back what it knows too, as a calculation that differs. No owner had anything in their queue of that | The To-do stands again where nothing of the rest could be told. None for one thing among the rest, which is what the notice asked |
| 4 | 3 | ui/case: the list "before you sign" showed nothing of `EntryTold.messages`; only the page of the filing did, from a read of its own | One line in `toldOf` |
| 5 | 3 | A response cut from a file that came through the inbox (an archive) has that file's number, and `messagesNaming` by the cut document finds none | `messagesOn` asks by each arrival through the inbox too (`arrivalsToName`). No case of its own: the helpers send no archive |
| 6 | 3 | Elsewhere: `lateDisclosuresOf` of slice/case-checks keeps everything back for one thing | Notice raised on `LateDisclosureCode` |
| 7 | 4 | `causesGone` and `carriedGone` read whole tables; only where something a case states went | left |
| 8 | 4 | `sentToCase` looks through every message that has a number once for each item of a page | left |

## Signed, kept or published before entries said their size
| Where | Entry without `bytes` | Can a size be put there? |
|---|---|---|
| read, checked (`readDocketEntry`, `verifyDocketEntry`), by anybody, and of another team (import-arrivals) | as before: the field may be left out, and the text checked is the text signed | no: nothing writes the text anew |
| public page, public-read | no size said | no |
| prepared, signed, not kept yet | `entry_differs`, prepared again | - |
| kept, goes on (`judge` with its placing) | made without it (`fileTold`) | no |
| `readyEntry` | nothing to hold | no |
| a copy put back (`settleCopy`) | compares the public text, and makes none | no |
A stated size is that of the file that travels, a copy's own where a copy does, and is held to the published file.

## Who is told of a message
`messagesNaming` judges each message and the item itself by the call's own sight, in every place. An owner who may not see the message is told nothing, and the contract says that none found isn't none. A message that comes after the entry was prepared isn't told: nothing is held back by one.

## Who learns of an act
| Field | Read by |
|---|---|
| `ImportChange.act`, `RowMoved.act`, `gone` | packages alone (case-checks; determinations, reevaluation and register-imports read the feeds and not the field). No screen, no op, no AI |

## What is destroyed, once the case's half is joined
| What went, of what a case's text states | Act told | The text, a hold standing |
|---|---|---|
| an imported edition, whole | the last of that edition's own history | unlawful: destroyed. confidential: locked |
| a register's row | its removal's | the same |
| a file's document, of a register | none (finding 1) | locked |
| an outcome's words | the expunging that names that very act | the same as an edition |
| the only cause ever said | of those under a hold | the same |
| one of several causes | not named (finding 2) | locked |
| anything by an order or a demand | none | locked |

## Older cases
Read: docket-signing citations.cases.ts:126, owed.cases.ts:73, 79, 128, 562, family.cases.ts:370, 650; registers evidence.cases.ts:346, 644, kept.cases.ts:304; ui/case docket-contacts.test.ts, docket-word.test.ts. None has to change.
