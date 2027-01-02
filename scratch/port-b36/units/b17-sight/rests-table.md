# What a calculation, table, set, draw or target can hold or name

Drawn up from the packages beneath (`datasets/src/{resting,sets,drawing,datasets,said,ingest}.ts`, `money/src/{facts,standing,figures,period,alike}.ts`, `time/src/{events,dated-facts}.ts`, `obligations/src/held.ts`, `norms/src/{reads,norms}.ts`, `organisations/src/lines.ts`, `people/src/{identity,people}.ts`, `kernel/record`), and then held against `limitsUnder`. "Sight": decides who sees the calculation. "Figure": may move what counts.

## What it names by a form of its own (closed types)

| Thing | Its limits stand in | Leads on to | Moves | In `limitsUnder` |
| --- | --- | --- | --- | --- |
| A project it was made in | the project's hiding | nothing | sight | yes, of every calculation, table, set and draw |
| Input: money facts | the source of each | see MNY; what each adjusts; other states; whatever acts say of them | both | `moneyUnder` |
| Input: a table | each declaration's document and project | how settled its data is said to be; the other declarations of its vintage; not its crosswalks (seen without them) | both | `papersOfTable`, and `Beneath` |
| Input: a frozen table of acts | its events, and any one statement of each thing told | events, documents, powers (DUT) | sight (it has no vintage) | `Beneath` by `countedThrough`, each id taken apart |
| Input: a set | every id, and a freezing's project | any id at all | sight | the same |
| Input: a draw | what it is drawn from, its project, testimony and exhibits of each visit | documents | sight (a visit moves its fingerprint, for all alike) | the same, as they stand now |
| Input: a calculation | all that one rests on | all rows of this table | sight | `Beneath`, then CALC |
| Input: a cited figure | its document | that document's own dates | both | named as it was made |
| Threshold: a value | its document | nothing | sight | yes |
| Threshold: a norm | the norm's restriction; its text; what its target cites | documents | sight | yes |
| Target: what makes it bind | any one statement of each value: events, documents, norms | EVT, STD | sight | **now by its own ids** (before, by the documents that its maker saw, so a restricted norm that incorporates or adopts, with an open text, was missed) |
| Other states and `saidIn` as judged | their documents | | sight | named as it was made, and by `moneyUnder` |
| A workbook's file and bindings, withdrawn ones too | documents, tables | | sight (its figures aren't judged so) | named as it is bound |

A new form of input, of a threshold or of a fact's source doesn't compile in `documents.ts`, whose names all of this goes by.

## Kinds of id (one table in `limitsUnder`, whole by its type)

| Kind | Seen by | Row |
| --- | --- | --- |
| document, and any other bundle (STD among them) | its own restriction | `limitedTo` |
| CALC | project, target, threshold | followed |
| MNY | its document, or a declaration of its table with each crosswalk that this is read through; what it concerns (EVT, LIN, ENT) tells two apart; its own standing, and its table's | followed |
| EVT | any one attestation, by its documents | followed; **now one whose when is stale too**: a set is seen by it, and it gave no limits |
| DUT | norms, documents, clause's document, money facts of every version. A proceeding as its matter is an entity | followed |
| LIN | its document and events | followed (`lineSeenBy`) |
| ENT, MSR, REL | nothing hides an entity; the two others are no rows of the record | no limits |
| NRF, NBF (facts about norms and what binds) | passages, events, norms; no reader tells which | `untold` |
| PAR, IDC, PFA, THEME, CASE, MATTER, and every slice's row | their packages alone; no reader tells which | in no contract beneath: `untold` by default |

`untold`: where everybody sees it, or nobody any more, it tells no two readers apart, and all goes on. Otherwise the answer is `null`: no mark is made, and none is said to concern everybody.

**Why an `untold` id moves no figure:** it can stand only in a frozen set or a thing drawn from one. `rowsCounted` gives the evaluator the ids alone, which never change, and `judgeFigures` tells nothing of a set or a draw. Money and tables name none of these kinds (`FactSource`, `concerns`: EVT, LIN, ENT).

**What is no source:** crosswalks of an input table; entities' names; a fact's period (read from the profiles and the team, for all alike); dates by which states are ordered, which are each document's own; a declared tie, which no fact, set or line reader answers.

**How a kind can't be forgotten:** the table's type takes every `IdKind` that a contract of datasets, entities, money, norm-binding, norms, obligations, policies or time gives. Tried by taking NBF and MSR out: it didn't compile. A kind of a package that this one doesn't import can't be required by a type here without closing the list in `kernel/record`, which would make every package build anew; so it is `untold` by default, which is silence and never a leak.
