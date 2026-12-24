// Whom a case protects: a source who asked not to be named, a person whose home address stands in a document, and whoever
// a member's own matter is about. And that a review copy says of a draft what the checks say.
import assert from "node:assert/strict";
import { arrivalsOf } from "@civicsmith/intake-capture";
import { recordGiver, sayKnowsSource } from "@civicsmith/intake-sources";
import { type CaseDocument, readCaseDocument } from "@civicsmith/slice-case-document";
import { readReviewCopy } from "@civicsmith/slice-case-drafts";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { publish } from "./editions.ts";
import { DAY, id, MINE, TIPS, value, type World, world } from "./support.ts";

const documentIn = async (w: World, preparation: string, project = TIPS): Promise<CaseDocument> => {
  const { text } = await w.done("ann", C.readPrepared, { project, preparation });
  return value(readCaseDocument(text ?? ""));
};

export const Cases = casesObject({
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  // canon:c9t9tb — A published case that relies on a withheld source says why, who vouches, how the source knows, and what independent evidence supports it
  "a source who is not named is protected in everything the case tells, and is explained": async (state, env) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Was the harbor lease paid?");
    const letter = await w.read("The port kept no receipt for the lease.");
    const [arrival] = arrivalsOf(w.capturing, id(letter));
    const { source } = await w.done("ann", recordGiver, {
      document: letter,
      arrived: arrival?.at ?? "",
      giver: "someone_new",
      reason: "They asked not to be named.",
    });
    await w.attest(letter);
    await w.cite(asked, letter);
    await w.version(asked, "second");
    await w.conclude(asked, "second", {}, "ann");
    const draft = await w.drafted(asked);
    assert.ok((await w.wants(draft)).includes("how_they_know"));
    const { notices } = await w.check(draft);
    assert.ok(notices.some((one) => one.notice === "came_in_today" && one.document === letter));
    // A new timestamp would tell that it was in by then, so it waits for the day to end.
    const { made } = await w.done("ann", C.readyEvidence, { project: TIPS, draft, after: null });
    assert.equal(made.find((one) => one.document === letter)?.waits, true);
    w.clock.advance(DAY);
    if ((await w.wants(draft)).includes("knows_source"))
      await w.done("ann", sayKnowsSource, { source: source ?? "", knows: true });
    const how = { project: TIPS, draft, material: letter };
    const other = { ...how, material: asked, knows: { notSafeToSay: true } as const };
    assert.equal(await w.refused("ann", C.sayHowTheyKnow, other), "not_in_the_case");
    await w.done("ann", C.sayHowTheyKnow, { ...how, knows: { words: "They kept the port's ledger." } });
    await w.ready(draft);
    const { preparation } = await w.prepare(draft);
    const made_ = await documentIn(w, preparation);
    const stated = made_.materials.find((one) => one.document === letter);
    assert.ok(stated?.source !== null && stated !== undefined && "withheld" in stated.source);
    assert.deepEqual(stated.source.knows, { words: "They kept the port's ledger." });
    // Nothing of that day tells an hour.
    const day = (arrival?.at ?? "").slice(0, 10);
    assert.ok(!JSON.stringify(made_).includes(`${day}T`), "an hour of that day is told");
    // What was said changes, and the check goes with it.
    await w.done("ann", C.sayHowTheyKnow, { ...how, knows: { notSafeToSay: true } });
    assert.ok(w.voidedBy(preparation)?.includes("source_lapsed"));
  },

  // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address
  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none is published, but for a home address in two cases
  "a home address is covered in what travels, and is left visible only with a reason": async (state, env) => {
    const w = await world(state, env);
    const text =
      "Mr. Alder Finch lives at 1421 Juniper Street, and may be called at 510-555-0143. The lease was not paid.";
    const { asked, document } = await w.evidenced("Was the harbor lease paid?", TIPS, text);
    await w.conclude(asked, "first", {}, "ann");
    const draft = await w.drafted(asked);
    const on = { project: TIPS, draft, document };
    const { found, shown } = await w.done("ann", C.homeDetails, on);
    assert.equal(found.length, 2);
    await w.ready(draft);
    const { preparation } = await w.prepare(draft);
    const stated = (await documentIn(w, preparation)).materials[0];
    assert.equal(stated?.travels.as, "covered_copy");
    const { text: made } = await w.done("ann", C.readPrepared, { project: TIPS, preparation });
    assert.ok(!made?.includes("1421 Juniper") && !made?.includes("555-0143"));
    // Every file it is owed is one that leaves them out, which publishing it reads.
    await publish(w, preparation);
    const street = found.find((one) => one.what === "home_address")?.key ?? "";
    const phone = found.find((one) => one.what === "phone_number")?.key ?? "";
    const next = await w.drafted(asked);
    const now = await w.done("ann", C.homeDetails, { ...on, draft: next });
    assert.equal(typeof shown, "string");
    const leaving = {
      ...on,
      draft: next,
      shown: now.shown,
      reason: "Whether he lives in the district is the question.",
    };
    assert.equal(
      await w.refused("ann", C.leaveVisible, { ...leaving, detail: { found: phone } }),
      "number_stays_covered",
    );
    const left = await w.done("ann", C.leaveVisible, { ...leaving, detail: { found: street } });
    assert.equal(left.found.find((one) => one.key === street)?.inTheCase.as, "left_visible");
    assert.ok((await w.check(next)).notices.some((one) => one.notice === "left_visible"));
  },

  // canon:10edsg — A member's own matter with a public body is helped in a hidden project of their own, and nothing about the private person is ever published
  "in a member's own matter an owner says that no private person is in it, and none may be named": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { asked } = await w.evidenced("Was the harbor lease paid?", MINE);
    await w.conclude(asked, "first", { project: MINE }, "ann");
    const draft = await w.drafted(asked, MINE);
    assert.ok((await w.wants(draft, MINE)).includes("own_matter_stated"));
    await w.ready(draft, MINE);
    assert.deepEqual(await w.wants(draft, MINE), []);
    const person = { key: null, name: "Alder Finch", basis: "private_party", cites: [] };
    await w.write(draft, { people: [person] }, "ann", MINE);
    const checked = await w.check(draft, "ann", MINE);
    assert.ok(checked.faults.some((one) => one.check === "person_without_basis" && one.name === "Alder Finch"));
    // It moved, so it is stated again.
    assert.ok(checked.wants.some((one) => one.want === "own_matter_stated"));
  },

  // canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a review copy lists what the checks say, and names no person to who may not be told": async (state, env) => {
    const w = await world(state, env);
    const { asked, document } = await w.evidenced("Was the harbor lease paid?");
    await w.conclude(asked, "first", {}, "ann");
    const draft = await w.drafted(asked);
    await w.write(draft, { account: [{ text: "Alder Finch did not pay.", cites: [], as: "fact", framedBy: null }] });
    const copy = await w.done("ann", readReviewCopy, { project: TIPS, draft });
    const said = JSON.stringify(copy);
    assert.ok(said.includes("sentence_fact_not_cited") && said.includes("self_attested_undisclosed"));
    // What it was drawn from goes when a document does.
    assert.ok(w.keeps("What a clerk wrote of").length > 0);
    await w.expungeDocument(document);
    await w.settle();
    const after = await w.done("ann", readReviewCopy, { project: TIPS, draft });
    assert.ok(!JSON.stringify(after).includes("What a clerk wrote of"));
  },
});
