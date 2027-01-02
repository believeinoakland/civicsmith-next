# Account: br-handed-day
Base b8ae5892cc. Three commits. The design is design.md.

- **slice/norm-answers**: one judge, `cannotBe` (src/handed.ts), asked as a word is given, agreed to, read and gone by. Contract: `HandedShown.cannotBe`, a row in the rule's table, `HandedDayRefused` also of `agreeHanded`. The refusal tells `value` (the day said) and `earliest` (the paper's own), both of which had their names in edge/words already.
- **slice/action-keeping**: `thanksFor` takes a cure with `because: event_withdrawn` as one of which the call isn't told.
- **edge/words**: the sentences of `handing_unsaid` and `handed_day_refused`; a remedy of its own for `agree_handed`; a comment in test/unmet-types.ts.

Choices:
- No new reason code (`handing_...`): `NotReadCode` stands in the signed form of a case (slice/case-document, rule-shape). No signed form changed.
- A paper's own day counts only from what stands before the list's questions. Before, one that was left out counted too, so a wrong day could never be put right by leaving out.
- The judge looks at the one act and norm that the word is of. The same paper's day pointed at under another norm isn't taken: that may be another project's.
- After "later than the day it came in" the day of arrival isn't named: that may be kept from the reader.
- The day is judged before "you said this yourself" and "agreed already", since these would say that nothing is left to do.
- Thanks: where a norm is shown as followed by something else, that is still told; an undoing that stands beside a withdrawn cure isn't, as with any cure that is withheld.

Who uses the word, read: determinations (by the mark and the outcome), case-checks (cut-rules copies; the mark), case-evidence, case-facts, case-document (the statement), success-records (the statement, and `handedUnnamed`, see left.md). None states "handed over by" once the word has fallen. The older cases in norm-answers (handed, handed-office) were read: none rests on the old behavior; none elsewhere gives such a word. Tests of `thanksFor` in claims.cases.ts have no withdrawn event.

Run: type check of norm-answers, action-keeping, edge/words, ui/matter, success-records, determinations (clean); parse.mjs; biome; the two new test files, once each, passed. After that only one sentence of edge/words changed.
BUILDERS.md's lists: no branded type; the codes stand in `HandedShown`, listed already; no screen asks a new op.
