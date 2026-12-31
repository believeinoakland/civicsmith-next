// The form in which a proposal of a rule is taken up, on the list of rules, once somebody else decided on that proposal
// while it stood open: drawn from given readings. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { Page } from "@civicsmith/substrate-entities";
import type { HeldProposal, NormsProposal } from "@civicsmith/substrate-norm-binding";
import type { Norm } from "@civicsmith/substrate-norms";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import { type Named, namesFrom } from "../src/parts.ts";
import { standard } from "../src/standard.ts";
import type { Memory, Proposed, Taking } from "../src/standard-page.ts";
import { asksOf, shown } from "./shown.ts";

const DECIDED: NonNullable<HeldProposal["taken"]> = {
  by: "ben" as HeldProposal["by"],
  at: "2026-12-29T10:00:00.000Z" as HeldProposal["at"],
};
type Imposition = Extract<NormsProposal, { readonly imposition: unknown }>["imposition"];
const IMPOSITION: Imposition = {
  norm: "NRM-1" as Imposition["norm"],
  body: "ENT-1" as Imposition["body"],
  by: { norm: "NRM-2" as Imposition["norm"], path: null },
  cites: { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Imposition["cites"],
  why: "The state law names the city.",
};
const open = (id: string): HeldProposal => ({
  ...{ id: id as HeldProposal["id"], request: null, proposal: { imposition: IMPOSITION } },
  ...{ by: "assistant" as HeldProposal["by"], machine: true, at: DECIDED.at, placeUndetermined: [] },
  ...{ adoptedAs: null, taken: null, setAside: null },
});
const aside = (id: string): HeldProposal => ({
  ...open(id),
  setAside: { proposal: id as HeldProposal["id"], ...DECIDED, reason: null },
});
const page = (...items: readonly HeldProposal[]): Reading<Proposed> => ({
  is: "read",
  value: { given: { items, next: null }, more: {} },
});
const alone = (given: HeldProposal): Reading<Taking> => ({ is: "read", value: { given, more: {} } });
const refused = (code: string): Reading<Taking> => ({ is: "refused", refusal: { code }, op: null });
const LIST: Reading<Named<Page<Norm>>> = {
  is: "read",
  value: { given: { items: [], next: null }, names: namesFrom({}) },
};
const PROJECTS: Reading<readonly ProjectStanding[]> = { is: "read", value: [] };
/** The list while the form of `p1` stands open, with something chosen in it. */
const drawn = (taking: Reading<Taking>, proposals = page(), proposalsAside = page()) => {
  const memory: Partial<Memory> = { proposal: "p1", adoptedBy: "rule" };
  return shown(standard, null, { list: LIST, projects: PROJECTS, proposals, proposalsAside, taking }, memory);
};

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
test("the proposal whose form stands open is asked after by itself, and none where no form does", () => {
  assert.equal(asksOf(standard, null).taking, undefined);
  assert.ok(asksOf(standard, null, { proposal: "p1" }).taking?.includes('"proposal":"p1"'));
});

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
test("a form whose proposal can be taken up no more gives way to entering a rule, and is remembered no longer", () => {
  const taken = alone({ ...open("p1"), adoptedAs: "NBF-1" as HeldProposal["adoptedAs"], taken: DECIDED });
  for (const gone of [taken, refused("proposal_unknown")]) {
    const { of, remembered } = drawn(gone);
    const [entering, ...more] = of(OPS.declareNorm);
    assert.ok(entering !== undefined && more.length === 0);
    // Drawing alone remembers nothing.
    assert.equal(remembered.length, 0);
    entering.then?.({ written: { id: "NRM-9" } });
    assert.deepEqual(
      remembered.map(({ proposal, adoptedBy }) => [proposal, adoptedBy]),
      [["", ""]],
    );
  }
});

// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
test("a list read before that offers it no more, and offers the others still", () => {
  for (const gone of [alone({ ...open("p1"), taken: DECIDED }), refused("proposal_unknown")]) {
    const still = drawn(gone, page(open("p1"), open("p2"))).of(OPS.setAsideNormsProposal);
    assert.deepEqual(
      still.map(({ key }) => key),
      ["p2"],
    );
    assert.equal(drawn(gone, page(), page(aside("p1"), aside("p3"))).says("screen.shell.aside-by"), 1);
  }
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a proposal that is merely on no page shown, or can't be read now, keeps its form", () => {
  const kept: readonly Reading<Taking>[] = [
    ...[alone(open("p1")), alone(aside("p1"))],
    ...[{ is: "waiting" } as const, { is: "unreached" } as const, refused("arguments_malformed")],
  ];
  assert.deepEqual(
    kept.map((taking) => drawn(taking).of(OPS.declareNorm).length),
    [0, 0, 0, 0, 0],
  );
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("one that somebody set aside meanwhile stands among those with its form, once, though it is on another page", () => {
  for (const [listed, rows] of [
    [page(aside("p9")), 2],
    [page(aside("p9"), aside("p1")), 2],
  ] as const) {
    // The page of open ones was read before it was set aside.
    const { says, of } = drawn(alone(aside("p1")), page(open("p1")), listed);
    assert.equal(says("screen.shell.aside-by"), rows);
    assert.equal(of(OPS.setAsideNormsProposal).length, 0);
    assert.deepEqual(
      of(OPS.acceptNormsProposal).map(({ args }) => args({ reason: "I checked it", chosen: () => "whole" })),
      [
        {
          ...{ proposal: "p1", taken: { uptake: "as_proposed" }, declaration: { takes: { whole: true } } },
          reason: "I checked it",
        },
      ],
    );
  }
});
