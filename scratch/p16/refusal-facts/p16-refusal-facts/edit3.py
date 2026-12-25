import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
W='packages/edge/words/'
open(W+'src/words/codes/kernel-passages.ts','w').write('''// The words of `kernel/passages`' codes, beside `found/passages`' own vocabulary, whose name is the same.

import type * as Citing from "@civicsmith/kernel-passages";
import { type Codes, vocabulary } from "../../bind.ts";

/** Why no passage of a document can be cited now, as a refusal tells it (`heldFor`). */
export const passagesNotCitable = vocabulary<
  Codes<Citing.NotCitableYet | Citing.ObservationWithdrawn>,
  Record<never, never>,
  { readonly refusal: readonly ["observation_withdrawn"] }
>()(
  { not_citable_yet: "It has not been read yet, so no place in it can be cited." },
  { refusal: ["observation_withdrawn"] },
);
''')
sub(W+'src/words/codes/index.ts',
 ('import { provenance, provenanceOwnBrowserSource,','import { passagesNotCitable } from "./kernel-passages.ts";\nimport { provenance, provenanceOwnBrowserSource,'),
 ('  "passages.container-kind": passagesContainerKind,\n','  "passages.container-kind": passagesContainerKind,\n  "passages.not-citable": passagesNotCitable,\n'))
sub(W+'test/unmet-types.ts',('    starting: ["NewerDocumentsReaderRegistered", "PassageReaderRegistered", "StandsOutside"],\n    between_packages: ["NotCitableYet"],\n','    starting: ["NewerDocumentsReaderRegistered", "PassageReaderRegistered", "StandsOutside"],\n'))
sub(W+'test/read.ts',('    refusal: ["DocumentNotInUse", "ObservationWithdrawn", "PassageUnknown", "PassagesUnreadable"],','    refusal: ["DocumentNotInUse", "PassageUnknown", "PassagesUnreadable"],'))
sub(W+'src/words/outside/refusals.ts',('  "refusal.fact.reason": "Reason",\n','''  "refusal.fact.reason": "Reason",
  "refusal.fact.value": "Given",
  // The fields of a place in a document, by which a refusal says what a passage lies outside.
  "refusal.fact.page": "Page",
  "refusal.fact.rect": "Place on the page",
  "refusal.fact.para": "Paragraph",
  "refusal.fact.table": "Table",
  "refusal.fact.slide": "Slide",
  "refusal.fact.shape": "Object on the slide",
  "refusal.fact.sheet": "Sheet",
  "refusal.fact.cell": "Cell",
  "refusal.fact.range": "Cells",
  "refusal.fact.part": "Part of the file",
'''))
s=open(W+'src/keys.ts').read()
a=s.index("/** The words of a fact's code,"); b=s.index("// canon:bectt8")
s=s[:a]+'''/** The words a look finds for a code that a refusal tells, or `null` where it is said by itself: a sentence that asks for
 *  a value has none to take. */
function toldBy(look: () => WordKey | null): WordKey | null {
  const key = ofRefusal(look);
  const word = key === null ? null : wordAt(key);
  return word === null || placeholdersOf(word.en).length > 0 ? null : key;
}

const orItself = (key: WordKey | null, itself: string): Said | string => (key === null ? itself : { key });
const told = (name: string, value: Said | string | number): Said => ({
  key: mustHave("refusal.fact-told"),
  values: { name: orItself(keyOf(`refusal.fact.${name}`), name), value },
});

/** The sentence that tells a refusal's fact. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function factSaid(fact: RefusalFact, opOwner: OpDescription["owner"] | null): Said {
  if (fact.code === undefined) return told(fact.name, fact.value ?? { key: mustHave("refusal.fact-none") });
  const { name, code, owner = opOwner } = fact;
  return told(name, orItself(owner === null ? null : toldBy(() => foreignCodeWord(owner, code)), code));
}

/** Where the words of each code stand that a refusal tells in a field of its own: a document is held out of use by its
 *  files' safety or because that can't be read, and can't be cited now by `kernel/passages`. */
const WHY = {
  heldFor: ["file-safety", "record-declared", "passages.not-citable"],
  outside: ["passages"],
  browser: ["fetch.browser-fault"],
} as const satisfies Readonly<Record<string, readonly VocabularyName[]>>;
const reasonSaid = (by: keyof typeof WHY, code: string): Said => {
  const found = toldBy(() => WHY[by].reduce<WordKey | null>((key, one) => key ?? keyIn(one, code), null));
  return told("reason", orItself(found, code));
};

/** The fields of a place that count from zero, where a person counts from one; a slide goes by its number. */
const FROM_ZERO: ReadonlySet<string> = new Set(["page", "para", "table", "shape"]);

/** The sentences that tell what a passage lies outside: its code, the place given, and the figure it is past. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
function outsideSaid({ code, field, value, figure }: OutsideBound): readonly Said[] {
  // The place an item of the envelope stands at is named by a path (`at.para`).
  const name = field?.split(".").at(-1) ?? "value";
  const given = typeof value === "number" && FROM_ZERO.has(name) ? value + 1 : value;
  return [
    reasonSaid("outside", code),
    ...(given === undefined ? (field === undefined ? [] : [told("field", field)]) : [told(name, given)]),
    ...(typeof figure === "number" ? [told("bound", figure)] : []),
  ];
}

'''+s[b:]
s=s.replace("export function refusalWords({ code, op = null, facts = [] }: Refused): RefusalWords {","export function refusalWords({ code, op = null, heldFor, outside, browser, facts = [] }: Refused): RefusalWords {")
s=s.replace("  const told = facts.map((fact) => factSaid(fact, op === null ? null : op.owner));\n",'''  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  const tells = [
    ...(heldFor === undefined ? [] : [reasonSaid("heldFor", heldFor)]),
    ...(outside === undefined ? [] : outsideSaid(outside)),
    ...(browser === undefined ? [] : [reasonSaid("browser", browser)]),
    ...facts.map((fact) => factSaid(fact, op === null ? null : op.owner)),
  ];
''')
assert s.count("facts: told,")==2
s=s.replace("facts: told,","facts: tells,").replace("import type { OpDescription, RefusalFact } from","import type { OpDescription, OutsideBound, RefusalFact } from")
open(W+'src/keys.ts','w').write(s)
sub(W+'contract.ts',
 ('import type { OpDescription, RefusalFact } from','import type { OpDescription, OutsideBound, RefusalFact } from'),
 (''' *  owner, or `null` where none was found; and the facts it tells, where it tells any. */''',''' *  owner, or `null` where none was found; and why, as `RefusedWhy` of `kernel/ops` has it, where it says so: the code a
 *  document is held out of use for, what a cited passage lies outside, what is wrong with the team's browser, and the
 *  facts it tells. The instant from which the same may be asked again is the screen's to show. */'''),
 ('''  readonly facts?: readonly RefusalFact[] | undefined;
};''','''  readonly heldFor?: string | undefined;
  readonly outside?: OutsideBound | undefined;
  readonly browser?: string | undefined;
  readonly facts?: readonly RefusalFact[] | undefined;
};'''),
 ('''/** What a member reads of a refusal: the standard sentence for its condition; each fact it tells, one to say for each and
 *  in their order, as "Limit: 1000000"; what''','''/** What a member reads of a refusal: the standard sentence for its condition; in `facts` why, one to say for each thing
 *  told, as "Limit: 1000000": first why a document is held, what a passage lies outside, with the place given as a person
 *  counts it and the figure it is past, and what is wrong with the browser, then each fact in its order; what'''),
)
S='packages/ui/shell/'
sub(S+'contract.ts',
 ('Op, OpDescription, RefusalFact }','Op, OpDescription, OutsideBound, RefusalFact }'),
 ('''  readonly heldFor?: string;
  readonly browser?: string;''','''  readonly heldFor?: string;
  readonly outside?: OutsideBound;
  readonly browser?: string;'''),
 ('''/** Shows a refusal in the standard sentence for its condition, each fact it tells, the items it names, and what to do
 *  next.''','''/** Shows a refusal in the standard sentence for its condition, why, with each fact it tells, the items it names, what to
 *  do next, and from when the same may be asked again.'''))
