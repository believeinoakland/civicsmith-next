// What of contracts rests on a document that is about to be limited to some projects, as seen from outside them.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import { contractsResting, holdTerms, joinSubcontract } from "../../contract.ts";
import { ANNS, act, captured, contract, page, value, type World, whole, world } from "./support.ts";

/** What rests on a document about to be limited to Ann's project. */
const resting = (w: World, ...documents: Id<string>[]) =>
  contractsResting(w.contracts, () => w.ctx.ann)(documents, [ANNS], [ANNS]);

const terms = async (w: World, held: string, text: unknown[], amendedBy: unknown = null, follows: unknown = null) =>
  value(
    await act(w, holdTerms, {
      contract: held,
      citation: "Port Ellery Contract No. 2025-031",
      text,
      amendedBy,
      follows,
    }),
  ).written;

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:1feb1y — A contract's terms are its text held as an instrument: each held text a version, each clause a portion
  "a contract rests on the document of any version's text, and of what amended it": async (s) => {
    const w = await world(s);
    const [first, second, amending] = [captured(w), captured(w), captured(w)];
    const held = await contract(w);
    await contract(w, "grant", "Another");
    const { version } = await terms(w, held, [whole(first)]);
    await terms(w, held, [whole(second)], amending, version);
    const found = [first, second, amending].map((one) => resting(w, one));
    const [bundle] = found[0] ?? [];
    assert.ok(bundle !== undefined && heldAndVisible(w.intake, w.ctx.bo, bundle).ok, "named as the record holds it");
    assert.deepEqual(found, [[bundle], [bundle], [bundle]]);
    assert.deepEqual(resting(w, first, second), [bundle], "told once");
    assert.deepEqual(resting(w, captured(w)), []);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a subcontract's join goes with the document that states it": async (s) => {
    const w = await world(s);
    const doc = captured(w);
    const [subcontract, main] = [await contract(w), await contract(w, "grant", "The main one")];
    value(await act(w, joinSubcontract, { subcontract, contract: main, cites: page(doc, 0) }));
    assert.deepEqual(resting(w, doc), []);
  },
});
