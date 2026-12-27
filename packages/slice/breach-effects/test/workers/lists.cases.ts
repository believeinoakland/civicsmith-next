// The list of determinations, by what they name, for who sees all of it, some of it and nothing of it; and what the
// packages above are answered of a part and a cure.
import assert from "node:assert/strict";
import {
  type DeterminationsPage,
  determinations,
  determinationsOnFindings,
  determine,
} from "@civicsmith/slice-determinations";
import { correctOffice } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, TIPS, type Who, type World } from "@civicsmith/world";
import { type ConsequenceId, consequenceOf, cureOf, linkCure, outcomeStands, stateAddressed } from "../../contract.ts";
import {
  begun,
  day,
  determined,
  entity,
  event,
  finding,
  norm,
  partOf,
  recorded,
  revised,
  says,
  seenBy,
  stating,
} from "./support.ts";
import { breachEffectsOf, determinationsOf, world } from "./world.ts";

const ANY = {
  project: null,
  event: null,
  office: null,
  norm: null,
  finding: null,
  outcome: null,
  superseded: false,
  after: null,
  limit: 50,
} as const;
type By = Partial<{ -readonly [K in keyof typeof ANY]: string | boolean | number | null }>;
const page = (w: World, by: By = {}, who: Who = "ann") =>
  w.done(who, determinations, { ...ANY, ...by } as never) as Promise<DeterminationsPage<{ determination: string }>>;
const ids = async (w: World, by: By = {}, who: Who = "ann") =>
  (await page(w, by, who)).items.map(({ determination }) => determination);

