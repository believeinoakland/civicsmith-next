// Whose a letter is that undid an act, by what the words cited for its author are told to name: the office, whoever held it on
// the letter's day, neither, or nothing but a day.
import assert from "node:assert/strict";
import { recordLine } from "@civicsmith/substrate-organisations";
import { addParticipant, askForDate, attest, holdEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who, type World } from "@civicsmith/world";
import { bring, limit } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { canceled, judged, OFFICE } from "@civicsmith/world-determinations/cases";
import { linkCure } from "../../contract.ts";
import { begun, day, entity, seenBy, ZONE } from "./support.ts";
import { namesReadOf, world } from "./world.ts";

const HOLDER = "Juana Ruiz";
/** Has somebody hold an office from the first day of 2026 on, by a paper that says so; limited to a project where one is
 *  given. */
async function holds(w: World, office: string, to: string | null, only: typeof DUES | null = null) {
  const person = await entity(w, "person", HOLDER);
  const { document } = await bring(w, `${HOLDER} was appointed.`);
  if (only !== null) await limit(w, document, [only]);
  await w.done("ann", recordLine, {
    ...{ kind: "holds", from: person, to: office, role: null, capacity: "employee", title: null },
    valid: { valid: { from: "2026-01-01", to, precision: "day", zone: ZONE } },
    basis: { passage: { document, extent: paragraph(0) } },
  });
}
/** A breach and the office's letter that undid the act, with what linking the two is told and how the cure then reads. */
async function letterOf(w: World) {
  const { of, its, office } = await begun(w);
  const breach = await judged(w, of, "noncompliant");
  const { piece } = await canceled(w, { on: "2026-08-04", by: office });
  const link = async (undone = piece) => {
    const asked = { breach, norm: its.norm, portion: null, cure: { undone }, why: null };
    const answer = await w.ask("ann", linkCure, asked);
    return answer.ok ? "linked" : [answer.code, answer.facts?.map((one) => ("code" in one ? one.code : null))];
  };
  const told = async (who: Who = "ann") =>
    (await seenBy(w, breach, who)).curedBy.map((one) => [one.stands, one.because, one.withheld]);
  return { office, link, told };
}
const REFUSED = ["not_a_cure", ["not_the_office"]];
const STANDS = [[true, null, false]];

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:s9p9w3 — Words or a day that a member enters from a passage are held against its text, and told as the document's own only where they were found there
  "a letter isn't the office's own by words found to name neither the office nor whoever held it then, and is again once they do":
    async (state, env) => {
      const w = world(state, env);
      const { office, link, told } = await letterOf(w);
      await holds(w, office, "2026-12-31");
      const names = namesReadOf(w);
      names.has = "none";
      assert.deepEqual(await link(), REFUSED);
      assert.deepEqual(names.asked, [OFFICE, HOLDER]);
      names.has = "one";
      assert.equal(await link(), "linked");
      assert.deepEqual(await told(), STANDS);
      names.has = "none";
      assert.deepEqual(await told(), [[false, "not_the_office", false]]);
      // Where it can't be told whom the words name, they count.
      // canon:8ghvb1 — Undetermined is a first-class answer
      names.has = null;
      assert.deepEqual(await told(), STANDS);
    },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:n8z056 — A line carries validity in the common form; a missing end date is "not stated", never "current"
  "while it isn't known who held the office other words count, and a day alone never does": async (state, env) => {
    const w = world(state, env);
    const { office, link, told } = await letterOf(w);
    const names = namesReadOf(w);
    names.has = "day_alone";
    assert.deepEqual(await link(), REFUSED, "nobody is known to have held it");
    names.has = "none";
    assert.equal(await link(), "linked");
    await holds(w, office, null);
    assert.deepEqual(await told(), STANDS, "who holds it states no end");
    assert.deepEqual(names.asked, [OFFICE]);
    names.has = "day_alone";
    assert.deepEqual(await told(), [[false, "not_the_office", false]]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who held the office by a paper that not all of the team see is told to nobody by how the cure reads": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, link, told } = await letterOf(w);
    await holds(w, office, "2026-12-31", DUES);
    const names = namesReadOf(w);
    names.has = "none";
    assert.equal(await link(), "linked");
    for (const who of ["ann", "bo"] as const) assert.deepEqual(await told(who), STANDS, who);
    assert.deepEqual(names.asked, [OFFICE]);
  },

  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:vehp3e — Each participant cites the attestation that states it
  "what another paper says of a letter doesn't make it the office's own": async (state, env) => {
    const w = world(state, env);
    const { office, link } = await letterOf(w);
    namesReadOf(w).has = "one";
    const { document: letter } = await bring(w, "Of 2026-08-05: the contract is canceled.");
    const on = { passage: { document: letter, extent: paragraph(0) }, kind: "issued", value: day("2026-08-05") };
    const { id: datedFact } = await w.done("ann", askForDate, { ...on, method: "read" } as never);
    const { document: gazette } = await bring(w, "The Gazette: the office wrote that letter.");
    const said = { datedFact, passage: { document: gazette, extent: paragraph(0) } };
    const own = await w.done("ann", holdEvent, {
      ...{ kind: "termination", status: "scheduled", where: null, concerns: [], within: null },
      attestation: said,
    } as never);
    const author = { event: own.id, entity: office, role: "author", vote: null };
    const [first] = own.attestations;
    await w.done("ann", addParticipant, { ...author, attestation: first?.id ?? "" });
    const undone = await passage(w, letter);
    assert.deepEqual(await link(undone), REFUSED);
    const held = await w.done("ann", attest, { event: own.id, attestation: { datedFact, passage: null } } as never);
    const added = held.attestations.find(({ id }) => id !== first?.id)?.id ?? assert.fail("it isn't attested anew");
    await w.done("ann", addParticipant, { ...author, attestation: added });
    assert.equal(await link(undone), "linked");
  },
});
