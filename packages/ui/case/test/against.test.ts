// What an owner is given to decide on before a case is signed, and what of it nobody else is told.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { Reading } from "@civicsmith/ui-shell";
import { type Against, againstHere, type Suggested } from "../src/against-seen.ts";
import { ceremony } from "../src/ceremony.ts";
import type { ToSign } from "../src/ceremony-seen.ts";
import type { Answer } from "../src/ops.ts";
import { beside, checked, copy, DRAFT, draft, PROJECT, page, refused, standing } from "./a-draft.ts";
import { AT, drawn, MEMBER, yes } from "./drawn.ts";

/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const when = id<Suggested["open"][number]["at"]>(AT);
const QUIET: Suggested = {
  question: id("INQ-1"),
  open: [],
  more: false,
  setAside: { suggested_version: 0, exploring: 0 },
  others: { items: [], more: false },
};
const FIND: Suggested["open"][number] = {
  ...{ from: "exploring", id: "FIND-1", opens: id("INQ-7"), place: null, claim: null, note: "It was put to a vote." },
  ...{ at: when, cut: false },
};
const OTHER: Suggested["others"]["items"][number] = {
  ...{ id: "PROP-1", claim: "The City paid the market price", at: when, cut: false, aside: false, against: false },
};
const project = { project: PROJECT, position: "owner" };
type Listed = Answer<"versionsOf">["items"][number];
/** A version of the question by a member; and an AI's other answer that nobody took up, set aside or not. */
const version = (name: string, claim: string, more: Pick<Listed, "by" | "state" | "moved" | "suggested">): Listed => ({
  ...{ name, description: "One account", claim, derivedFrom: null, at: id<Listed["at"]>(AT) },
  ...{ hidden: false, regrouped: null, drafted: null, legLeftBehind: false },
  ...{ digest: id<Listed["digest"]>("d".repeat(64)), accuses: [] },
  ...more,
});
type Word = NonNullable<Listed["suggested"]>["said"][number];
const word = (against: boolean, of = PROJECT): Word => ({
  ...{ project: id<Word["project"]>(of), version: "first", against },
  ...{ by: id("bea"), at: id<Listed["at"]>(AT) },
});
const answered = (isAside: boolean, ...said: readonly Word[]) => [
  version("market price", "The City paid the market price", {
    by: { by: "machine" },
    state: isAside ? "rejected" : "suggested",
    moved: isAside ? { by: id("bea"), at: id<Listed["at"]>(AT), reason: null } : null,
    suggested: { proposal: id("PROP-1"), run: null, uptake: null, said },
  }),
  version("first", "The City overpaid", {
    ...{ by: { by: "member", member: "dev" }, state: "considering", moved: null, suggested: null },
  }),
];
const found = (one: Suggested, versions: readonly Listed[] = []) =>
  beside(project, [
    {
      given: page([]),
      each: [
        yes({
          known: true,
          parts: [
            yes({
              given: { claims: [{ question: "INQ-1", version: "first" }], all: [one] },
              each: [beside(page(versions))],
            }),
          ],
        }),
      ],
    },
  ]);
const at = (readings: Readonly<Record<string, Reading<never>>>, position = "owner") =>
  drawn(ceremony, {
    ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
    readings: {
      ...{ standing: standing(position), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
      check: position === "owner" ? beside(checked({ replaces: null, over: "o" })) : refused("not_an_owner"),
      prepared: beside(page([])),
      ...readings,
    },
  });

// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("an owner connects a suggestion or sets it aside, and says of another answer whether it speaks against the claim", () => {
  const find = at({ against: found({ ...QUIET, open: [FIND] }) });
  assert.ok(find.acts.includes("cite_leg") && find.acts.includes("set_find_aside"));
  assert.ok(!find.acts.includes("say_whether_against") && !find.acts.includes("set_aside_suggested_version"));
  const other = (more: Partial<typeof OTHER>) =>
    at({ against: found({ ...QUIET, others: { items: [{ ...OTHER, ...more }], more: false } }) });
  assert.ok(other({}).acts.includes("say_whether_against"));
  // Once it is said to speak against the claim it is connected or set aside, and not asked about again.
  const said = other({ against: true }).acts;
  assert.ok(said.includes("set_aside_suggested_version") && !said.includes("say_whether_against"));
  assert.ok(at({ against: found(QUIET) }).says("screen.publish.against-none"));
  assert.ok(!at({}).says("screen.publish.against-none"));
});

// canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
// canon:m3nb22 — A count is a disclosure
test("nobody but the owner themself is told that something waits for their decision", () => {
  const against = found({ ...QUIET, open: [FIND], setAside: { suggested_version: 1, exploring: 0 } });
  assert.ok(!at({ against }, "joined").keys.some((key) => key.startsWith("screen.publish.against")));
  const awaiting = (one: Suggested, owners: readonly object[], ...awaits: readonly string[]) => {
    const as = { case: id<ToSign["as"]["case"]>("CASE-1"), edition: 1 };
    const toSign = {
      // Agreements alone are awaited: nothing fails, nothing is wanted and nothing is there to sign.
      ...{ ready: false, faults: [], wants: [], as, keys: [], hourToldUntil: null, requests: [] },
      awaits: awaits.map((owner) => id<ToSign["awaits"][number]>(owner)),
    } satisfies ToSign;
    const prepared = {
      ...{ preparation: "PREP-1", draft: DRAFT, as, by: MEMBER.member, at: AT, findings: [], beneath: [] },
      ...{ unseen: false, opens: "closed", draftMoved: false, state: { is: "held" }, owners },
      ...{ text: "one\n{}\n", notices: [], documents: [] },
    };
    return at({ against: found(one), prepared: beside(page([prepared]), [prepared, toSign]) });
  };
  // A sole owner is asked by nobody but themself.
  const own = awaiting({ ...QUIET, open: [FIND] }, [], MEMBER.member);
  assert.ok(own.says("screen.publish.sign-decide-first") && !own.says("screen.publish.sign-awaits"));
  const theirs = awaiting(QUIET, [{ owner: "bea", stands: "asked", at: null, seesAll: true }], "bea");
  assert.ok(theirs.says("screen.publish.sign-awaits") && !theirs.says("screen.publish.sign-decide-first"));
  assert.ok(theirs.says("screen.publish.against-none"));
  for (const one of [own, theirs]) assert.ok(!one.says("screen.publish.sign-not-now"));
});

test("an owner can say the opposite of what was said of another answer in this project, and of no other project's word", () => {
  const no = at({ against: found(QUIET, answered(false, word(false))) });
  assert.ok(no.acts.includes("say_whether_against") && no.says("screen.publish.against-does-after-all"));
  assert.ok(no.says("mark.origin.machine.name"));
  // The last word holds, and once it is said to speak against the claim it is done with as it is set aside.
  const aside = { ...QUIET, setAside: { suggested_version: 1, exploring: 0 } };
  const yesAfter = at({ against: found(aside, answered(true, word(false), word(true))) });
  assert.ok(yesAfter.says("screen.publish.against-does-not-after-all"));
  assert.ok(!yesAfter.says("screen.publish.against-does-after-all"));
  // Said in another project alone, it is still asked about here.
  const unsaid = { ...QUIET, others: { items: [OTHER], more: false } };
  const elsewhere = at({ against: found(unsaid, answered(false, word(false, "PROJ-2"))) });
  assert.ok(elsewhere.says("screen.publish.against-asks") && !elsewhere.says("screen.publish.against-said"));
});

test("of two versions of one question each answer goes with its own", () => {
  const claims = [
    { question: "INQ-1", version: "first" },
    { question: "INQ-1", version: "second" },
  ];
  const parts = [yes({ given: { claims, all: [QUIET, QUIET] }, each: [beside(page([]))] })];
  const outer: Reading<Against> = beside(project, [{ given: page([]), each: [yes({ known: true, parts })] }]);
  assert.deepEqual(
    againstHere(outer).findings.map(({ claim }) => claim),
    claims,
  );
});

// canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
test("the owners are told what is left out, and what was for a claim apart from what was against it", () => {
  type Left = Extract<CaseNotice, { readonly notice: "evidence_left_out" | "support_left_out" }>;
  const its = { finding: id<Left["finding"]>("INQ-1"), of: id<Left["of"]>("INQ-7"), thing: null };
  const told = (one: Left) => at({ check: beside(checked({ notices: [one], replaces: null, over: "o" })) });
  const [against, support] = (["evidence_left_out", "support_left_out"] as const).map((one) =>
    codeWord("case-checks.notice", one),
  ) as [string, string];
  const evidence = told({ notice: "evidence_left_out", ...its, from: "withdrawn", named: false });
  assert.ok(evidence.says(against) && evidence.says("screen.publish.left-unnamed") && !evidence.says(support));
  const other = told({ notice: "support_left_out", ...its, from: "version" });
  assert.ok(other.says(support) && other.says("screen.publish.support-not-named") && !other.says(against));
  // They stand with what the case leaves out, and not again among the rest.
  assert.ok(!evidence.says("screen.publish.notices") && !other.says("screen.publish.notices"));
});
