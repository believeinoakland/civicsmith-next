// What was proposed of rules and set aside, as the list of rules asks for it, shows it and has it taken up, drawn from
// given readings. It needs no browser.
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
import type { Memory, Proposed } from "../src/standard-page.ts";
import { asksOf, shown } from "./shown.ts";

const AT = "2026-12-29T10:00:00.000Z" as HeldProposal["at"];
const BY = "ben" as HeldProposal["by"];
type Force = Extract<NormsProposal, { readonly force: unknown }>["force"];
const NORM = "NRM-1" as Force["norm"];
const CITES: Force["cites"] = { document: "INFO-1", extent: { kind: "document", ref: "document" } } as Force["cites"];
const force: NormsProposal = {
  force: { norm: NORM, path: "§ 4" as Force["path"], force: "requires", cites: CITES, why: "It says shall." },
};
const imposition: NormsProposal = {
  imposition: {
    norm: NORM,
    body: "ENT-1" as Extract<NormsProposal, { readonly imposition: unknown }>["imposition"]["body"],
    by: { norm: "NRM-2" as Force["norm"], path: null },
    ...{ cites: CITES, why: "The state law names the city." },
  },
};
const open = (id: string, proposal: NormsProposal): HeldProposal => ({
  ...{ id: id as HeldProposal["id"], request: null, proposal },
  ...{ by: "assistant" as HeldProposal["by"], machine: true, at: AT, placeUndetermined: [] },
  ...{ adoptedAs: null, taken: null, setAside: null },
});
const aside = (id: string, proposal: NormsProposal): HeldProposal => ({
  ...open(id, proposal),
  setAside: { proposal: id as HeldProposal["id"], by: BY, at: AT, reason: null },
});
const page = (...items: readonly HeldProposal[]): Reading<Proposed> => ({
  is: "read",
  value: { given: { items, next: null }, more: {} },
});
const LIST: Reading<Named<Page<Norm>>> = {
  is: "read",
  value: { given: { items: [], next: null }, names: namesFrom({}) },
};
const PROJECTS: Reading<readonly ProjectStanding[]> = { is: "read", value: [] };
const MINE: ProjectStanding = {
  ...{ project: "PROJ-1" as ProjectStanding["project"], name: "Paving" as ProjectStanding["name"] },
  ...{ position: "joined", administrator: false, sight: "discoverable", active: true },
};
const drawn = (proposals: Reading<Proposed>, proposalsAside: Reading<Proposed>, memory: Partial<Memory> = {}) =>
  shown(standard, null, { list: LIST, projects: PROJECTS, proposals, proposalsAside }, memory);
const given = { reason: "I checked it", chosen: () => "whole" };

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("the address of a project lists what was proposed and set aside for it, until the member chooses another", () => {
  const named = asksOf(standard, "PROJ-1");
  assert.ok(named.list !== undefined && named.read === undefined);
  for (const [asked, state] of [
    [named.proposals, "open"],
    [named.proposalsAside, "set_aside"],
  ] as const)
    assert.ok(asked?.includes('"project":"PROJ-1"') && asked.includes(`"state":"${state}"`), state);
  const chosen = asksOf(standard, "PROJ-1", { project: "" });
  assert.ok(chosen.proposals?.includes('"project":null') && chosen.proposalsAside?.includes('"project":null'));
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("one set aside is taken up as an open one is, by its form where it leaves something open, and once", () => {
  const since: HeldProposal = { ...aside("p3", force), taken: { by: BY, at: AT } };
  const list = page(aside("p1", force), aside("p2", imposition), since);
  const { says, of } = drawn(page(), list);
  assert.deepEqual([says("screen.shell.aside-by"), says("screen.shell.aside-taken")], [3, 1]);
  assert.deepEqual(
    of(OPS.acceptNormsProposal).map(({ args }) => args(given)),
    [{ proposal: "p1", taken: { uptake: "as_proposed" }, declaration: null, reason: given.reason }],
  );
  const [, form] = drawn(page(), list, { proposal: "p2" }).of(OPS.acceptNormsProposal);
  assert.deepEqual(form?.args(given), {
    ...{ proposal: "p2", taken: { uptake: "as_proposed" }, declaration: { takes: { whole: true } } },
    reason: given.reason,
  });
});

// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the page says that nothing is proposed only where nothing was set aside either", () => {
  const says = (asides: Reading<Proposed>) => {
    const projects = { is: "read", value: [MINE] };
    const readings = { list: LIST, projects, proposals: page(), proposalsAside: asides };
    return shown(standard, "PROJ-1", readings).says("screen.standard.proposed-none");
  };
  const all: readonly Reading<Proposed>[] = [page(), page(aside("p1", force)), { is: "waiting" }, { is: "unreached" }];
  assert.deepEqual(all.map(says), [1, 0, 0, 0]);
});

// canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
test("setting one aside keeps why where the member says so, closes its own form, and leaves what is written in any other", () => {
  const after = (proposal: string) => {
    const page_ = drawn(page(open("p1", imposition)), { is: "unreached" }, { proposal, kind: "policy" });
    const [setting] = page_.of(OPS.setAsideNormsProposal);
    // Why is the member's to say or to leave out.
    assert.deepEqual(
      ["Not this city.", " "].map((typed) => setting?.args({ typed: () => typed })),
      ["Not this city.", null].map((why) => ({ proposal: "p1", reason: why })),
    );
    setting?.then?.({});
    return page_.remembered.map((one) => [one.proposal, one.kind]);
  };
  assert.deepEqual([after("p1"), after("p2"), after("")], [[["", ""]], [], []]);
});
