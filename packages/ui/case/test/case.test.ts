// What Case says and offers of one draft, and of a project's drafts, drawn from given readings. They need no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import { theCase } from "../src/case.ts";
import { citesField } from "../src/case-citing.ts";
import { goingOn } from "../src/case-home.ts";
import { begunOver, changedIn } from "../src/case-writing.ts";
import { rulesBack } from "../src/rules-seen.ts";
import * as given from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

const { at, beside, checked, copy, draft, evidence, fault, leg, page, part, question, refused, sentence, standing } =
  given;
const { CHOSEN, determined, RULES, ruled, TOLD } = given;
const count = (all: readonly string[], one: string): number => all.filter((each) => each === one).length;

// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
test("a finding the case rests on says on which axis it falls short, and a supporting one never says that it meets the bar", () => {
  const missing = {
    judged: "whole",
    more: false,
    missing: [fault("finding_below_bar", { finding: "one", axis: "connection" })],
  };
  for (const drawnAs of [
    at({ copy: copy({ copy: { missing } }) }),
    at({ standing: standing("owner"), check: beside(checked()) }),
  ]) {
    assert.equal(count(drawnAs.keys, "screen.project.short-on"), 1);
    assert.equal(count(drawnAs.keys, "screen.case.not-held-to-bar"), 1);
    assert.ok(!drawnAs.says("screen.case.meets-bar") && drawnAs.says("screen.case.no-strength"));
  }
});

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("what isn't drawn, or couldn't be checked, is never told as nothing", () => {
  const untold = { judged: "undetermined", missing: [], more: false };
  const { says } = at({
    copy: copy({ copy: { evidence: null, missing: untold, drawn: { drawn: false, why: "no_longer_shown" } } }),
  });
  assert.ok(says(codeWord("review-copies", "no_longer_shown")) && says("screen.case.part-not-drawn"));
  assert.ok(says("screen.case.strength-not-drawn") && says("screen.case.needs-untold"));
  for (const none of ["tensions-none", "timeline-none", "needs-nothing", "meets-bar"]) {
    assert.ok(!says(`screen.case.${none}`), none);
  }
  assert.ok(at({ copy: refused("draft_unknown") }).says("screen.case.strength-unread"));
});

// canon:jwzyms — The document states the acknowledgments of the statement, or that only its author acknowledged it
test("that nobody but its author acknowledged what is left out is said, and its author isn't asked to", () => {
  const left_out = part({ sentences: [sentence("Whether the rents are fair.", [], "own_reason")], exclusions: [] });
  const by = (writer: string, read: readonly object[] = []) =>
    at({ draft: yes(draft({ left_out: { ...left_out, by: writer } })), copy: copy({ readings: { writer, read } }) });
  const others = by("dev");
  assert.ok(others.says("screen.case.readers-none") && others.acts.includes("acknowledge_statement"));
  assert.ok(!by(MEMBER.member).acts.includes("acknowledge_statement"));
  const done = by("dev", [{ by: { member: MEMBER.member }, words: "I read it.", removed: null, at: AT }]);
  assert.ok(!done.says("screen.case.readers-none") && !done.acts.includes("acknowledge_statement"));
});

// canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
// canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
test("an owner acknowledges each contradiction, one whose other side they can't see among them, and nobody else can", () => {
  const want = { want: "conflict_acknowledged", finding: "INQ-1", stated: "in_tension", shown: "x", told: "owners" };
  const side = (words: string) => ({ words, document: null, readInPart: false });
  const removed = [{ went: "passage", document: "INFO-9", on: "2026-12-20" }];
  const owner = at({
    standing: standing("owner"),
    check: beside(
      checked({
        wants: [
          { ...want, conflict: "CTD-1", unseen: false },
          { ...want, conflict: "CTD-2", unseen: true },
          { ...want, finding: "INQ-2", conflict: "CTD-2", unseen: true },
        ],
      }),
      [{ candidate: "CTD-1", a: side("No vote."), b: side("A vote in May."), removed }],
    ),
  });
  // The team's words on one are written once, whichever findings it bears on.
  assert.equal(count(owner.keys, "screen.case.explain"), 2);
  assert.equal(count(owner.acts, "acknowledge_for_case"), 3);
  assert.equal(count(owner.keys, "screen.published.side-other"), 1);
  assert.equal(count(owner.keys, "screen.case.side-unseen"), 2);
  // canon:tnxf4b — The removal of cited material is never silent
  assert.equal(count(owner.keys, "screen.subject.removed-from-letter"), 1);
  const told = { findings: ["one"], standing: "in_tension", acknowledged: null, publisherSays: null };
  const contradictions = [{ ...told, sides: [{ says: "No vote." }, { notCarried: true }] }];
  const joined = at({ copy: copy({ copy: { evidence: { facts: evidence({ contradictions }), undrawn: [] } } }) });
  assert.ok(joined.says("screen.case.not-acknowledged") && !joined.acts.includes("acknowledge_for_case"));
});

