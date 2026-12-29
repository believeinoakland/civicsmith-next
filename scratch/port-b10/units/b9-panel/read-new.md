# c2f6fd00f read blind: the assistant's panel since b6b4af2a2 (`packages/ui/ai/src`)

"Shown" means that `probe-new/p.ts` beside this file gave it (its number in brackets); the rest was read in the code. No suite was run.

## Faults, worst first

**G1. What Civicsmith states is read once and then stays, under the words "as it reads now".** `stated.ts:61-71, 76-79`.
- For: a panel left open over an answer. Only `readDetermination` is `refreshed`; `readNormAnswers`, `readEvent`, `readEntity` and `readNorm` are not (shown, 2). The shell asks again every 45 seconds only what is `live` (`ui/shell/src/instance.ts`, `refresh`), and keeps the rest for as long as it is drawn. A document is laid or removed by somebody else and the outcome turns from "Followed" to undetermined: the determination may be asked again, its outcome isn't. "Followed" stands until the reader takes some act or opens the page anew.
- Breaks: contract, "what Civicsmith itself states …, as that reads then"; `screen.assistant.states-says`; rule 31; `mc3h9x`, `e2accy`.
- Mend: `refreshed` around at least `readNormAnswers` and `readEvent` in `partsOf`. If the cost is too high (up to 10 determinations an answer), refresh those of the newest turn, and don't say "now" of the others.

**G2. Two tabs side by side: what was asked can be wiped from the device, and in the interview that is what was answered.** `keeper.ts:245-247`, 265, 270.
- For: tab 2 has read `runProgress` with its mark; before its `readRun` comes back tab 1 keeps the answer and tells `answerTaken`, which deletes what was asked. Tab 2 reads `asked: null`, doesn't know that the device has the mark (`isHeld` looks at its own memory alone), and `keep` puts its copy, with `asked: null`, over the good one. Shown (5). The window is short, but both tabs ask at the same rhythm, and nothing brings it back: the program's copy is gone.
- Breaks: contract, "What was said is kept on the member's own device"; rule 30, since `wordsAsked` then gives nothing for that turn and the AI asks again what was answered.
- Mend: what was asked doesn't change while a run stands, so keep the last `asked` that wasn't `null` when a run is read anew; and where it is `null` as an answer is taken, read the device first and never put over a copy that has it.

