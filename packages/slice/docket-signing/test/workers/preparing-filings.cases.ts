import assert from "node:assert/strict";
import { recordGiver, sourcesOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { fileToDocket, readFiling } from "@civicsmith/slice-docket";
import type { HomeDetailsPrinted } from "@civicsmith/slice-docket-documents";
import { casesObject } from "@civicsmith/workers-test/cases";
import { actor, bytesOf, DUES } from "@civicsmith/world-docket";
import { fileOf, MINUTES, published } from "@civicsmith/world-docket/cases";
import { prepareEntry } from "../../contract.ts";
import {
  bodyOf,
  filesOf,
  LETTER,
  letterFiled,
  placedAlone,
  placedBeside,
  prepared,
  redacted,
  unprepared,
  zipOf,
} from "./support.ts";
import { world } from "./world.ts";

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

  // canon:86xy7f — An outsider's reply that holds a whole standard that is sold is listed as received, without its text, and the sender asked to send it again without it
  "a response with a whole standard that is sold in it goes as a receipt alone, once a member has looked": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const { filing } = await letterFiled(w, of);
    const document = (await w.done("ann", readFiling, { filing })).document ?? assert.fail("it rests on nothing");
    const asked = { place: "receipt", filing, reason: "A standard that is sold came with it." } as const;
    w.sold.set(document, { heldBack: null, whole: null, lookWith: [], lacking: null });
    const tells = [["bar", "standard_not_looked_for"]];
    assert.deepEqual(await unprepared(w, { place: "filing", filing }), { code: "filing_barred", tells });
    assert.deepEqual(await unprepared(w, asked), { code: "receipt_not_fitting", tells });
    w.sold.set(document, { heldBack: true, whole: true, lookWith: [], lacking: null });
    assert.deepEqual(await unprepared(w, { place: "filing", filing }), {
      code: "filing_barred",
      tells: [["bar", "holds_whole_standard"]],
    });
    const receipt = await prepared(w, asked);
    assert.equal(bodyOf(receipt, "receipt").reason, asked.reason);
    await placedAlone(w, receipt);
  },

  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "an owner is told of a person whom a member's words in a filing name": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const person = await w.entity("person", "Pat Quillfeather");
    const says = "The case leaves out that Pat Quillfeather was paid.";
    const files = { kind: "disclosure", case: of, edition: 1, reason: "It bears on the lease.", says } as const;
    const states = { ...files, drafted: null, origin: null, printed: null };
    const { filing } = await w.done("ann", fileToDocket, { states, rests: null });
    const { told } = await prepared(w, { place: "filing", filing });
    assert.deepEqual(
      told.persons.map((one) => JSON.stringify(one).includes(person)),
      [true],
    );
  },

  // canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
  "a document of the owner's own waits until somebody has looked for a home in it": async (state, env) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const document = await w.fetched("stake?sig=1", "The stake is ten shares.\n");
    assert.deepEqual(await unprepared(w, disclosing(of, document, null, null)), {
      code: "document_barred",
      tells: [["bar", "home_not_looked_for"]],
    });
    assert.deepEqual(await unprepared(w, disclosing(of, document, "the clerk's\u0007 office")), {
      code: "text_malformed",
      tells: [["field", "origin"]],
    });
    // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
    const where = { office: "The clerk's counter" };
    assert.deepEqual(
      await unprepared(w, disclosing(of, document, null, { is: "public", where: { address: "there" }, home: "none" })),
      {
        code: "text_malformed",
        tells: [["field", "public_at"]],
      },
    );
    const open = await prepared(w, disclosing(of, document, null, { is: "public", where, home: "none" }));
    assert.deepEqual(
      open.told.copy?.publicBy,
      { member: actor("bo"), where },
      "who said it is told before it is signed",
    );
    const person = await w.entity("person", "Pat Quillfeather");
    const { told: named } = await prepared(w, disclosing(of, document, "a letter from Pat Quillfeather"));
    assert.deepEqual(
      named.persons.map((one) => JSON.stringify(one).includes(person)),
      [true],
      "where it came from is the owner's words too",
    );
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
    assert.equal(await pointsAt(copy, `Its page:${page}`), true);
    assert.equal(await pointsAt(copy, `Its page—city.example.org/roll`), true);
    assert.equal(await pointsAt(copy, "the city's roll, as the clerk gave it"), false);
    // The address at which a member says that anybody can get it is meant; one beside another place may be a private link.
    const at = (where: Extract<HomeDetailsPrinted, { is: "public" }>["where"]) =>
      pointsAt(copy, page, { is: "public", where, home: "covered" });
    assert.deepEqual([await at({ address: page }), await at({ office: "The clerk's counter" })], [false, true]);

    // An archive's file is the team's own copy only where the original archive didn't hold it so.
    const files = { "same.txt": "Ten votes.\n", "roll.txt": "Pat lives at 14 Elm Street.\n" };
    const archive = await w.brought(zipOf(files), { name: "roll.zip" });
    const [arrival] = (await w.done("ann", sourcesOf, { document: archive })).arrivals;
    const arrived = arrival?.arrived ?? assert.fail("the archive came by nothing");
    const lies = "It lies at the counter for anybody.";
    await w.done("ann", recordGiver, { document: archive, arrived, giver: "no_one", reason: lies });
    await w.settle();
    const cut = await redacted(w, archive, zipOf({ ...files, "roll.txt": "Pat lives at [covered]!\n" }));
    const held = await filesOf(w, cut);
    assert.equal(await pointsAt(held["roll.txt"] ?? cut, page, { is: "none" }), true);
    assert.equal(await pointsAt(held["same.txt"] ?? cut, page, { is: "none" }), false);
    // Of an archive the owner may not see it is said whatever that is.
    await w.limit(cut, [DUES]);
    assert.equal(await pointsAt(held["same.txt"] ?? cut, page, { is: "none" }), true);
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
