# Piece 3, builder B, read by the first reader, 2 January 2027
SOUND as mended in 540885cc40. W weighs.

| # | Where | Finding | Outcome |
|---|---|---|---|
| 1 W | picks.ts, searched.ts | **The keyboard was lost, and the fold closed, at most presses.** The shell's `press` names a button by its words too (`given.ts`, `press`), so "the same key" keeps nothing: the focus goes to what stands in the same row, if that row stays. It didn't: "Put it back" stood behind the papers' links, so the focus went to a paper's link; after "They don't differ" and "Only this one" it could go to the page's start. And where a label, or a sentence to be read with it, went with the pick, the whole sentence moved one level in the page: its fold was made anew, closed. Cases drew without papers and saw none of it. | mended; case |
| 2 W | searched.ts, `numberLeftOut` | After "Only this one" a condition shared by both contracts was folded away inside "Left out by you: 1204", though the sentence that stands still needs it. | mended: behind the line, in sight; case |
| 3 W | picked-screens.ts, left-as.ts `guarded` | "doesn't go along with your next question" was untrue of a line that may change what another one says: finding 9 sends its words along behind that one. | mended: a sentence of its own; case |
| 4 W | picked-screens.ts `as-left-all`, picks.ts `howFarLeft` | One pick turned "The AI found a sentence for each part. It may have missed one." into a flat "there is a sentence for each part", even by putting a sentence in. A whole that nobody proved. | mended: the caution stays; a sentence put in alone leaves the line as it came |
| 5 W | searched.ts, `putIn` | A sentence put in stood last without a word, right under the last contract's sentences: it read as being of that contract, and nothing in sight said that the member put it there. | mended: "Put with the answer by you:" |
| 6 W | keeper.ts `#take` | Picks made here while the device failed went without a word where another tab had kept the answer with its own; a later pick whose writing failed too; and one on another answer, made during that write, was dropped. | mended: told by `notPicked`, and nothing of another answer is touched; case for the first |
| 7 | keeper.ts `#readKept` | Another tab's pick left an estimate standing here which would send what was left out. Also one asked for while a pick was being written. | mended; case |
| 8 | picks.ts `partsShown` | "It's answered here" moved the part to the end, and with two open parts the keyboard landed on the other one. | mended: it stays at its place |
| 9 | picks.ts `twoAmountsShown` | After "They do differ" nothing said any more which other sentence was meant. | mended: the old line stands in its fold, as with the AI's label |
| 10 | picked-screens.ts | "Show the others again" inside the line of the one left out meant the wrong ones; "as they came" was untrue where one of them was left out by itself; "You left out every sentence" was untrue while those named at first stand. | mended |
| 11 | ui/ai/CLAUDE.md | `adjusted.ts` listed twice after the merge. | mended |

**Looked at and sound:** a pick is found by words and place, never by number, and can't come onto another line (two sentences of one answer never have the same words); every line is drawn once; a proved clash stays in sight; no count comes; 30 days and signing out as the answer itself; an older tab keeps the picks; nothing left out goes along but a guard (3). CSS: none of the three shapes stands on another screen (every `small`, `note` and `passage` around a fold in the repository was listed; only `ui/subjects/edition-says.ts` has a fold right in a `note`, which the rules don't meet). avoid.py: clean. No case of edge/words, ui/assets or a package that embeds the panel was found that becomes untrue.

**Drawn by hand, as a hurried member reads it**
- *One line replaced.* "Press a sentence, or a line beneath it, to change it." / Sentence 1, new price, its paper / "The AI says that the sentence above replaces this:" / old price / "Read this with sentence 1:" / condition. Pressing the new price: "Picked by AI", "Leave it out". Then: "Left out by you", open, with the price, its paper, the old one and the condition, and "Put it back" with the keyboard at it. Good.
- *Two headings and one put in.* bold "1204 stands in these sentences or in their papers' titles:" / its sentences / the same for 1377 / "Put with the answer by you:" / the sentence. Before mend 5 that one read as 1377's.

**Not mended, for the coordinator**
- a) *A condition left out* (`with`, not "comes next"): the next question then takes "The price is $90,000." along without "Only if inspected.". The paper covers only `next_shown` (finding 9) and dropped its own "You left out a line that belongs with this" (finding 13). On the screen the gap stays in sight. I would leave it: it is the member's word, and the button says so.
- b) "Press a sentence, or a line beneath it": only some lines beneath can be pressed ("Read sentence 3 with this." can't). The paper's own words, left for the outsider who reads them.
- c) Several lines left out have one name each, "Left out by you", and a number only where another sentence speaks of them. The paper's ruling; worth a look with a screen reader.
- d) "You said that these differ." doesn't name the other sentence until it is opened. The paper's words.
- e) An older tab sends along what was left out until it is reloaded. The paper took that.
- On pieces 2 and 3A: nothing found.

Runs: picks-stay.test.ts once, 4 passed. Nothing else.