**G3. A standing question that was closed is said to have given no answer, though it gave many.** `conversation.ts:416, 431`.
- For: such a run is closed with `why: "stopped"` (`slice/assistant/src/standing.ts:249`), or by its credential or a refusal, and never `finished`. Where nothing waits and this device keeps none of its answers (the member's other device took them, or the 30 days are over here), the panel says "It ended without giving an answer." Shown (1). On the device that took them all is right.
- Breaks: rule 28, "never where the work gave none", turned round; the table's row "Ended, nothing waits, not on this device". It is what F6's mend brought.
- Mend: nothing in `RunShown` tells a standing question's run once its words are gone. So for an end outside `ANSWERED` with no mark, nothing asked and nothing kept, use words true of both: that it was stopped or refused, and that whatever it answered before is on the device where it was read. Or have `RunShown` say that a run reads for a standing question.

**G4. In a second tab the answers of a standing question that the first tab took never show, and nothing says so.** `keeper.ts:182-201, 246-249`.
- For: the run goes on and is followed in both tabs. Tab 1 takes a reading; tab 2 gets no mark, and reads the device again only once a run has ended. Shown (4): after 40 minutes the device has it, tab 2 holds none, and shows only that the run is between readings. It isn't given back in a conversation begun in tab 2 either.
- Breaks: rule 28; contract, "An answer is shown once Civicsmith's check has let it through". F9 is mended for every run but these.
- Mend: read the device again whenever a followed standing question's run is found to have nothing to take after having worked or had a mark, or simply with each `#findWork` while such a run is followed.

**G5. "Undetermined" stands without its reason, and not as the one component.** `stated.ts:165-166, 188`.
- For: every rule that reads `undetermined`, and every rule of a determination whose standing is. What is drawn is one bold word, by `strong(said(…))`; shown (7). The reasons are in hand: `standing.because`, and in `readNormAnswers` how each question reads, whose codes have "because …" words (`rule-questions`).
- Breaks: `k5yf9r` ("a mandatory 'because…' line"), `j3jp1x` (one component, `undetermined` of `ui/shell`), `c4nwjv` ("what is missing is named"). The owed page puts off the whole sentences, and doesn't say that the reason is missing.
- Mend: `undetermined(because)` with the codes above. "All outcomes look alike" holds for followed and not followed; undetermined has its own look by canon.

**G6. An answer in the interview is given back twice once a run failed on it.** `conversation.ts:210-216`, `asking.ts:231-234`.
- For: A1 is sent, that run is stopped or refused and brings no question; "Help me tell what happened" goes on with Q1, A1. The new run's `before` ends in A1 as well, so both turns give it. Shown (3): `Q1, A1, A1, Q2`. Each further failure adds one. It also shows twice as what the member said, counts in "goes along", and takes room from what is older.
- Breaks: `7z23py` and the quote's count of what goes along (`fystn8`); rule 30 counts on one turn for one answer.
- Mend: in `wordsAsked`, or in `saidBefore`, leave out an interview's last words where the turn before it in the same interview has the same last words and brought no question.

**G7. The day of the act can be the wrong one.** `stated.ts:109-114`.
- For: an event held as an instant, which `substrate/time` keeps as `{ value: "2026-03-11T04:30:00", precision: "second", zone: "UTC" }` (`src/dates.ts:20`). A meeting on the evening of 10 March in Oakland is shown as 11 March (shown, 7), beside an outcome that `norm-answers` worked out for 10 March, "a day of the zone of the list's place".
- Breaks: `exh7c2` (held with its zone); "Civicsmith states this from the documents": the day stated isn't the act's.
- Mend: as `dayOf` in `ui/projects/src/dashboard.ts:166` does: one held in UTC is of the day in the team's zone (`OPS.teamZone` is there); with no zone known, none.

**G8. With more than ten determinations, what is cut is told wrongly.** `stated.ts:94-99, 104`.
- For: the first ten hidden from the reader and two more that they see: nothing is shown at all, and nothing says so (shown, 8). For one seen among the ten and the rest hidden: "There are more than these", which tells of the hidden ones.
- Breaks: rule 28, "a list that is cut says so"; `m3nb22` and rule 31, "with no word of it".
- Mend: go on past the hidden ones until ten are seen, and say "more" only for one that was read and is seen.

**G9. Small.**
- `keeper.ts:275, 288-293`: where the device couldn't be read at first and then keeps an answer, `kept` becomes that one alone, is no more `null`, and is taken for all there is. The older answers are missing for the visit (shown, 6: two on the device, one held), and of a followed run without an answer it is said that it is gone. Read the device again before the first is added to `null`.
- `stated.ts:178-185`: with `reads: null` for a reason such as `no_list`, `withheld: true` is not told; it is told only beside an outcome.
- `conversation.ts:91, 401, 686`: a turn's key changes from its run to its mark as the answer is kept, so "What it searched…" and "How much it did…", if open, fold shut at that moment, and the keyboard's focus in them goes to the top of the page. Older than this change. Name the folds by the run, with the mark only where one run has several answers.
- `docs/engineering/slices/port/ui-drawings.md`, "the provider is down": still "to an account of whoever pays already", against the line above it and the code ("the member's own accounts alone"). It becomes true with the known change of `moveAt`; until then one of the two is false.

## F1 to F12

| | Truly mended |
|---|---|
| F1 wait first, then switch | yes: the member's own accounts alone, whoever pays now. Those of who already pays are still to be listed (known) |
| F2 the interview's earlier answers | yes, and drawn; but given twice after a failed run (G6), and lost with G2 |
| F3 a reading that gave nothing | yes: every mark is taken |
| F4 last answers of a closed standing question | yes, also under a hold (asked once) |
| F5 receipt beside the next "Start" | yes: `nth`, and `since` for a wait |
| F6 work that never answered | yes for ordinary work; for a closed standing question it now says something false (G3) |
| F7 a provider's own limit | yes, before, while it waits, and at the end |
| F8 agreeing and being told as a refusal; told twice | yes |
| F9 a second tab says "another device" | yes for work that ended; not for a standing question that goes on (G4) |
| F10 older work that goes on | yes, page by page |
| F11 which account serves can't be read | yes |
| F12 small | yes, all four (the last is moot: the payer is no longer worked out from cost lines) |

N1 to N5 are answered too.

## Found right

- No money moves unasked: another payer is agreed to by a press with what it adds, each question begins with nobody agreed to, and waiting first lists only what the program takes without asking.
- One account is named, by `StoppedBy`; a hidden payer is "an account that isn't named here", nobody is listed for it, and no limit of it is taken for the provider's.
- The device has an answer before `answerTaken`; a failed telling is told again and nothing is shown twice; a shared device keeps and says nothing.
- `outcome`, `determined` and `disagrees` are drawn nowhere. Unread and refused are told from none; a rule with no list has no outcome, with why; one whose act is hidden reads "withheld". Each statement stands under its own determination, also when the turns change order. Nothing of it is kept with the answer.
- An unread or unreached answer isn't said to be gone.

## account.md, opened only after the above stood

- 1, 2, 5, 6, 8 to 11 and 13 hold. 3 holds but for G6. 4 holds.
- 7 doesn't hold for a standing question: "goes by how it ended" is what makes G3.
- 12 holds in what it takes from whom, and in having no mark beside the act. "A day is shown only where it is a whole day" isn't what the code does: an instant is cut to its first ten characters (G7). Its cost counts the looks once, and that they are made once is G1. That undetermined has no reason is not said there (G5).

END OF READING
