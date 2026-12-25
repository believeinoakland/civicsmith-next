// What an act that cites is refused and admitted by the record's word on the document and the passage; and that what is
// held already is still read once its document is out of use.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { claimIdentity, identityOf, personFactsOf, recordPersonFact } from "../../contract.ts";
import {
  act,
  days,
  document,
  entity,
  looked,
  OUTSIDE,
  onPage,
  refusedWith,
  UNCHECKED,
  type World,
  world,
  wrote,
} from "./support.ts";

type Cast = { readonly pat: string; readonly kim: string };

const cast = async (w: World): Promise<Cast> => ({
  pat: await entity(w, "person", "Pat Lee"),
  kim: await entity(w, "person", "Kim Ray"),
});

const named = (c: Cast, a: unknown, b: unknown) => ({
  a: c.pat,
  b: c.kim,
  kind: "same_as",
  basis: { name: { a, b, directory: false } },
  grade: "C",
  note: "One name.",
});
const born = (c: Cast, cites: unknown) => ({
  person: c.pat,
  kind: "locality",
  value: "Harbor",
  valid: days(null, null),
  cites,
});
/** Every act of people's that takes a passage, each citing the document given beside one that is in use. */
const acts = (w: World, c: Cast, doc: string, good: string): Readonly<Record<string, () => Promise<unknown>>> => ({
  "a claim's first passage": () => act(w, claimIdentity, named(c, onPage(doc), onPage(good))),
  "a claim's second passage": () => act(w, claimIdentity, named(c, onPage(good), onPage(doc))),
  "a corroborated claim": () =>
    act(w, claimIdentity, {
      ...named(c, null, null),
      basis: { corroborated: { a: onPage(good), b: onPage(doc), fact: { a: "LIN-2026-a", b: "LIN-2026-b" } } },
    }),
  "a person fact": () => act(w, recordPersonFact, born(c, onPage(doc))),
});

/** Every act's answer: refused with the code, naming the document where `items`, or done where the code is `null`. */
async function each(w: World, doc: string, code: string | null, why?: object): Promise<void> {
  const [c, good] = [await cast(w), document(w)];
  for (const [what, run] of Object.entries(acts(w, c, doc, good))) {
    const answer = (await run()) as { readonly ok: boolean; readonly code?: string; readonly items?: unknown };
    assert.equal(answer.ok ? null : answer.code, code, what);
    if (why !== undefined) assert.deepEqual(answer, { ok: false, code, items: [doc], ...why }, what);
  }
}

/** Puts the document out of use each time the record's reader of passages is asked, once its use was judged. */
function heldWhileJudged(w: World, doc: string): void {
  w.inside.has = () => {
    w.heldFor.set(doc, "threat_found");
    return false;
  };
}

export const Cases = casesObject({
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  // canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
  "no act cites a document out of use, and each names it; one released again is cited": async (s) => {
    const w = await world(s);
    const doc = document(w);
    w.heldFor.set(doc, "awaiting_a_scan");
    await each(w, doc, "document_not_in_use", { heldFor: "awaiting_a_scan" });
    w.heldFor.delete(doc);
    await each(w, doc, null);
  },

  // canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
  "no act cites a passage outside its document, and each names the document": async (s) => {
    const w = await world(s);
    const doc = document(w);
    w.inside.set(doc, false);
    await each(w, doc, "passage_outside_document", { outside: OUTSIDE });
  },

  "with no reader of passages registered, no act cites one": async (s) => {
    const w = await world(s, { passageReader: false });
    await each(w, document(w), "passages_unreadable");
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "a document the caller may not see is unknown to them, in use or out of it": async (s) => {
    const w = await world(s);
    const c = await cast(w);
    const hidden = document(w, true);
    const args = born(c, onPage(hidden));
    refusedWith(await act(w, recordPersonFact, args, w.ctx.bo), "passage_unknown");
    w.heldFor.set(hidden, "threat_found");
    assert.deepEqual(await act(w, recordPersonFact, args, w.ctx.bo), { ok: false, code: "passage_unknown" });
    refusedWith(await act(w, recordPersonFact, args), "document_not_in_use");
  },

  // canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a passage the record cannot place is admitted and marked in what cites it, which is still read once out of use":
    async (s) => {
      const w = await world(s);
      const c = await cast(w);
      const [doc, told] = [document(w), document(w)];
      w.inside.set(doc, null);
      const marked = { ...onPage(doc), ...UNCHECKED };
      await wrote(w, claimIdentity, named(c, onPage(doc), onPage(told)));
      await wrote(w, recordPersonFact, born(c, onPage(doc)));
      w.heldFor.set(doc, "threat_found");
      assert.deepEqual((await looked(w, personFactsOf, { person: c.pat }))[0]?.cites, marked);
      const { claims } = await looked(w, identityOf, { person: c.pat });
      assert.deepEqual(claims[0]?.basis, { name: { a: marked, b: onPage(told), directory: false } });
    },

  // canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
  "a document put out of use while an act waits is not cited by it, whichever act it is": async (s) => {
    const w = await world(s);
    const [c, doc, good] = [await cast(w), document(w), document(w)];
    heldWhileJudged(w, doc);
    for (const [what, run] of Object.entries(acts(w, c, doc, good))) {
      w.heldFor.delete(doc);
      assert.deepEqual(
        await run(),
        { ok: false, code: "document_not_in_use", items: [doc], heldFor: "threat_found" },
        what,
      );
    }
  },
});