sub(S+'src/kit/states.ts',
 ('refusalWords({ code: refusal.code, op: op ?? null, facts: refusal.facts })','refusalWords({ ...refusal, op: op ?? null })'),
 ('''/** What a refusal tells after its sentence: its facts, the items it names, and what to do next. */''','''/** What a refusal tells after its sentence: why, with its facts, the items it names, what to do next, and from when the
 *  same may be asked again. */'''),
 ('''[space, sayIt(words.next)]),
''','''[space, sayIt(words.next)]),
      ...(refusal.askAgain === undefined
        ? []
        : [space, sayIt("screen.shell.ask-again-from"), space, { is: "moment", at: refusal.askAgain } as const]),
'''))
sub(W+'src/words/outside/screens.ts',('  "screen.shell.assistant-short"','  "screen.shell.ask-again-from": { en: "It can be asked again from" },\n  "screen.shell.assistant-short"'))
s=open(S+'src/reach.ts').read()
a=s.index("const isFact ="); b=s.index("/** Codes that say the session")
s=s[:a]+'''const isText = (value: unknown): value is string => typeof value === "string";
const isValue = (value: unknown): value is string | number => isText(value) || typeof value === "number";
const orAbsent = (value: unknown, is: (value: unknown) => boolean): boolean => value === undefined || is(value);

const isFact = (one: unknown): one is RefusalFact =>
  isObject(one) &&
  isText(one.name) &&
  (one.code === undefined
    ? one.owner === undefined && (one.value === null || isValue(one.value))
    : isText(one.code) && one.value === undefined && orAbsent(one.owner, isText));

const isBound = (one: unknown): one is OutsideBound =>
  isObject(one) &&
  isText(one.code) &&
  orAbsent(one.field, isText) &&
  orAbsent(one.value, isValue) &&
  (one.figure === null || orAbsent(one.figure, (figure) => typeof figure === "number"));

/** Takes a refusal from outside, a whole answer's or one that stands in an answer, and returns it with what of it has the
 *  form a refusal's parts have; or `null` where it is none. */
export function refusalFrom(told: unknown): RefusalCame | null {
  if (!isObject(told) || !isText(told.code)) return null;
  const { code, items: named, heldFor, outside, browser, askAgain, facts } = told;
  return {
    code,
    ...(Array.isArray(named) && { items: named.filter(isText) }),
    ...(isText(heldFor) && { heldFor }),
    ...(isBound(outside) && { outside }),
    ...(isText(browser) && { browser }),
    ...(isText(askAgain) && { askAgain }),
    ...(Array.isArray(facts) && { facts: facts.filter(isFact) }),
  };
}
/** The refusals of a list from outside. */
export const refusalsFrom = (told: readonly unknown[]): readonly RefusalCame[] =>
  told.map(refusalFrom).filter((one) => one !== null);

/** Takes an answer from outside, and returns what came of the request. */
export function readTold(told: unknown): Came {
  if (!isObject(told)) return UNREACHED;
  if (told.ok === true && "value" in told) return { is: "read", value: told.value };
  const refusal = told.ok === false ? refusalFrom(told) : null;
  return refusal === null ? UNREACHED : { is: "refused", refusal };
}

'''+s[b:]
s=s.replace("import type { ActNeeds, OpDescription, RefusalFact }","import type { ActNeeds, OpDescription, OutsideBound, RefusalFact }")
open(S+'src/reach.ts','w').write(s)
sub(S+'src/acts.ts',
 ('RETRIED, saysSessionOver } from','RETRIED, refusalFrom, refusalsFrom, saysSessionOver } from'),
 ('''    const code = textIn(outcome, "code");
    return item === null || code === null || !isObject(outcome) || outcome.ok !== false
      ? []
      : [{ item, refusal: { ...outcome, code } as RefusalCame }];''','''    const refusal = isObject(outcome) && outcome.ok === false ? refusalFrom(outcome) : null;
    return item === null || refusal === null ? [] : [{ item, refusal }];'''),
 ('(own.refusals as readonly RefusalCame[])','refusalsFrom(own.refusals)'),
 ('''      at.foresight = {
        is: "read",
        refusals: came.value.filter((one) => textIn(one, "code") !== null) as readonly RefusalCame[],
      };
''','''      at.foresight = { is: "read", refusals: refusalsFrom(came.value) };
'''))
# tests
sub(S+'test/view.test.ts',
 ('''    { name: "reason", code: "present" },
  ];
  const came = readTold({ ok: false, code: "capability_missing", items: ["a"], facts: [...facts, { name: "size" }] });
  assert.ok(came.is === "refused");
  assert.deepEqual(came.refusal.facts, facts);
''','''    { name: "reason", code: "present" },
  ];
  const why = {
    code: "capability_missing",
    items: ["a"],
    heldFor: "scan_hold",
    outside: { code: "extent_outside", field: "page", value: 9, figure: 4 },
    browser: "stopped",
    askAgain: "2026-12-21T10:30:00Z",
  };
  const misshapen = [{ name: "size" }, { name: "reason", code: "a", owner: 5 }];
  const came = readTold({ ok: false, ...why, facts: [...facts, ...misshapen] });
  assert.ok(came.is === "refused");
  assert.deepEqual(came.refusal, { ...why, facts });
'''),
 ('''    "refusal.fact-told",
    "screen.shell.pick",
    "refusal.capability_missing.next",
''','''    "file-safety.scan_hold",
    "passages.extent_outside",
    "fetch.browser-fault.stopped",
    "refusal.fact.size",
    "screen.shell.pick",
    "refusal.capability_missing.next",
    "screen.shell.ask-again-from",
'''))
sub(W+'test/say.test.ts',('''// ---- what fills a sentence ----
''','''// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
test("why a refusal came is said before its facts, a place as a person counts it, with the figure it is past", () => {
  const told = (why: Partial<Refused>) => refusalWords({ code: "last_owner", ...why }).facts.map((one) => say(one));
  const outside = (field: string, value: string | number, figure: number | null) =>
    told({ outside: { code: "extent_outside", field, value, figure } }).slice(1);
  assert.deepEqual(outside("page", 9, 4), ["Page: 10", "Limit: 4"]);
  assert.deepEqual(outside("at.para", 7, 3), ["Paragraph: 8", "Limit: 3"]);
  assert.deepEqual(outside("slide", 3, 2), ["Slide: 3", "Limit: 2"]);
  assert.deepEqual(outside("sheet", "Budget", null), ["Sheet: Budget"]);
  for (const heldFor of ["scan_hold", "uses_unreadable", "not_citable_yet", "observation_withdrawn"])
    assert.doesNotMatch(told({ heldFor })[0] ?? heldFor, new RegExp(heldFor), heldFor);
  assert.deepEqual(told({ heldFor: "not_in_the_list", browser: "stopped", facts: [{ name: "size", value: 12 }] }), [
    "Reason: not_in_the_list",
    "Reason: Your team's browser stopped while it was working.",
    "Size: 12",
  ]);
});

// ---- what fills a sentence ----
'''))
