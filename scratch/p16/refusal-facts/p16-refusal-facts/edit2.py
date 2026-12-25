def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,a[:70],s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('packages/edge/words/contract.ts',[('''import { bringWords as bringWordsImpl, withWords as withWordsImpl } from "./src/list.ts";
import {
  findWord as findWordImpl,
  placeholdersOf as placeholdersOfImpl,
  say as sayImpl,
  words as wordsImpl,
} from "./src/say.ts";
''','''import {
  bringWords as bringWordsImpl,
  placeholdersOf as placeholdersOfImpl,
  withWords as withWordsImpl,
} from "./src/list.ts";
import { findWord as findWordImpl, say as sayImpl, words as wordsImpl } from "./src/say.ts";
''')])
sub('packages/edge/words/test/say.test.ts',[
('''      { name: "reason", code: "not_in_the_list" },
    ],
''','''      { name: "reason", code: "not_in_the_list" },
      { name: "reason", code: "link_unknown", owner: owner("intake-capture") },
      { name: "reason", code: "benchmark", owner: owner("substrate-norms") },
    ],
'''),
('''    told({ key: "refusal.fact.reason" }, "not_in_the_list"),
  ]);
''','''    told({ key: "refusal.fact.reason" }, "not_in_the_list"),
    told({ key: "refusal.fact.reason" }, { key: "refusal.capture.link_unknown.says" }),
    // Its words ask for a value, which a fact has none of.
    told({ key: "refusal.fact.reason" }, "benchmark"),
  ]);
'''),
('''    await bringWords();
    console.log(JSON.stringify({ before,''','''    // The words that have come hold a sentence of others for this code, which means something else.
    const refused = { code: "link_unknown", facts: [{ name: "fault", code: "link_unknown", owner }] };
    const byCode = withWords(() => refusalWords(refused).facts[0].values.value, true)?.read ?? null;
    await bringWords();
    console.log(JSON.stringify({ byCode, before,'''),
('  const { before, after } = JSON','  const { byCode, before, after } = JSON'),
('''{
    readonly before: readonly unknown[];''','''{
    readonly byCode: unknown;
    readonly before: readonly unknown[];'''),
('  assert.deepEqual(before, [...whole','  assert.equal(byCode, "link_unknown");\n  assert.deepEqual(before, [...whole'),
])
sub('docs/engineering/slices/port/owed/p16-refusal-facts.md',[
("pass on up to twenty named facts (`facts`, `RefusalFact`, `REFUSAL_FACTS`).","pass on its named facts, however many, each whole (`facts`, `RefusalFact`)."),
("A thing told that is a code goes as `code`, a text of the document's or the member's as `value`.","A thing told that is a code goes as `code`, with `owner` where it is another package's code; a text of the document's or the member's goes as `value`, and of a text over its limit only its size is told. A code whose words ask for a value is said by the code itself, so what that value would be is told as a fact of its own."),
(" The last three name each, which may be more than the twenty facts one refusal tells: what has an id goes in `items`."," The last three name each: a sentence or a blank has no id, so each goes as a fact by its words exactly as the text has them, and none is left out."),
("`TextMalformed` (the text and its limit)","`TextMalformed` (which text, and its limit)"),
])
