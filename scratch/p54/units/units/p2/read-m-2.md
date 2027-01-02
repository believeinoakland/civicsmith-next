# P2, unit m read a second time: 28a4dc2e4d, 661efd2b5e, efa53b2f57
**No test was run.** The first two tables were drawn from the code before read-m.md's own were opened. Mended in one commit, eb10d5168a, **read by nobody but its writer**; 5f4c1462a4 itself takes origin/main in (documents alone).

## Found
| Weight | What | Done |
|---|---|---|
| **3** | Whoever placed the hold still counted as somebody who would notice where they were a member 30 days before, left after that, and were brought back a day before the asking: 661efd2b5e closed only the one who was away on that very day. One administrator with a second account could bring them back by a link for a new password, and nobody else was told | `isTeamTold` asks `lastDeparture` too (a reader of kernel/members that stood); app/plane gives it |
| 4 | The founder "administered since joining" where the record has no event, though they may have stepped down and been added anew; the contract says `null` where the record doesn't tell | the reader takes the last of `claimed` and `administrator_added`. In a reduced copy put back nobody counts, and every member is told |
| 4 | The contract said that a told file stands by its time and its stops alone. It also reads `over` once another was asked for of the same hold | said in the contract. Kept so: read as going on, it would take a member's one stop while the other goes on. *They can so tell that another was asked for, before it is agreed to* |
| 4 | Not said to Bob: whoever is behind both acts can ask again until each member's one stop is used | body.md 5a, the owed page |
Nothing of weight 1 or 2.

## 1. The names
How a name is given: `opRef("...")` makes a reference out of any text. Its type comes from the key beside it (`Pick<typeof owner, "key">`), so arguments and answers are held by the type check, and the name by nothing but one case in each package's tests (`misnamed`: "each op is asked for by its own name").
Held by a script (names/ops.mjs, ops.out): each `opRef` of every ui package against the op that its owner's contract exports under that key: 1657 right, none wrong; 3 of ui/subjects, renamed on the way in, by hand: right. Each of P2's is provided in start.ts.
| No type check holds | Of P2 | Looked at |
|---|---|---|
| names of ops and reads | the eleven new of ui/action, `read_calculation`, `litigation_holds` | right; the two mended were the only wrong ones |
| kinds of item, as text | ui/action actions-needs.ts, ui/home home-areas.ts, acts.ts (`packet_small_count`) | each is declared (names/kinds.mjs, 132 kinds) |
| kinds of thing | `opens` of Litigation hold, `holdOf`, `NOUNS`: `litigation_hold`, `locked_copies_taking`, `own_lawyers_file`, `lawyers_file` | each is a subject that items.ts writes |
| how an id begins | `LHOLD-`, `LTAKE-`, `ACTN-`, `CASE-`, `held-copies.` (`drawnAct`) | right |
| doors and their fields | `lawyers_file` `{taking, part}`, `my_lawyers_file` `{file, part}` | as `FIELDS` of app/plane src/door.ts |
| addresses | `/app/litigation-hold` in app/plane src/file-refused.ts, `brief-counsel` in ui/home | right |
| refusal and reading codes, as text | `hold_in_place`, `not_a_cure`, `not_the_office`, `order_untold`, `breach_withheld`, `event_withdrawn`, `act_gone`, `handing_unsaid` | each is written by its owner |
Of every literal in the five packages (names/literals.mjs), what stands nowhere beneath is a field's or a panel's own name, or an item of ui/feed.
An item whose act stands in no table of ui/home leads by its name to the page of its thing; `lawyers_file` has both noun and page.

## 2. The stop
| The caller | Takes the told file's id | The taking's own id | Learns |
|---|---|---|---|
| told as every member, no stop yet; before or after the 24 hours, suspended or released too | stopped | `taking_unknown`; where they see the hold `not_yours_to_stop` | that it was stopped |
| the same, the 7 days over, stopped, or another asked for since | `taking_over` | the same | as their item has it |
| told, had stopped one of this hold, in any part | `stopped_once` | the same | that both are for one dispute |
| the same, of another hold | stopped | the same | nothing of the first |
| has a part | `told_file_unknown`, an empty list | stopped, as often as needed | the steps, as ever |
| not told, or no more; can't see the hold or can | `told_file_unknown`, as for any text | as above | nothing |
| an AI, a call with no session, one who is away | not admitted, `not_a_session` | the same | nothing |
- **Used up by somebody else?** No: it is counted by the caller's own row. Two at one instant: the second is `taking_over` and writes nothing, so keeps theirs. An asking made again and again can draw them out one by one (above).
- **Got round?** Only by getting a part, as designed. A new hold gives a new stop, and copies from its own day on alone.
- **The name:** `deed.by_actor`, in the record and in a team's copy. Told by `copies_stopped` to who has a part; the others read only that it was stopped. The act says so before it is pressed.
- The answer, the item and its key have the agreement's id and no other; no value names the hold, the two or the reason.

## 3. Who counts
| | So |
|---|---|
| a team under 30 days old at the asking | nobody counts, the founder neither: every member is told, for the whole of that taking |
| an administrator who placed the hold | counts once; with the other of the two alone, every member is told |
| placed it, administers no more | counts as a member |
| placed it, left and came back since | doesn't count (mended) |
| a copy put back whole | as before; one agreed to already is `over`, its lock gone; stops made stay counted |
| a reduced copy put back | no events: nobody counts until 30 days after they are recorded anew |

## The cases, by hand
| Act | Line read | Why it passes |
|---|---|---|
| team-told 2: both askings by ann | `askRefused`, `taking_under_way` (acts.ts) | placed by her, eve is left to agree; the first is `stopped` by the second |
| both agreements by eve | `agreeRun` | administers, didn't ask, lock drawn, reads `asked` |
| `toldFiles` by bo, eve | `toldTo` | ann and eve alone count: told; eve has a part: an empty list |
| stop by bo with the taking's id; by eve | `stopToldRun` | `told_file_unknown`, both |
| stop by bo | the same | `agreed`, no stop of his account's: written; the answer has neither hold, taking, ann nor eve |
| stop by cy of the first; bo of the second; cy of the second | the same | `taking_over` is asked before `stopped_once`; then `stopped_once`; then written |
| eve's `copies_stopped` | `told`, items.ts | one step, `{ by: "bo" }` |
| own-file 2 | `oneTaking`, hold-taking.ts | all three read and empty: gone; ownFiles still waited for: not yet; on the page of every hold none of the three sections |
| hold-taking, all | the same | `toldFiles` isn't given, and the taking is found before it is waited for |

## Checked
Types: kernel/members, slice/held-copies, app/plane, ui/action (tc-m3.out): none failed. Biome, Node's reader, 89 key lists after origin/main was taken in.

## Left
1. A fresh reader for eb10d5168a. 2. first.txt, then one `pnpm check` for each package due.
