// Sight on every read: a claim or a person fact from a document the caller may not see is answered nowhere to them; the
// record's row kinds resolve the same way.
import assert from "node:assert/strict";
import { neighbours } from "@civicsmith/kernel-dimension";
import type { Id } from "@civicsmith/kernel-grammar";
import { heldAndVisible } from "@civicsmith/kernel-record";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  type Candidate,
  claimIdentity,
  type IdentityCluster,
  identityOf,
  recordPersonFact,
  samePersonCandidates,
} from "../../contract.ts";
import { days, document, entity, line, looked, onPage, pkg, value, type World, world, wrote } from "./support.ts";

/** A hidden line's arguments: read from a passage of the document given. */
const from = (doc: string) => ({ basis: { passage: onPage(doc) } });

/** Whether the record answers the id as held and seen by the context. */
const resolves = (w: World, ctx: World["ctx"][keyof World["ctx"]], id: string) =>
  heldAndVisible(w.docs.hold, ctx, id as Id<string>).ok;

export const Cases = casesObject({
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  // canon:96be7r — A possible match is explained field by field, never with a probability
  "a candidate's posts, an identity cluster and the dimension read answer only what the caller may see": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const other = await entity(w, "person", "Pat Lee");
    const clerk = await entity(w, "office", "Town Clerk");
    await line(w, pat, clerk, from(hidden));
    await line(w, other, clerk);
    const candidates = async (ctx: World["ctx"]["ann"]) =>
      await looked<unknown, readonly Candidate[], string>(w, samePersonCandidates, { person: pat, limit: 5 }, ctx);
    const [forAnn] = await candidates(w.ctx.ann);
    const [forBo] = await candidates(w.ctx.bo);
    assert.equal(forAnn?.earns.letter, "B", "a shared name and post");
    assert.equal(forBo?.earns.letter, "C", "the post rests on a document Bo may not see");
    assert.equal(forBo?.fields.find((one) => one.field === "posts")?.here, "");
    await wrote(w, claimIdentity, {
      a: pat,
      b: other,
      kind: "same_as",
      basis: { name: { a: onPage(hidden, 1), b: onPage(hidden, 2), directory: false } },
      grade: "C",
      note: "Same name.",
    });
    const cluster = async (ctx: World["ctx"]["ann"]) =>
      await looked<unknown, IdentityCluster, string>(w, identityOf, { person: pat }, ctx);
    const ann = await cluster(w.ctx.ann);
    const bo = await cluster(w.ctx.bo);
    assert.deepEqual("records" in ann ? ann.records : null, [pat, other].sort());
    assert.deepEqual(bo, { person: pat, records: [pat], claims: [], removed: [] });
    const at = (ctx: World["ctx"]["ann"]) =>
      value(
        neighbours(w.reader, ctx, pkg("substrate-people"), {
          node: other,
          kinds: null,
          at: null,
          after: null,
          limit: 100,
        }),
      ).items.map((one) => [one.kind, one.from, one.to]);
    assert.deepEqual([at(w.ctx.ann), at(w.ctx.bo)], [[["identity_same_as", pat, other]], []]);
  },

  // canon:p80hn5 — A fact from a public document follows that document's visibility
  "the record resolves a claim or a person fact only within the call's sight": async (s) => {
    const w = await world(s);
    const hidden = document(w, true);
    const pat = await entity(w, "person", "Pat Lee");
    const other = await entity(w, "person", "Patricia Lee");
    const claim = (
      await wrote(w, claimIdentity, {
        a: pat,
        b: other,
        kind: "same_as",
        basis: { name: { a: onPage(hidden, 1), b: onPage(hidden, 2), directory: false } },
        grade: "C",
        note: "Same name.",
      })
    ).id;
    const { fact } = await wrote(w, recordPersonFact, {
      person: pat,
      kind: "locality",
      value: "Harbor",
      valid: days(null, null),
      cites: onPage(hidden),
    });
    for (const id of [claim, fact]) {
      assert.equal(resolves(w, w.ctx.ann, id), true, id);
      assert.equal(resolves(w, w.ctx.bo, id), false, id);
    }
  },
});
