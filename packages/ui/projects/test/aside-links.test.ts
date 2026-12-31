// Where a project's list leads from what was proposed of rules, figures and offices' acts and set aside. It needs no
// browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { Reading } from "@civicsmith/ui-shell";
import { type AskedBy, KINDS } from "../src/aside-kinds.ts";
import type { Answer } from "../src/ops.ts";

const by: AskedBy = { project: "PROJ-1", isFirst: true, questions: new Map([["INQ-1", "Why?"]]), turned: [] };
const kindOf = (id: string) => {
  const kind = KINDS.find((one) => one.id === id);
  assert.ok(kind, id);
  return kind;
};
const linksOf = (id: string, answer: unknown, asked: AskedBy = by) =>
  kindOf(id)
    .shown({ given: answer, each: [] }, asked)
    .rows.map(({ to }) => to);

type Figure = Answer<"openMoneyProposals">["items"][number];
type Act = Answer<"openOfficeActsProposals">["items"][number];
type Rules = Answer<"proposals">;
type Rule = Rules["items"][number];
type Force = Extract<Rule["proposal"], { readonly force: unknown }>["force"];
const AT = "2026-12-29T10:00:00.000Z" as Rule["at"];
const BY = "assistant" as Rule["by"];
const CITES = { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Force["cites"];
const why = "The letter says so.";

// canon:12mkqr — Suggestions set aside in a project
test("one set aside of a trail or of a power leads to its page, and one that no page takes up leads nowhere", () => {
  const figure = (id: string, proposal: Figure["proposal"]): Figure => ({
    ...{ id: id as Figure["id"], request: null, proposal, by: BY, machine: true, at: AT },
    aside: { by: BY, at: AT, reason: null },
  });
  type Inclusion = Extract<Figure["proposal"], { readonly inclusion: unknown }>["inclusion"];
  const inclusion: Inclusion = { set: "MSR-1" as Inclusion["set"], fact: "MNY-1" as Inclusion["fact"], reason: why };
  const fact: Extract<Figure["proposal"], { readonly fact: unknown }>["fact"] = {
    ...{ figure: "$71", kind: "payment", phase: "actual", stage: "paid", basis: "cash" },
    period: { period: { value: "2026", precision: "edtf", zone: "America/Los_Angeles" }, fiscal: null },
    ...{ standing: { standing: "undetermined", why: "not_read" }, passage: CITES },
  };
  const figures: Answer<"openMoneyProposals"> = {
    items: [figure("p1", { inclusion }), figure("p2", { fact })],
    next: null,
  };
  assert.deepEqual(linksOf("figures", figures), ["/app/money/MSR-1/PROJ-1", null]);

  const said = (id: string, act: Act["proposal"]["act"]): Act => ({
    ...{ id: id as Act["id"], request: null, by: BY, machine: true, at: AT, aside: { by: BY, at: AT, reason: null } },
    proposal: { act, says: { part: "reason" }, said: "by_office", words: "It was a hardship.", cites: CITES, why },
  });
  type OfPower = Extract<Act["proposal"]["act"], { readonly power: unknown }>;
  type OfDuty = Extract<Act["proposal"]["act"], { readonly obligation: unknown }>;
  const acts: Answer<"openOfficeActsProposals"> = {
    items: [
      said("p1", { power: "OBL-1" as OfPower["power"], event: "EVT-1" as OfPower["event"] }),
      said("p2", { obligation: "OBL-2" as OfDuty["obligation"], occurrence: "OCC-1" as OfDuty["occurrence"] }),
    ],
    next: null,
  };
  assert.deepEqual(linksOf("offices", acts), ["/app/power/OBL-1", null]);
});

// canon:12mkqr — Suggestions set aside in a project
test("one set aside of a rule leads to the list that has it: the project's, or that of what was proposed for none", () => {
  const rule = (id: string, proposal: Rule["proposal"]): Rule => ({
    ...{ id: id as Rule["id"], request: null, proposal, by: BY, machine: true, at: AT, placeUndetermined: [] },
    ...{ adoptedAs: null, taken: null },
    setAside: { proposal: id as Rule["id"], by: BY, at: AT, reason: null },
  });
  const force: Force = {
    ...{ norm: "NRM-1" as Force["norm"], path: "§ 4" as Force["path"], force: "requires", cites: CITES, why },
  };
  type Norm = Extract<Rule["proposal"], { readonly norm: unknown }>["norm"];
  const norm = (project: Norm["project"]): Rule["proposal"] => ({
    norm: { citation: "Policy 7", kind: null, issuer: null, text: [], why, project },
  });
  const ofProject = rule("p1", { force });
  const all: Rules = {
    items: [
      ofProject,
      rule("p2", { force }),
      rule("p3", norm("PROJ-1" as NonNullable<Norm["project"]>)),
      rule("p4", norm(null)),
    ],
    next: null,
  };
  const beside = (own: Reading<Rules>) => ({ given: all, each: [own] });
  const [own, none] = ["/app/standard/PROJ-1", "/app/standard"];
  assert.deepEqual(linksOf("rules", beside({ is: "read", value: { items: [ofProject], next: null } })), [
    ...[own, none],
    ...[own, none],
  ]);
  // While it isn't known whose they are, the list says that it hasn't come, or that it couldn't be read.
  const { isWaiting, isUnread } = kindOf("rules").shown({ given: beside({ is: "waiting" }), each: [] }, by);
  assert.deepEqual([isWaiting, isUnread], [true, false]);
  assert.equal(kindOf("rules").shown({ given: beside({ is: "unreached" }), each: [] }, by).isUnread, true);
});
