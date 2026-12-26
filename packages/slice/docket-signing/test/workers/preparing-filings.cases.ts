import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import { fileToDocket, type HomeDetailsPrinted } from "@civicsmith/slice-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf } from "@civicsmith/world-docket";
import { fileOf, MINUTES, published } from "@civicsmith/world-docket/cases";
import { prepareEntry } from "../../contract.ts";
import { bodyOf, filesOf, placedAlone, placedBeside, prepared, redacted, unprepared, zipOf } from "./support.ts";
import { type World, world } from "./world.ts";

const LETTER = "We answer the case in full.\n";
/** A letter the person the case names sent, filed to be public. */
async function letterFiled(w: World, of: Id<"CASE">, over: { readonly namesPrivatePerson?: boolean } = {}) {
  const document = await w.read(LETTER);
  const states = {
    kind: "response",
    case: of,
    edition: 1,
    reason: "They wrote to us.",
    inPlaceOf: null,
    homeDetails: "none",
    from: { who: "subject", name: "Dana Whitfield" },
    received: w.today(),
    origin: "a letter by post",
    contests: true,
    namesPrivatePerson: false,
    where: { on: "public" },
    ...over,
  } as const;
  const { filing } = await w.done("ann", fileToDocket, { states, rests: { document, came: null } });
  return { filing, document };
}
const disclosing = (
  of: Id<"CASE">,
  document: Id<string>,
  origin: string | null,
  printed: HomeDetailsPrinted | null = { is: "none" },
) =>
  ({
    place: "disclosure",
    case: of,
    edition: 1,
    says: "We hold a stake in the port.",
    drafted: null,
    document: { document, origin, printed },
    answers: null,
  }) as const;

export const Cases = casesObject({
  // canon:yq4kcs — Only the submitter redacts its own material
  "a response goes whole as it was sent, and is no receipt where it says nothing that is held back": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of);
    const whole = await prepared(w, { place: "filing", filing });
    const { from, received, captured } = bodyOf(whole, "response");
    assert.deepEqual([from, received], [{ who: "subject", name: "Dana Whitfield" }, w.today()]);
    assert.deepEqual([captured.sha256, captured.copy, captured.carried], [fileOf(LETTER), null, true]);
    assert.deepEqual([whole.told.copy?.cleaned, whole.told.copy?.printed], [null, null]);
    assert.equal(whole.told.pointsToOriginal, false);
    const reason = "It names somebody who holds no office.";
    assert.equal(await w.refused("bo", prepareEntry, { place: "receipt", filing, reason }), "receipt_not_fitting");
    assert.deepEqual(await unprepared(w, { place: "response_withdrawn", filing }), {
      code: "filing_barred",
      tells: [["bar", "not_withdrawn"]],
    });
    assert.equal(await w.refused("bo", prepareEntry, { place: "filing", filing: "DFIL-none" }), "filing_unknown");
    assert.equal(await w.refused("cy", prepareEntry, { place: "filing", filing }), "not_an_owner");
  },

  // canon:ytjbfz — A subject's reply naming a private person is listed as received, without its text, and the subject asked to resend
  "a response that names a private person goes as a receipt alone, which tells nothing of it": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of, { namesPrivatePerson: true });
    assert.deepEqual(await unprepared(w, { place: "filing", filing }), {
      code: "filing_barred",
      tells: [["bar", "names_private_person"]],
    });
    const reason = "It names somebody who holds no office.";
    const receipt = await prepared(w, { place: "receipt", filing, reason });
    assert.deepEqual(bodyOf(receipt, "receipt"), {
      kind: "receipt",
      shelf: "listed",
      from: { who: "subject", name: "Dana Whitfield" },
      received: w.today(),
      reason,
    });
    assert.equal(receipt.told.copy, null);
    await placedAlone(w, receipt);
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is ever published
  "a document of the owner's own waits until somebody has looked for a home in it": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("stake", "The stake is ten shares.\n");
    assert.deepEqual(await unprepared(w, disclosing(of, document, null, null)), {
      code: "document_barred",
      tells: [["bar", "home_not_looked_for"]],
    });
    const { told } = await prepared(w, disclosing(of, document, null));
    assert.deepEqual([told.copy?.cleaned, told.copy?.printed], [null, { is: "none" }]);
    assert.equal(told.pointsToOriginal, false, "the file is the original itself");
    assert.equal(
      await w.refused("bo", prepareEntry, disclosing(of, "INFO-none" as Id<string>, null)),
      "document_unknown",
    );
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  "an owner is told where an entry's address would show what its copy leaves out": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const covered = { is: "covered" } as const;
    const page = "https://city.example.org/roll";
    const roll = await w.fetched("roll", "Pat lives at 12 Elm Street.\n");
    const copy = await redacted(w, roll, bytesOf("Pat lives at [covered].\n"));
    const pointsAt = async (document: Id<string>, origin: string, printed: HomeDetailsPrinted = covered) =>
      (await prepared(w, disclosing(of, document, origin, printed))).told.pointsToOriginal;
    assert.equal(await pointsAt(copy, `the roll at ${page}`), true);
    assert.equal(await pointsAt(copy, "the city's roll, as the clerk gave it"), false);

    // An archive's file is the team's own copy only where the original archive didn't hold it so.
    const files = { "same.txt": "Ten votes.\n", "roll.txt": "Pat lives at 14 Elm Street.\n" };
    const archive = await w.brought(zipOf(files), { name: "roll.zip" });
    await w.settle();
    const cut = await redacted(w, archive, zipOf({ ...files, "roll.txt": "Pat lives at [covered]!\n" }));
    const held = await filesOf(w, cut);
    assert.equal(await pointsAt(held["roll.txt"] ?? cut, page), true);
    assert.equal(await pointsAt(held["same.txt"] ?? cut, page, { is: "none" }), false);
  },

  // canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
  "a document deleted from a case as unlawful to hold is not brought again": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    const [paper] = finding.papers;
    const material = fileOf(MINUTES);
    const reason = "It may not be held by anyone.";
    const ground = { is: "unlawful_to_hold" } as const;
    await placedBeside(w, of, { kind: "document_deletion", shelf: "listed", material, ground, reason });
    const again = await unprepared(w, disclosing(of, paper?.document ?? assert.fail("the case has no paper"), null));
    assert.deepEqual([again.code, again.tells.find(([name]) => name === "entry")], ["material_unlawful", ["entry", 1]]);
  },
});
