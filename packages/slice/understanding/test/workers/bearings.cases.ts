import assert from "node:assert/strict";
import { changeLeg, withdrawLeg } from "@civicsmith/slice-citing";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { cited, opened } from "@civicsmith/world/slice-inquiry";
import {
  type Bears,
  hypothesisWords,
  readHypothesis,
  reviseHypothesis,
  sayBearing,
  weighSideBySide,
  withdrawHypothesis,
} from "../../contract.ts";
import { held, row, rowsOf, said, stated, world } from "./world.ts";

const PAGE = { after: null, limit: 50 };
const bears = (
  w: World,
  who: string,
  hypothesis: string,
  weighed: object,
  how: Bears | null,
  why: string | null = null,
) =>
  w.done(who, sayBearing, { hypothesis, weighed: weighed as never, bears: how, why: why === null ? null : said(why) });

export const Cases = casesObject({
  // canon:7016j9 — Six forms present a contradiction, one per purpose
  // canon:1vfvys — A leg that cuts against travels every path a supporting leg does, and is never part of a ground
  "hypotheses side by side: every leg first, weighed or not, then the rest as first weighed, whatever anybody said":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Who was paid for the lease?");
      const { document } = await bring(w, "The Board approved the lease.\n\nThe clerk was paid.\n\nNobody was.\n");
      const place = async (n: number, role: "supports" | "cuts_against") =>
        cited(w, question, { document, place: paragraph(n) }, { role });
      const first = await place(0, "supports");
      const against = await place(1, "cuts_against");
      const one = await held(w, question);
      const two = await held(w, question, {}, "bo");
      const lease = row(w, "lease");
      const piece = await passage(w, document, 2);

      await bears(w, "bo", two, { record: lease }, "neither");
      await bears(w, "ann", one, { piece }, "for", "It says so.");
      await bears(w, "cy", one, { leg: against }, "against");
      await bears(w, "ann", two, { leg: against }, "for");
      const side = await w.done("dee", weighSideBySide, { question, hypotheses: [two, one], ...PAGE });
      assert.deepEqual(
        side.items.map(({ bearings, role, weighed }) => [
          weighed,
          role,
          bearings.map(({ bears, by, hypothesis }) => [hypothesis === one ? "one" : "two", by, bears]),
        ]),
        [
          [{ leg: first }, "supports", []],
          [
            { leg: against },
            "cuts_against",
            [
              ["two", "ann", "for"],
              ["one", "cy", "against"],
            ],
          ],
          [{ record: lease }, null, [["two", "bo", "neither"]]],
          [{ piece }, null, [["one", "ann", "for"]]],
        ],
      );
      const pages: unknown[] = [];
      for (let after: string | null = null; ; ) {
        const page: typeof side = await w.done("dee", weighSideBySide, {
          question,
          hypotheses: [two, one],
          after,
          limit: 1,
        });
        pages.push(...page.items);
        after = page.next;
        if (after === null) break;
      }
      assert.deepEqual(pages, side.items);

      // A passage cited since is the leg from then on, and what was said of it stays said of the same thing.
      const third = await place(2, "supports");
      const now = await w.done("dee", weighSideBySide, { question, hypotheses: [one], ...PAGE });
      const row3 = now.items.find(({ weighed }) => "leg" in weighed && weighed.leg === third);
      assert.deepEqual(
        row3?.bearings.map(({ why }) => why?.words),
        ["It says so."],
      );
      await bears(w, "ann", one, { piece }, "against");
      const again = await w.done("dee", weighSideBySide, { question, hypotheses: [one], ...PAGE });
      const standing = again.items.flatMap(({ bearings }) => bearings.filter(({ by }) => by === "ann"));
      assert.deepEqual(
        standing.map(({ bears }) => bears),
        ["against"],
      );
    },

  "what was said of a leg stays said of what it is on, once it moves to the other side or is withdrawn": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const { document } = await bring(w, "The Board approved the lease.\n\nThe clerk was paid.\n");
    const leg = await cited(w, question, { document, place: paragraph(0) }, { role: "supports" });
    await cited(w, question, { document, place: paragraph(1) }, { role: "supports" });
    const piece = await passage(w, document, 0);
    const id = await held(w, question);
    /** What was said, each with what it is told of and that one's role. */
    const told = async () =>
      (await w.done("dee", weighSideBySide, { question, hypotheses: [id], ...PAGE })).items.flatMap(
        ({ bearings, role, weighed }) => bearings.map((one) => [weighed, role, one.by, one.bears]),
      );
    await bears(w, "ann", id, { leg }, "for");
    await bears(w, "bo", id, { leg }, "for");
    const { basis } = await w.done("ann", readQuestion, { question });
    const was = basis.legs.find((one) => one.leg === leg)?.at ?? assert.fail("the leg is not in the basis");
    w.clock.advance(1000);
    const moved = await w.done("ann", changeLeg, {
      ...{ question, leg, was, role: "cuts_against", stated: { capture: null, connection: null } },
      ...{ hunch: false, note: null, drafted: null, reason: "It cuts the other way." },
    });
    const now = moved.leg.leg;
    assert.notEqual(now, leg);
    assert.deepEqual(await told(), [
      [{ leg: now }, "cuts_against", "ann", "for"],
      [{ leg: now }, "cuts_against", "bo", "for"],
    ]);
    // Another judgment of the same thing is in its place.
    await bears(w, "ann", id, { leg: now }, "against");
    await w.done("ann", withdrawLeg, { question, leg: now, reason: "The wrong page." });
    assert.deepEqual(await told(), [
      [{ piece }, null, "bo", "for"],
      [{ piece }, null, "ann", "against"],
    ]);
    await bears(w, "bo", id, { piece }, null);
    assert.deepEqual(await told(), [[{ piece }, null, "ann", "against"]]);
  },

  "a judgment is each member's own, replaced or taken back by them, and marked once the hypothesis says something else":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Who was paid for the lease?");
      const id = await held(w, question);
      const lease = { record: row(w, "lease") };
      const { bearing } = await bears(w, "bo", id, lease, "for");
      assert.equal(bearing?.beforeRevision, false);
      await bears(w, "cy", id, lease, "against");
      const was = (await w.done("ann", readHypothesis, { hypothesis: id, ...PAGE })).hypothesis.statement.act;
      await w.done("ann", reviseHypothesis, { ...stated(), hypothesis: id, was, reason: said("Clearer.") });
      await bears(w, "cy", id, lease, "neither");
      const stands = async () =>
        (await w.done("ann", weighSideBySide, { question, hypotheses: [id], ...PAGE })).items.flatMap(({ bearings }) =>
          bearings.map(({ bears, beforeRevision, by }) => [by, bears, beforeRevision]),
        );
      assert.deepEqual(await stands(), [
        ["bo", "for", true],
        ["cy", "neither", false],
      ]);
      assert.deepEqual(await bears(w, "bo", id, lease, null), { bearing: null });
      assert.deepEqual(await bears(w, "bo", id, lease, null), { bearing: null });
      assert.deepEqual(await stands(), [["cy", "neither", false]]);
      await w.done("ann", withdrawHypothesis, { hypothesis: id, reason: said("No.") });
      const more = { hypothesis: id, weighed: lease, bears: "for" as const, why: null };
      assert.equal(await w.refused("bo", sayBearing, more), "hypothesis_withdrawn");
      assert.deepEqual(await stands(), [["cy", "neither", false]]);
    },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "what is weighed that a member may not see is in no row, and is refused as what isn't there": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who was paid for the lease?");
    const id = await held(w, question);
    const secret = { record: row(w, "secret", [[MINE]]) };
    await bears(w, "ann", id, secret, "for", "It is all there.");
    const asked = { question, hypotheses: [id], ...PAGE };
    assert.equal((await w.done("ann", weighSideBySide, asked)).items.length, 1);
    assert.deepEqual((await w.done("bo", weighSideBySide, asked)).items, []);
    const ask = async (weighed: object) => {
      const answer = await w.ask("bo", sayBearing, {
        hypothesis: id,
        weighed: weighed as never,
        bears: "for",
        why: null,
      });
      return answer.ok ? "accepted" : [answer.code, answer.facts];
    };
    assert.deepEqual(await ask(secret), ["matter_unknown", [{ name: "place", value: 0 }]]);
    assert.deepEqual(await ask({ record: "ROW-2026-none" }), ["matter_unknown", [{ name: "place", value: 0 }]]);
    // Reading on goes from where the page ended, though what stood there may be seen no more.
    const open = row(w, "open");
    for (const why of ["First.", "Second.", "Third."])
      await bears(
        w,
        "bo",
        id,
        { record: why === "Second." ? open : row(w, why.slice(0, 1).toLowerCase()) },
        "for",
        why,
      );
    const page = await w.done("dee", hypothesisWords, { hypothesis: id, after: null, limit: 2 });
    rowsOf(w).set(open, { limited: [[MINE]] });
    const rest = await w.done("dee", hypothesisWords, { hypothesis: id, after: page.next, limit: 2 });
    assert.deepEqual(
      [...page.items, ...rest.items].map(({ written }) => written.words),
      ["Third.", "Second.", "First.", "The money went to somebody at the port."],
    );
    assert.deepEqual(await ask({ leg: "none" }), ["leg_unknown", [{ name: "leg", value: "none" }]]);
  },
});
