# Every field in which a machine may send any text, by the types of what it sends (30 December 2026)

Drawn from the types of the seven proposals and the parsers, not from `FREE_WORDS`. "Free": judged by all that the run had read (W: the proposal itself, B: beside it). "Held": to the record, a closed list or a form. "Refused": from a machine. **No field is "none of these"**, but for the texts of an extent, which stand in every row marked `*` (notice n8qqnrppr).

The same table is now the code: `freeWordsOf<Proposal>({...})` of `kernel/work` makes each `FREE_WORDS`, and a text field of the type without its row doesn't compile.

For all: `request` is of the form `work-` and 32 hexadecimal signs (`parseWorkRequestId`) and is put in by the run. Any key not named here is refused by each parser (`keysAre`, `parser`), so the types and what comes in agree.

## substrate/money (`MoneyProposal`)
| Field | |
|---|---|
| fact.figure | held to a form: `parseFigure`, up to 400 characters; words but scale words, currency codes and "about", "to" don't read |
| fact.kind, phase, stage, basis | held to closed lists (`amountRefused`, from a machine) |
| fact.period.period.value, precision, zone | held to a form: a day, a time or EDTF, 64 characters; a zone the runtime knows |
| fact.period.fiscal.label | free W |
| fact.period.fiscal.body | held: looked up, seen |
| fact.period.undetermined.* (why, years) | refused: `readPeriod` takes `period` and `fiscal` alone |
| fact.standing.standing, why | held to closed lists |
| fact.standing.words | free B |
| fact.standing.passage*, fact.passage* | document seen; `within`, `level`, `why` sent beside are dropped |
| inclusion.set, fact | held: looked up |
| inclusion.reason | free B |

## substrate/norm-binding (`NormsProposal`)
| Field | |
|---|---|
| norm.citation, norm.issuer.name | free W |
| norm.kind | held: registered |
| norm.issuer.entity | held: looked up (`areNamesOfThings`) |
| norm.text[]* | document seen |
| norm.project | put in: the run's |
| force.norm, adoption.norm, adoption.act.norm, imposition.norm, imposition.by.norm, relation from/to.norm | held: looked up |
| force.path, imposition.by.path, relation from/to.path | held: a portion of that norm that the call sees |
| force.force | held to a closed list |
| relation.write.kind | held: registered |
| relation.write.effective.date | held: a calendar day |
| relation.write.effective.event, adoption.act.event | held: looked up |
| relation.write.detail (any JSON) | free W |
| relation.write.reason, and why of all five | free B |
| relation.write.proposal | dropped: held as null |
| each cites* | document seen |

## substrate/ties (`ThemeProposal`)
| theme | held: looked up |
|---|---|
| target* | document seen |
| note | free B |

## substrate/analysis-proposals (`AnalysisProposal`)
| types.table | held: looked up |
|---|---|
| recipe, types.columns[], structure, lint | free W, each whole, whatever stands in it |

## substrate/organisations (`OrganisationsProposal`)
| Field | |
|---|---|
| person.label | free W |
| person.passage*, line.passage* | document seen |
| line.kind, role, capacity | held to closed lists |
| line.from, to; match.a; match.candidate.person | held: looked up |
| match.candidate.fields[] | held to a closed list |
| match.candidate.earns.scale, letter | held to closed lists |
| match.candidate.earns.author | refused: no testimony from a machine (50b7a0ab7) |

## intake/review (`suggestHeldCapture`'s arguments)
| document, question | held: looked up |
|---|---|
| reason, connects[] | free B (`connects` is told to nobody) |

## intake/interpretation (`ReadingProposal`)
| Field | |
|---|---|
| document | held: looked up |
| machine.function, version | put in by the run: `byAi` (app/plane tools, `takesOf` of slice/assistant) puts the AI that was asked in place of whatever was written. The package itself takes any text: the one row held outside its own package |
| proposes.of | held to a closed list |
| names[].kind, label, facts (names of fields and all in them) | free W |
| names[].key | held: stands in the quote |
| names[].quote, data[].*.quote, parts[].quote, cells[].text | held: stands letter for letter at that place |
| names[].place*, data[].part*, data[].*.place*, place*, parts[].part* | read as an extent, inside the document |
| data[].measures.what, of[].name | free W |
| data[].measures.of[].entity | held: looked up; where no registry is given it isn't, but `what` stands beside it, never empty, so it is never told apart |
| data[].period.unit, start, end; standing.is | held to lists and calendar days |
| text (cleaned) | free W |
| for.question, for.project | held: seen by the call |

## `ref` and its like
An extent's `ref`, `doc-part.element`, `envelope.name`, and `sheet` and `part` where the record holds no list, are all that keeps the rule from holding for proposals of these seven packages. An extent takes no field that its kind doesn't have, so nothing else hides there.
