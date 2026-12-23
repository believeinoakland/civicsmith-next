// The assisted part: refused to everyone until it has come, in the one place that says so; and, once that is lifted,
// proposals held apart until a member takes one up.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptForRegisters,
  askForRegisters,
  declineForRegisters,
  importReadings,
  openRegisterProposals,
  proposeForRegisters,
  REGISTERS_WAIT,
  type RegisterProposal,
  readingRows,
  readRow,
  registers,
} from "../../contract.ts";
import {
  ANY,
  brought,
  everyRow,
  FILINGS,
  filed,
  HUSH,
  listing,
  paged,
  search,
  serve_,
  THREE,
  TIPS,
  type World,
  world,
} from "./support.ts";

const held = async (state: DurableObjectState, env: never, options = {}): Promise<World> => {
  const w = await world(state, env, options);
  w.here.listed.push(listing());
  serve_(w, filed(...THREE));
  await brought(w);
  return w;
};
/** Runs a case as it will be once the assisted part has come. */
async function lifted(run: () => Promise<void>): Promise<void> {
  const waits = REGISTERS_WAIT as { assisted: "until_providers_proven" | null };
  waits.assisted = null;
  try {
    await run();
  } finally {
    waits.assisted = "until_providers_proven";
  }
}
const SEARCH: RegisterProposal = {
  why: "The words ask for it.",
  propose: "search",
  registers: [FILINGS],
  filter: { ...ANY, names: ["Jane Roe"] },
};
const WATCH: RegisterProposal = {
  why: "The project is about them.",
  propose: "watch",
  register: FILINGS,
  is: "filer",
  value: "77",
  project: TIPS,
};
const as = (proposal: RegisterProposal, request: string | null = null) => ({ request, proposal }) as never;

export const Cases = casesObject({
  // canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
  "until the assisted part has come the assistant reads no row, and nothing of it is held": async (state, env) => {
    const w = await held(state, env as never);
    const [row] = (await search(w)).items;
    const [made] = await w.imports();
    const all = { registers: null, filter: ANY, standing: false, order: "latest", ...paged } as const;
    assert.equal(await w.refusedSearch("run", all), "assisted_waits");
    assert.equal(await w.refused("run", readRow, { row: String(row?.row), ...paged }), "assisted_waits");
    const one = {
      import: String(made?.import),
      reading: String(made?.last.reading),
      which: "added",
      ...paged,
    } as const;
    assert.equal(await w.refused("run", readingRows, one), "assisted_waits");
    assert.equal(await w.refused("run", registers, { which: "all", ...paged }), "accepted");
    assert.equal(await w.refused("run", importReadings, { import: one.import, ...paged }), "accepted");
    const work = { want: "search", words: "Who gave?", registers: null } as const;
    assert.equal(await w.refused("ann", askForRegisters, work), "assisted_waits");
    assert.equal(await w.refused("run", proposeForRegisters, as(SEARCH)), "assisted_waits");
    assert.deepEqual(await w.done("ann", openRegisterProposals, { request: null, ...paged }), {
      items: [],
      next: null,
    });
    const taken = { proposal: "none", taken: { uptake: "as_proposed" } } as never;
    assert.equal(await w.refused("ann", acceptForRegisters, taken), "assisted_waits");
    assert.equal(
      await w.refused("ann", declineForRegisters, { proposal: "none", reason: null } as never),
      "proposal_unknown",
    );
    assert.ok(!everyRow(w).includes("Who gave?"));
  },

  // canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "once it has come, a proposal changes nothing until a member takes it up, and a search is its asker's alone": async (
    state,
    env,
  ) => {
    const w = await held(state, env as never);
    await lifted(async () => {
      const work = { want: "search", words: "Who gave?", registers: null } as const;
      const { request } = await w.done("ann", askForRegisters, work);
      const refused = (proposal: object) => w.refused("run", proposeForRegisters, as(proposal as RegisterProposal));
      assert.equal(await refused({ ...SEARCH, why: " " }), "reason_malformed");
      assert.equal(await refused({ ...SEARCH, registers: ["none"] }), "register_unknown");
      assert.equal(await refused({ ...SEARCH, filter: { ...ANY, names: [] } }), "filter_malformed");
      assert.equal(await refused({ ...WATCH, project: HUSH }), "project_unknown");
      assert.equal(await refused({ ...WATCH, is: "docket" }), "no_answer_for_one");
      assert.equal(await refused({ ...WATCH, value: "Roe" }), "identifier_unnamed");
      const match = { why: "x", propose: "match", row: "ROW-1", heading: "filer", entity: "ENT-1" };
      assert.equal(await refused(match), "row_unknown");
      const { proposal: found } = await w.done("run", proposeForRegisters, as(SEARCH, request));
      const { proposal: watch } = await w.done("run", proposeForRegisters, as(WATCH));
      const open = async (who: "ann" | "bo" | "cy") =>
        (await w.done(who, openRegisterProposals, { request: null, ...paged })).items.map(({ id }) => id);
      assert.deepEqual([await open("ann"), await open("bo"), await open("cy")], [[watch, found], [watch], []]);
      const taken = { uptake: "as_proposed" } as const;
      const search_ = await w.done("ann", acceptForRegisters, { proposal: found, taken } as never);
      assert.deepEqual(search_, {
        took: "search",
        registers: [FILINGS],
        filter: SEARCH.propose === "search" && SEARCH.filter,
      });
      assert.equal(await w.refused("ann", acceptForRegisters, { proposal: found, taken } as never), "proposal_unknown");
      const followed = await w.done("bo", acceptForRegisters, { proposal: watch, taken } as never);
      assert.ok(followed.took === "watch" && String(followed.follow).startsWith("FOLLOW-"));
      const { proposal: last } = await w.done("run", proposeForRegisters, as(WATCH));
      const aside = await w.done("ann", declineForRegisters, { proposal: last, reason: "Not now." } as never);
      assert.equal(aside.by, "ann");
      assert.deepEqual(await open("ann"), []);
      assert.equal((await w.done("run", registers, { which: "all", ...paged })).items.length, 1);
    });
  },

  "work nobody can take to the assistant is refused, and is asked for nowhere": async (state, env) => {
    const w = await held(state, env as never, { routeless: true });
    await lifted(async () => {
      const work = { want: "search", words: "Who gave?", registers: null } as const;
      assert.equal(await w.refused("ann", askForRegisters, work), "route_absent");
      assert.ok(!everyRow(w).includes("Who gave?"));
    });
  },
});
