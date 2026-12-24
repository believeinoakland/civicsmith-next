// Who has standing on a case's docket, and whom its editions name, as the public record shows them now.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { STRANGER } from "@civicsmith/world";
import { placed, published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { docketDoor, grantEnded, standingOf, subjectsOf, suggestResponse } from "../../contract.ts";
import { State } from "../../src/state.ts";
import { accept } from "../../src/values.ts";
import { aCase, docketOf, orders, world } from "./world.ts";

export const Cases = casesObject({
  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "standing given is listed oldest first, page by page, and one ended says by what": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w);
    await placed(w, one, {
      kind: "standing_granted",
      shelf: "listed",
      holder: "The Tenants",
      reason: "They live there.",
    } as never);
    await placed(w, one, {
      kind: "standing_granted",
      shelf: "listed",
      holder: "The Crew",
      reason: "They work there.",
    } as never);
    await placed(w, one, { kind: "standing_withdrawn", shelf: "listed", grant: 1, reason: "They moved." } as never);
    const page = (after: string | null) => w.done("dee", standingOf, { case: one.case, after, limit: 1 });
    const first = await page(null);
    const second = await page(first.next);
    const told = [...first.items, ...second.items].map(({ grant, holder, ended }) => [
      grant,
      holder,
      ended?.by ?? null,
    ]);
    assert.deepEqual(
      [told, second.next],
      [
        [
          [1, "The Tenants", 3],
          [2, "The Crew", null],
        ],
        null,
      ],
    );
    // What a holder sent before the end may be suggested still: the day it came is the member's to state.
    const { document } = await bring(w, "We disagree.");
    const holder = { who: "holder", name: "The Tenants" };
    const suggests = (grant: number) => ({
      request: null,
      proposal: {
        ...{ case: one.case, edition: 1, document, kind: "response", from: { ...holder, grant } },
        ...{ why: "They answer it.", summary: null },
      } as never,
    });
    await w.done("dee", suggestResponse, suggests(1));
    assert.equal(await w.refused("dee", suggestResponse, suggests(2)), "no_standing");
    assert.equal(await w.refused("dee", standingOf, { case: one.case, after: "1", limit: 1 }), "position_malformed");

    // An order that withholds the entry which ended it brings it back to nobody.
    const docket = docketOf(w);
    State.of(docket).transact(null, (tx) => accept(grantEnded(docket, tx, one.case, { grant: 1, by: 3 })));
    await orders(w, one, "An entry is sealed.", { effect: "seal", parts: [{ part: "entry", entry: 3 }] });
    assert.equal((await page(null)).items[0]?.ended?.by, 3);
    assert.equal(await w.refused("dee", subjectsOf, { case: one.case, edition: 2 }), "edition_unknown");
  },

  // canon:t5w5rx — What a court order names is no longer shown in any edition or docket that carries it, and each says that an order did it
  "a name that an order withholds, or that only a deleted edition had, is told nobody": async (s, env) => {
    const w = world(s, env);
    const one = await aCase(w, { office: "Harbor Audit Office", people: ["Lee Park", "Kim Sol"] });
    const named = async (edition: number) => [
      (await w.done(STRANGER, docketDoor, { case: one.case })).subjects,
      (await w.done("dee", subjectsOf, { case: one.case, edition })).subjects,
    ];
    const all = ["Harbor Audit Office", "Lee Park", "Kim Sol"];
    assert.deepEqual(await named(1), [all, all]);
    const at = (path: string) => ({ part: "field" as const, edition: 1, at: path });
    const parts = [at("chain[0].againstOffice.office"), at("people[0].name")] as const;
    await orders(w, one, "Two names are withheld.", { effect: "redact", parts });
    assert.deepEqual(await named(1), [["Kim Sol"], ["Kim Sol"]]);

    const next = await published(w, { ...one.about, people: ["Ada Voss"] }, { of: one.case });
    assert.deepEqual(await named(2), [["Ada Voss"], ["Ada Voss"]]);
    const ground = { is: "unlawful_to_hold" } as const;
    const deletion = { kind: "deletion", shelf: "listed", ground, reason: "It may not be held." } as const;
    await placed(w, next, deletion, "ann", { unlawful: one.about.papers.map(({ bytes }) => sha256(bytes)) });
    assert.deepEqual(await named(2), [[], []]);
  },
});