// canon:kss8r6 — A workbook in a case is disclosed as recomputed by the instance's engine, or as not recomputed here
test("a workbook that was not recomputed may be explained, once", () => {
  const calculations = [{ calculation: "CALC-1", workbook: { recompute: { outcome: "not_recomputed_here" } } }];
  const { keys, says } = at(
    {
      standing: standing("owner"),
      check: beside(checked()),
      copy: copy({ copy: { evidence: { facts: evidence({ calculations }), undrawn: [] } } }),
    },
    { writing: begunOver({ part: "disclosures", key: "CALC-1", at: null, was: null }, "s1") },
  );
  assert.equal(count(keys, "screen.case.explain-words"), 1);
  assert.ok(!says("screen.case.explain-gone"));
});

// canon:wjr8wm — Every reference is pinned to the capture it was made against
test("each citation says that it is pinned, that it names a copy alone, or that its version can't be told", () => {
  const targets = ["a1", "a2", "a3"].map((address) => ({ kind: "content", document: "INFO-1", address }));
  const legs = targets.map((target, place) => leg({ leg: `L${place}`, target }));
  const passages = [{ quoted: "none put to a vote" }];
  const versions = [
    { version: { capture: "x" }, passages },
    { version: { capture: "x" }, passages: [] },
    { version: "undetermined", passages: [] },
  ];
  const stated = versions.map((one, place) => ({ ...one, target: targets[place], role: "supports" }));
  const facts = evidence({ chain: [{ key: "one", inquiry: "INQ-1", legs: stated }] });
  const { keys, acts } = at({
    draft: yes(draft({ findings: part([{ key: "k1", question: "INQ-1", role: "relied_on" }]) })),
    questions: beside({}, [{ given: question("INQ-1", legs), each: [] }]),
    copy: copy({ copy: { evidence: { facts, undrawn: [] } } }),
  });
  for (const one of ["pinned", "pinned-copy", "version-undetermined"])
    assert.equal(count(keys, `screen.case.${one}`), 1, one);
  assert.equal(count(acts, "withdraw_leg"), 3);
});

// canon:kz6rn4 — The disclosure is stated and attributed
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
test("the words on a contradiction stay with it, are any writer's, and are read by an owner whose draft is set aside", () => {
  const told = { findings: ["one"], standing: "in_tension", acknowledged: null, publisherSays: null };
  const contradictions = [{ ...told, sides: [{ says: "No vote." }, { says: "A vote in May." }] }];
  const drawnAs = copy({ copy: { evidence: { facts: evidence({ contradictions }), undrawn: [] } } });
  const side = (words: string) => ({ words, document: null, readInPart: false });
  const conflicts = yes(page([{ candidate: "CTD-1", a: side("A vote in May."), b: side("No vote.") }]));
  const writing = begunOver({ part: "disclosures", key: "CTD-1", at: null, was: null }, "s1");
  const joined = at({ copy: drawnAs, conflicts }, { writing });
  assert.equal(count(joined.keys, "screen.case.explain-words"), 1);
  assert.ok(!joined.says("screen.case.explain-gone"));
  // One that is told of no more keeps what was typed on it, apart from any other.
  const other = at({ copy: drawnAs, conflicts }, { writing: { ...writing, key: "CTD-2" } });
  assert.ok(other.says("screen.case.explain-gone") && other.says("screen.case.explain-words"));
  const aside = { standing: standing("owner"), check: refused("draft_aside"), draft: yes(draft({}, { aside: true })) };
  assert.ok(at({ ...aside, copy: drawnAs }).says("screen.case.not-acknowledged"));
});

// canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
test("what the case says of how a source knows is shown, and an owner alone says it otherwise or removes it", () => {
  const source = { withheld: true, reason: "They asked.", knows: { words: "They were there." } };
  const materials = [{ document: "INFO-1", title: null, is: "document", travels: { as: "whole" }, source }];
  const drawnAs = { copy: copy({ copy: { evidence: { facts: evidence({ materials }), undrawn: [] } } }) };
  const owner = at({ ...drawnAs, standing: standing("owner"), check: beside(checked()) });
  assert.ok(owner.says("screen.case.knows-now") && owner.acts.includes("say_how_they_know"));
  assert.ok(!at(drawnAs).acts.includes("say_how_they_know"));
});

test("an address that names a thing of another kind says so, and leads to a case's docket", () => {
  const { says } = drawn(theCase, { subject: "CASE-2026-0001" });
  assert.ok(says("screen.case.names-another") && says("screen.case.to-docket") && !says("screen.case.named-say"));
  const other = drawn(theCase, { subject: "INQ-1", readings: { named: refused("ask_unknown") } });
  assert.ok(other.says("screen.case.names-another") && other.says("screen.case.to-projects"));
});

// canon:1xppq4 — Case
test("a machine's draft is labeled and offered for the account alone, and an owner alone writes the acknowledgment of bias", () => {
  const proposal = {
    project: given.PROJECT,
    draft: given.DRAFT,
    is: "account",
    framing: "in_time",
    sentences: [sentence("A.")],
  };
  const suggested = yes([{ id: "PR-1", request: null, machine: true, by: "agent", at: AT, proposal }]);
  const { acts, says } = at({ suggested });
  assert.equal(count(acts, "take_up_drafting"), 1);
  assert.ok(says("screen.case.bias-owner") && !says("screen.case.bias-help"));
  assert.ok(at({ standing: standing("owner"), check: beside(checked()) }).says("screen.case.bias-help"));
  const waits = drawn(theCase, { subject: given.PROJECT, within: given.DRAFT });
  assert.deepEqual(waits.acts, []);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("a draft that was set aside stands apart and can still be taken up, and what was said of a sentence only read", () => {
  const of = { project: given.PROJECT, draft: given.DRAFT };
  const account = { ...of, is: "account", framing: "in_time", sentences: [sentence("A.")] };
  const flags = { ...of, is: "flags", over: "s1", flags: [{ sentence: 0, why: "It says more." }] };
  const aside = { by: "dev", at: AT, reason: null };
  const apart = (proposal: object) =>
    at({ suggestedAside: yes([{ id: "PR-1", request: null, machine: true, by: "agent", at: AT, proposal, aside }]) });
  const { acts, says } = apart(account);
  assert.ok(says("screen.shell.aside-count") && says("screen.shell.no-explanation"));
  assert.deepEqual([count(acts, "take_up_drafting"), count(acts, "set_drafting_aside")], [1, 0]);
  assert.ok(apart(flags).says("screen.case.sentence-at") && count(apart(flags).acts, "take_up_drafting") === 0);
  assert.ok(at({ suggestedAside: refused("failed") }).says("screen.case.aside-unread"));
});

test("what was suggested for a draft is asked again as time passes, those set aside too", () => {
  const address = { subject: given.PROJECT, within: given.DRAFT, secret: null };
  const asks = theCase.asks(address, theCase.memory, null, null, () => Date.parse(AT));
  const isLive = (ask: unknown): boolean => (ask as { readonly live: boolean }).live;
  assert.deepEqual([asks.suggested, asks.suggestedAside].map(isLive), [true, true]);
});

// canon:d5kpaf — An expunging leaves a tombstone, never the content
test("every suggestion that names something gone can be removed at once, and that nobody is shown one is said", () => {
  const removing = JSON.stringify({ at: "proposals_of_gone" });
  assert.ok(at().says("screen.project.remove-gone"));
  const { acts, says } = at({}, { removing });
  assert.ok(says("screen.case.remove-gone-says") && count(acts, "expunge_from_case_draft") === 1);
});

// canon:343836 — A write over a stale base is never silently applied
test("what somebody else changed since the member began to write is said, before anything is written over it", () => {
  const [mine, theirs] = [sentence("The lease.", [], "own_reason"), sentence("The rents.", [], "own_reason")];
  const begun = begunOver({ part: "scope", key: null, at: 0, was: mine }, "s1");
  const now = (all: readonly object[], stamp = "s2") =>
    at({ draft: yes(draft({ scope: part(all, { stamp }) })) }, { writing: begun });
  assert.ok(!now([mine], "s1").says("screen.case.moved"));
  assert.ok(now([theirs, mine]).says("screen.case.moved"));
  // One that somebody changed or took out keeps its form, though the part is shorter now.
  for (const all of [[theirs], []]) assert.ok(now(all).says("screen.case.moved-gone"));
  // It is saved where it stands now, and in nobody's place where it stands nowhere.
  const found = (all: readonly unknown[]) =>
    changedIn({ memory: { writing: begun } } as never, "scope", { stamp: "s2" }, all);
  assert.deepEqual([found([theirs, mine])?.at, found([theirs, mine])?.over], [1, "s1"]);
  assert.deepEqual([found([theirs])?.at, found([theirs])?.over], [null, "s2"]);
  // Opened again it is another form, which holds what stands now.
  assert.notEqual(begunOver({ part: "scope", key: null, at: 0, was: theirs }, "s2").form, begun.form);
});

// canon:343836 — A write over a stale base is never silently applied
test("a detail being typed when somebody else writes it first keeps its form, and says so", () => {
  const begun = { over: "s1", form: "area-first-0" };
  const theirs = { draft: yes(draft({ area: part("Housing", { stamp: "s2" }) })) };
  const saves = (all: { readonly keys: readonly string[] }) => count(all.keys, "screen.case.save-detail");
  const kept = at(theirs, { begun_area: begun });
  assert.ok(kept.says("screen.case.moved") && !at(theirs).says("screen.case.moved"));
  assert.equal(saves(kept), saves(at(theirs)) + 1);
  // One that somebody took away while the member changed it keeps what they opened, and the way to leave it.
  const writing = begunOver({ part: "offices", key: "whole", at: null, was: ["City Hall"] }, "s1");
  const gone = at({ draft: yes(draft({ offices: part(null, { stamp: "s2" }) })) }, { writing });
  assert.ok(gone.says("screen.case.moved") && gone.says("screen.case.leave-it"));
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("a cite that its member can't see is given back by where its sentence stands now", () => {
  const cites = [{ unseen: true }, { to: "level", level: "content" }] as never;
  const field = citesField({ readings: {} } as never, draft() as never, "f", cites, true);
  const given = { ticked: (name: string) => (name === "f-now" ? ["hidden:0"] : []) } as never;
  assert.deepEqual(field.chosen(given, { at: 3, cites }), [{ keep: { in: 3, cite: 0 } }]);
  assert.deepEqual(field.chosen(given, null), []);
});

test("nothing is written in a draft that was published or set aside, nor by whoever takes no part", () => {
  const fixed = at({ draft: yes(draft({}, { stands: { as: "published", case: "CASE-1", edition: 1 } })) });
  assert.ok(fixed.says("screen.case.fixed"));
  assert.deepEqual(fixed.acts, []);
  assert.deepEqual(at({ draft: yes(draft({}, { aside: true })) }).acts, ["take_up_case_draft"]);
  assert.deepEqual(at({ standing: standing("none") }, {}, { ...MEMBER, administrator: true }).acts, []);
});

// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
test("a draft that somebody outside can read is set aside by an owner alone, and says first that their links end", () => {
  const read = { draft: yes(draft({}, { readers: 2 })) };
  const joined = at(read);
  assert.ok(joined.says("screen.case.links-owner") && !joined.acts.includes("set_case_draft_aside"));
  const owner = at({ ...read, standing: standing("owner"), check: beside(checked()) });
  assert.ok(owner.says("screen.case.links-end") && owner.acts.includes("set_case_draft_aside"));
});

test("a draft opened by its own id is found among the member's projects, and one not found is told by how far was looked", () => {
  const own = [{ project: given.PROJECT, position: "joined" }];
  const found = (whose: Parameters<typeof beside>, next: string | null = null) =>
    drawn(theCase, {
      subject: given.DRAFT,
      readings: { whose: beside(whose[0], [{ ...(whose[1]?.[0] as object), next }]) },
    });
  assert.ok(found([own, [page([draft()])]]).says("screen.case.written-by"));
  assert.ok(found([own, [page([])]]).says("screen.case.not-found"));
  assert.ok(found([own, [page([])]], "p2").says("screen.case.not-found-so-far"));
});

/** Case for an owner, of whom something is wanted. */
const wanting = (...wants: readonly object[]) =>
  at({ standing: standing("owner"), check: beside(checked({ ready: false, wants })) });

// canon:0pr841 — Publish a document whose co-attestation failed, by an acknowledgment
test("a document nothing confirms is asked for again before an owner can rely on it all the same", () => {
  const want = { want: "self_attested_acknowledged", document: "INFO-1", lacking: ["timestamp"], shown: "x" };
  const before = wanting({ ...want, askedAgain: null });
  assert.ok(before.says("screen.case.ready-first") && !before.acts.includes("acknowledge_for_case"));
  const after = wanting({ ...want, askedAgain: AT });
  assert.ok(after.acts.includes("acknowledge_for_case") && !after.says("screen.case.ready-first"));
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
test("what was found of where a person lives says that it stays covered, and what can't be covered by itself says so", () => {
  const want = { want: "home_details_check", document: "INFO-1" };
  const looking = {
    document: "INFO-1",
    from: want.want,
    marks: null,
    over: null,
    stood: null,
    page: null,
    on: [],
    missing: null,
  };
  const found = [
    { key: "a", what: "home_address", words: "1 A St", stands: [{ at: {}, places: [] }], inTheCase: { as: "covered" } },
  ];
  const shown = {
    ...{
      document: "INFO-1",
      shown: "x",
      found,
      marked: [],
      publicBy: null,
      lists: null,
      unread: [],
      unheaded: [{ at: {} }],
      readsStreets: false,
      notLookedThrough: null,
      holds: null,
    },
    ...{ checked: null, copy: null, cannot: null },
  };
  const wanted = { standing: standing("owner"), check: beside(checked({ wants: [want] })), home: yes(shown) };
  const open = at(wanted, { looking });
  for (const one of ["home-say", "home-unchecked", "home-no-place", "home-no-streets", "home-unheaded"])
    assert.ok(open.says(`screen.case.${one}`), one);
  assert.ok(open.acts.includes("check_home_details") && !open.says("screen.case.home-moved"));
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  // Of one that wasn't public it is asked where anybody can get it, or whether it is such a list; of one that was, nothing.
  const asking = ["home-not-public", "home-public-at", "home-public-office", "home-lists"];
  const ofPublic = at({ ...wanted, home: yes({ ...shown, publicBy: { by: "record" } }) }, { looking });
  for (const one of asking)
    assert.deepEqual(
      [open, ofPublic].map((each) => each.says(`screen.case.${one}`)),
      [true, false],
      one,
    );
  assert.ok(ofPublic.says("screen.case.home-public"));
  // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
  // What whoever looked before answered is told beside the question, which starts empty.
  const again = at({ ...wanted, home: yes({ ...shown, lists: true }) }, { looking });
  const starts: unknown[] = [];
  JSON.stringify(again.view, (_, one) => {
    if (typeof one?.name === "string" && one.name.endsWith("-lists")) starts.push(one.starts ?? null);
    return one;
  });
  assert.deepEqual([starts, again.says("screen.case.home-lists-before-yes")], [[null], true]);
  assert.ok(!open.says("screen.case.home-lists-before"));
  // canon:343836 — A write over a stale base is never silently applied
  assert.ok(at(wanted, { looking: { ...looking, marks: [], over: "w" } }).says("screen.case.home-moved"));
  // What they marked and what they dropped both hold, and so does what somebody else did meanwhile.
  const [a, b, c, d] = [0, 1, 2, 3].map((page) => ({ what: "home_address", place: { at: "page", page } }) as const);
  assert.deepEqual(a && b && c && d && goingOn([b, c], [a, b], [a, d]), [c, d]);
});

// canon:9xr2xx — Choose how I am named for my observation in a case
test("a member chooses how they are named for what is theirs alone, and nobody chooses for another", () => {
  const credit = (more: object) => ({
    ...{ for: { observation: "OBS-1" }, mine: false, chosen: null, last: null, asked: null },
    ...more,
  });
  const credits = (...items: readonly object[]) => at({ credits: yes({ credits: page(items), withheld: false }) });
  assert.ok(!credits(credit({}), credit({ for: "publishing" })).acts.includes("choose_credit"));
  assert.equal(count(credits(credit({ mine: true }), credit({ for: "publishing" })).acts, "choose_credit"), 1);
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("whoever is asked how a case names them is told nothing of the project, and chooses until it is published", () => {
  const asked = (open: boolean) =>
    drawn(theCase, {
      // As `slice/case-evidence` makes one, whose contract promises nothing of its form.
      subject: `ASK-${"0f".repeat(16)}`,
      readings: {
        court: yes({ tell: false, told: [] }),
        named: beside({ for: { observation: "OBS-1" }, at: AT, chosen: null, open, sayKnows: false }),
      },
    });
  assert.ok(asked(true).says("screen.case.named-say") && asked(true).acts.includes("choose_credit"));
  assert.ok(asked(false).says("screen.case.named-closed") && !asked(false).acts.includes("choose_credit"));
});

// canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
test("an owner chooses the rules and is warned of each, and another member sees only what the case says of those chosen", () => {
  const facts = evidence({ determinations: determined({ none: "held_back" }) });
  const its = { draft: yes(draft({ rules: RULES })), copy: copy({ copy: { evidence: { facts, undrawn: [] } } }) };
  const SENTENCE = "screen.published.rule-none-held_back";
  const OWNERS = ["screen.case.rule-owners-alone", "screen.case.rule-put-in", "screen.case.rule-team-says"];
  const owner = at({
    ...its,
    standing: standing("owner"),
    ruled: ruled("owner"),
    check: beside(checked({ notices: TOLD })),
  });
  for (const key of [SENTENCE, ...OWNERS]) assert.ok(owner.says(key), key);
  for (const { notice } of TOLD)
    assert.ok(owner.says(codeWord("case-checks.notice", notice as "left_out_others")), notice);
  const member = at({ ...its, ruled: ruled("joined") });
  assert.ok(member.says(SENTENCE) && member.says("screen.case.rule-in"));
  for (const key of [...OWNERS, "screen.case.rules-owners"]) assert.ok(!member.says(key), key);
  const isOffered = ({ keys }: typeof owner, words: string) => keys.filter((key) => key === words).length;
  const without = at({ ruled: ruled("joined", part()) });
  assert.equal(isOffered(member, "screen.case.take-out"), isOffered(without, "screen.case.take-out"));
});

// canon:yw3b6b — A hidden project answers as an id that names nothing
test("a rule out of the reader's sight stays as it was, and only an owner is told that one is there", () => {
  const rules = part([
    { key: "r1", rule: CHOSEN },
    { key: "r2", rule: { unseen: true } },
  ]);
  assert.deepEqual(rulesBack(draft({ rules }) as never), [CHOSEN, { key: "r2" }]);
  const of = (position: string) =>
    at({ draft: yes(draft({ rules })), standing: standing(position), ruled: ruled(position, rules) });
  assert.ok(of("owner").says("screen.case.rule-unseen") && !of("joined").says("screen.case.rule-unseen"));
});

// canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
test("a fault names its act and its rule by themselves, whatever the draft's rules are since", () => {
  const facts = evidence({ determinations: determined({ none: "held_back" }) });
  const of = { determination: 0, rule: 0, question: null, material: null, at: null, words: null };
  const named = (about: object | null) =>
    at({
      ...{ draft: yes(draft({ rules: RULES })), copy: copy({ copy: { evidence: { facts, undrawn: [] } } }) },
      standing: standing("owner"),
      check: beside(checked({ ready: false, faults: [fault("determination_misstated", { of, about })] })),
    }).says("screen.published.no-date");
  assert.ok(named(CHOSEN));
  // Its place alone, which may be another act's since, names none.
  assert.ok(!named(null));
});

// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
test("a rule chosen that isn't drawn yet is told as that, and never as one with no outcome", () => {
  const { keys, says } = at({ draft: yes(draft({ rules: RULES })), ruled: ruled("joined") });
  assert.ok(says("screen.published.rule-not-drawn"));
  assert.ok(!keys.some((key) => key.startsWith("screen.published.rule-none")));
});