export const Cases = casesObject({
  // canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "determinations are listed by what they name, as far as the caller sees it": async (state, env) => {
    const w = world(state, env);
    const { office, its, of, act, found } = await begun(w);
    const other = await norm(w, "LP 202", undefined, null, DUES);
    const broke = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }] });
    const later = await event(w, day("2024-09-10"));
    const kept = await determined(w, {
      ...of,
      event: later,
      norms: [
        { ...its, outcome: "compliant" },
        { ...other, outcome: "unclear" },
      ],
    });
    const board = await entity(w, "office", "Port Quay Board");
    const second = await finding(w, "Was the lease advertised?");
    const from = { from: "published", ...(await second.publish()), finding: second.question } as const;
    const elsewhere = await determined(w, {
      event: later,
      office: board,
      findings: [from],
      norms: [{ ...other, outcome: "compliant" }],
    });
    const anew = await determined(w, { ...of, norms: [{ ...its, outcome: "unclear" }], inPlaceOf: broke });

    assert.deepEqual(await ids(w), [anew, elsewhere, kept]);
    assert.deepEqual(await ids(w, { superseded: true }), [anew, elsewhere, kept, broke]);
    assert.deepEqual(await ids(w, { event: later }), [elsewhere, kept]);
    assert.deepEqual(await ids(w, { office }), [anew, kept]);
    assert.deepEqual(await ids(w, { norm: other.norm, outcome: "unclear" }), [kept], "of that norm, not of another");
    assert.deepEqual(await ids(w, { outcome: "noncompliant", superseded: true }), [broke]);
    assert.deepEqual(await ids(w, { finding: found.question }), [anew, kept]);
    assert.deepEqual(
      [await ids(w, { finding: from.finding }), await ids(w, { event: act, office: board })],
      [[elsewhere], []],
    );
    assert.deepEqual(await ids(w, { project: DUES }), []);
    const on = determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]);
    assert.deepEqual(
      on.map((one) => [one.determination, one.standing?.is]),
      [
        [kept, "live"],
        [anew, "live"],
      ],
    );

    // An office that was corrected is read as the right one, wherever it is named.
    const right = await entity(w, "office", "Port Quay Harbour Board");
    await w.done("ann", correctOffice, { office: board, to: right });
    const under = (await w.done("ann", determinations, { ...ANY, office: right })).items;
    assert.deepEqual(
      under.map((one) => [one.determination, one.act.office]),
      [[elsewhere, right]],
    );
    assert.equal((await seenBy(w, elsewhere)).act.office, right);

    // Pages, by a position that is of one list alone.
    const first = await page(w, { limit: 2 });
    assert.deepEqual(
      [first.items.map((one) => one.determination), (await page(w, { limit: 2, after: first.next })).items.length],
      [[anew, elsewhere], 1],
    );
    const wrong = { ...ANY, office, after: first.next } as never;
    assert.equal(await w.refused("ann", determinations, wrong), "position_malformed");

    // Who may see nothing of the project gets what one that doesn't exist would; and by a thing that the reader may not
    // see nothing is listed, though what names it is.
    assert.deepEqual([await ids(w, {}, "dee"), (await page(w, { limit: 1 }, "dee")).next], [[], null]);
    const listed = await w.done("bo", determinations, ANY);
    assert.deepEqual(
      listed.items.map(({ determination, withheld, norms }) => [determination, withheld, norms.length]),
      [
        [anew, false, 1],
        [elsewhere, true, 0],
        [kept, true, 1],
      ],
    );
    assert.deepEqual(
      [await ids(w, { norm: other.norm }, "bo"), await ids(w, { outcome: "unclear" }, "bo")],
      [[], [anew]],
    );
  },

  // canon:c4q48b — A member may carry a success record, a harm addressed or a cure into the case's next edition as an outcome
  "a harm said to be addressed may be stated while its determination stands, and one replaced may not": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const handle = determinationsOf(w);
    const effects = breachEffectsOf(w);
    const norms = [{ ...its, outcome: "noncompliant" as const }];
    const id = await determined(w, { ...of, norms });
    const part = await recorded(w, id, partOf(its));
    /** How one stands, which is marked while it does and not otherwise. */
    const stands = (one: ConsequenceId) => {
      const { mark, ...now } = outcomeStands(effects, one) ?? assert.fail("there is such a part");
      assert.equal(mark !== null, now.stands === true);
      return now;
    };
    assert.deepEqual(stands(part.consequence), { of: [id], statement: null, stands: false });
    const { act } = await stating(w, { ...of, norms });
    const shownBy = act.shownBy.map((piece) => ({ piece }));
    const said = {
      consequence: part.consequence,
      addressed: true,
      how: "remedied" as const,
      why: says("Paid."),
      shownBy,
    };
    const { consequence } = await w.done("bo", stateAddressed, said);
    const statement = consequence.addressed[0]?.why.act;
    assert.deepEqual(stands(part.consequence), { of: [id], statement, stands: true });

    const whole = await w.as("ann");
    const read = consequenceOf(effects, whole, part.consequence);
    assert.ok(read.ok && read.value.addressed[0]?.why.words === "Paid.");
    const unseen = [consequenceOf(effects, await w.as("dee"), part.consequence), consequenceOf(effects, whole, id)];
    assert.deepEqual(
      unseen.map((one) => (one.ok ? "read" : one.code)),
      ["consequence_unknown", "consequence_unknown"],
    );

    const anew = await determined(w, { ...of, norms, inPlaceOf: id });
    assert.deepEqual(stands(part.consequence), { of: [anew], statement, stands: true });
    const other = await revised(w, part.consequence, partOf(its));
    assert.deepEqual([stands(part.consequence).stands, stands(other.consequence).stands], [false, false]);
    assert.equal(outcomeStands(effects, id as never), null);

    // A cure shows to who sees both its determinations, one that was ended too.
    const complies = {
      ...of,
      event: await event(w, day("2024-09-10")),
      norms: [{ ...its, outcome: "compliant" as const }],
    };
    const by = await w.done("ann", determine, { project: TIPS, ...(await stating(w, complies)) });
    const linking = { breach: anew, norm: its.norm, portion: null, by: by.determination, why: null };
    const { cure } = await w.done("ann", linkCure, linking);
    const seen = [cureOf(effects, whole, cure.cure), cureOf(effects, await w.as("dee"), cure.cure)];
    assert.deepEqual(
      seen.map((one) => (one.ok ? one.value.stands : one.code)),
      [true, "cure_unknown"],
    );
  },
});
