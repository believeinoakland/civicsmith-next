// Bringing a case in from its publisher's own page: what comes, what does not and why, and where it goes.
import assert from "node:assert/strict";
import { type Instant, sha256 } from "@civicsmith/kernel-grammar";
import { receiptsOf } from "@civicsmith/kernel-provenance";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import {
  bytesOf,
  type CasesEnv,
  caseOf,
  DAY,
  DREDGED,
  dredging,
  finding,
  gate,
  HOUR,
  LEASE,
  LEASED,
  LOCKED,
  legOnLetter,
  letter,
  MINUTE,
  MINUTES,
  newKey,
  type Packed,
  Publisher,
  pack,
  pathOf,
  publishOurs,
  survey,
  tampered,
  type World,
  world,
} from "./support.ts";

const order = { case: "CASE-2026-4k7m2p9qa3xtn6bw" } as const;
type Failed = Extract<C.Bringing, { state: "failed" }>;
const why = (given: C.Bringing): string => (given.state === "failed" ? given.why : given.state);
const failed = (given: C.Bringing): Failed =>
  given.state === "failed" ? given : assert.fail(`it did not fail: ${JSON.stringify(given)}`);
/** A copy that publishes the case, and the second edition of it where one is wanted. */
async function published(w: World, editions = 1): Promise<{ theirs: Publisher; first: Packed; second: Packed }> {
  const theirs = await Publisher.at(w);
  const first = await pack(caseOf(), theirs.key);
  const second = await pack(caseOf({}, first.document), theirs.key);
  theirs.publish(first);
  if (editions > 1) theirs.publish(second);
  return { theirs, first, second };
}
/** Ends what a member's bringing in asks a source that never answers. */
const wearOut = (w: World) => w.pass(2 * DAY);

export const Cases = casesObject({
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  // canon:t036mr — An imported case is read-only, and its findings are confirmed on import
  "a case asked for by its address comes in whole, recreated, and shown to be its team's": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first } = await published(w);
    const begun = await w.done("ann", C.importFromAddress, {
      address: theirs.casePage(),
      edition: null,
      into: "beside",
      again: false,
    });
    assert.deepEqual([begun.state, begun.case, begun.by], ["coming", null, "ann"]);
    await w.settle();
    const came = await w.bringing(begun.bringing);
    const at = w.editionIn(came);
    assert.deepEqual(
      [came.case, came.files, came.state === "done" && came.held],
      [{ team: "harbor-watch", case: order.case, edition: 1 }, [], "new"],
    );
    const edition = await w.shown(at);
    assert.equal(edition.shown, "shown");
    assert.deepEqual(edition.marks, { findings: 3, recreated: 3, recreated_in_part: 0, did_not_recreate: 0 });
    assert.deepEqual(
      [edition.title, edition.document, edition.manifest, edition.broughtBy, edition.from, edition.checking],
      ["The harbor lease", sha256(first.text), sha256(first.manifestText), "ann", theirs.casePage(), false],
    );
    assert.equal(edition.limit, "recreating_is_not_endorsing");
    assert.equal(edition.sourceBar?.capture, "B");
    assert.deepEqual(edition.publisher.lists, "this_text");
    assert.deepEqual(edition.says?.identity, theirs.identity());
    const findings = await w.findings(at);
    assert.deepEqual(
      findings.map(({ ref, mark, role, published: strength }) => [ref.finding, role, mark, strength === null]),
      [
        [LEASED, "relied_on", "recreated", false],
        [DREDGED, "supporting", "recreated", false],
        [LOCKED, "beneath", "recreated", true],
      ],
    );
    const { items } = await w.done("ann", C.importedCalculations, { at, after: null, limit: 5 });
    assert.deepEqual([items.length, items[0]?.check?.result], [1, "recreated"]);
    const read = await C.importedDocument(w.importing, await w.as("bo"), at);
    assert.ok(read.ok && read.value.document.title === "The harbor lease");
    // Everything was asked of the publisher's own host, but for the timestamps of what was filed.
    const hosts = w.asked.filter((address) => !address.includes("timestamp") && !address.includes("rfc3161"));
    assert.deepEqual([...new Set(hosts.map((address) => new URL(address).host))], ["harbor.example.org"]);
  },

  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  "a case whose archives are still being written, or can't be had, comes in file by file": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    theirs.publish(await pack(caseOf(), theirs.key), { archives: "being_written" });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    assert.equal((await w.shown(at)).marks.recreated, 3);

    const other = await Publisher.at(w, "pier.example.org");
    other.slug = "pier-watch";
    const theirCase = await pack(
      caseOf({ team: { slug: "pier-watch", address: "https://pier.example.org/" } as never }),
      other.key,
    );
    other.publish(theirCase);
    for (const part of theirCase.parts) w.pages.set(other.fileAt(sha256(part)), { status: 500 });
    const begun = await w.bring(other.casePage());
    assert.equal(begun.state, "coming");
    await wearOut(w);
    assert.equal((await w.shown(w.editionIn(await w.bringing(begun.bringing)))).marks.recreated, 3);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an archive broken off is taken up again where it stopped": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, first } = await published(w);
    const [archive] = first.parts;
    assert.ok(archive !== undefined);
    // Larger than one piece, so that something of it is held when it breaks off.
    const digest = sha256(archive);
    w.pages.set(theirs.fileAt(digest), { body: archive, etag: `"${digest}"`, breaks: 200 });
    const begun = await w.bring(theirs.casePage());
    assert.ok(begun.state === "coming" && begun.waits?.why === "source_failed");
    w.pages.set(theirs.fileAt(digest), { body: archive, etag: `"${digest}"` });
    await w.pass(HOUR);
    w.editionIn(await w.bringing(begun.bringing));
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "a file its publisher deleted, one that never comes and one that is gone are each said, with why": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const packed = await pack(caseOf(), theirs.key);
    theirs.publish(packed, {
      archives: "being_written",
      stamps: [
        {
          at: "2026-12-10T10:00:00.000Z" as Instant,
          is: "document_deleted",
          material: LEASE,
          ground: "unlawful_to_hold",
          entry: 1,
          reason: "It names a child.",
        },
      ],
    });
    const minutes = packed.document.materials[0]?.sha256 ?? assert.fail();
    w.pages.set(theirs.fileAt(minutes), { status: 404 });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    assert.deepEqual(
      (await w.materials(at)).map(({ held }) => held),
      [
        { state: "not_come", cause: { why: "source_refused" } },
        { state: "not_come", cause: { why: "deleted_there", by: { case: "CASE-2026-4k7m2p9qa3xtn6bw", entry: 1 } } },
      ],
    );
    // Nothing deleted was asked for.
    assert.ok(!w.asked.includes(theirs.fileAt(LEASE)));
    const edition = await w.shown(at);
    assert.deepEqual([edition.marks.recreated, edition.marks.recreated_in_part], [0, 3]);
    const [lease] = await w.findings(at);
    const parts = (lease?.gaps.first ?? []).flatMap(({ is }) => (is.code === "file_missing" ? [is.cause.why] : []));
    assert.deepEqual([...new Set(parts)].sort(), ["source_refused"]);
  },

  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  "why nothing came is said, and says nothing of the case": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs, first } = await published(w);
    assert.equal(why(await w.bring(theirs.casePage(7))), "not_published_there");
    w.hosts.add("news.example.org");
    assert.equal(why(await w.bring(theirs.casePage().replace("harbor", "news"))), "not_a_public_page");
    theirs.serve("/public/cases/CASE-2026-4k7m2p9qa3xtn6bw/editions/9?as=data", {
      body: new TextEncoder().encode("<!doctype html><p>Hello"),
    });
    assert.equal(why(await w.bring(theirs.casePage(9))), "not_a_public_page");
    // A text whose format this copy doesn't read is refused before anything more of the case is asked for.
    const later = { ...first, text: first.text.replaceAll("civicsmith-case/1", "civicsmith-case/9") };
    const [sound] = theirs.editions;
    assert.ok(sound !== undefined);
    theirs.editions[0] = { ...sound, pack: later };
    theirs.refresh();
    const asked = w.asked.length;
    const unread = failed(await w.bring(theirs.casePage()));
    assert.deepEqual([unread.why, unread.opening?.code], ["case_format_unknown", "case_format_unknown"]);
    assert.ok(!w.asked.slice(asked).some((address) => address.includes("/files/")));
    const silent = await w.bring("https://gone.example.org/public/cases/CASE-2026-4k7m2p9qa3xtn6bw");
    assert.ok(silent.state === "coming" && silent.waits?.why === "source_failed" && silent.waits.until !== null);
    await wearOut(w);
    assert.equal(why(await w.bringing(silent.bringing)), "source_failed");
  },

  "an address that names no case of a team's copy is refused as it is given": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const asked = { address: theirs.casePage(), edition: null, into: "beside", again: false } as const;
    const refused = (over: object, who: "ann" | "run" = "ann") =>
      w.refused(who, C.importFromAddress, { ...asked, ...over });
    assert.equal(await refused({ address: "ftp://harbor.example.org/" }), "address_not_https");
    assert.equal(await refused({ address: theirs.address("/") }), "no_case_there");
    assert.equal(await refused({ address: theirs.address("/public/files/elsewhere") }), "no_case_there");
    assert.equal(await refused({ into: { into: "IMPT-2026-4k7m2p9qa3xtn6bw" } }), "import_unknown");
    assert.equal(await refused({ address: theirs.casePage().replace("harbor.example", "team.example") }), "own_host");
    assert.notEqual(await refused({}, "run"), "accepted");
    w.here.idle.add("ann");
    assert.equal(await refused({}), "capability_missing");
    assert.equal(await w.atDoor("ann", "import_from_address", { address: 7 }), "arguments_malformed");
  },

  // canon:ctgmk2 — A case file is imported into a new, read-only project; a newer edition arrives beside the old
  "a newer edition of the same publisher stands beside the old, and the same one is held already": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs } = await published(w, 2);
    const first = w.editionIn(await w.bring(theirs.casePage(1)));
    const second = w.editionIn(await w.bring(theirs.casePage()));
    assert.deepEqual([second.imported, second.edition], [first.imported, 2]);
    const again = await w.bring(theirs.casePage(1));
    assert.ok(again.state === "done" && again.held === "already" && again.edition.edition === 1);
    const { items } = await w.done("bo", C.importedCases, { after: null, limit: 10 });
    assert.deepEqual(
      items.map((one) => [
        one.imported,
        one.team,
        one.displayName,
        one.newest?.edition,
        one.editions,
        one.disagreesWith,
      ]),
      [[first.imported, "harbor-watch", "Harbor Watch", 2, 2, []]],
    );
    const { items: editions } = await w.done("ann", C.importedEditions, {
      imported: first.imported,
      after: null,
      limit: 1,
    });
    assert.deepEqual(
      editions.map(({ edition }) => edition),
      [2],
    );
    assert.equal((await w.done("ann", C.importedEdition, { imported: first.imported, edition: null })).edition, 2);
    // The older one says that a newer was published, and that it is held.
    const { newer } = (await w.shown(first)).publisher;
    assert.deepEqual([newer?.edition, newer?.held, newer?.verifiedBy], [2, true, "signed_text"]);
    assert.deepEqual(newer?.whatChanged, ["We corrected the date of the vote."]);
  },

  // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  "copies that disagree are kept apart, each naming the other, and none takes another's place": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs, first } = await published(w);
    const true1 = w.editionIn(await w.bring(theirs.casePage()));
    // Another text under the same number.
    const forger = await newKey();
    const forged = await pack(caseOf({ title: "Another lease" }), forger);
    const differs = failed(await w.send(forged.parts));
    assert.deepEqual(
      [differs.why, differs.held, differs.given],
      ["edition_differs", sha256(first.text), sha256(forged.text)],
    );
    // A next edition that quotes the true one, by a key nobody vouches for; and one that follows another text.
    const next = await pack(caseOf({}, first.document), forger);
    assert.equal(why(await w.send(next.parts)), "one_publisher_not_shown");
    const strange = await pack(caseOf({}, forged.document), theirs.key);
    assert.equal(why(await w.send(strange.parts)), "case_disagrees");

    const apart = w.editionIn(await w.send(forged.parts, { for: "edition", into: "apart", again: false }));
    assert.notEqual(apart.imported, true1.imported);
    const read = (imported: string) => w.done("ann", C.importedCase, { imported });
    assert.deepEqual((await read(true1.imported)).disagreesWith, [apart.imported]);
    assert.deepEqual((await read(apart.imported)).disagreesWith, [true1.imported]);
    // The forged one is not shown to be the team's, by the page its own text names.
    assert.equal((await w.shown(apart)).shown, "key_not_listed");
    assert.equal(
      why(await w.send(next.parts, { for: "edition", into: { into: true1.imported }, again: false })),
      "one_publisher_not_shown",
    );
    const following = await pack(caseOf({}, forged.document), forger);
    const beside = w.editionIn(await w.send(following.parts));
    assert.equal(beside.imported, apart.imported);
  },

  "an edition that fits two projects waits for a member to name one": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const first = await pack(caseOf(), theirs.key);
    const other = await pack(caseOf({ title: "Another lease" }), theirs.key);
    const one = w.editionIn(await w.send(first.parts));
    const two = w.editionIn(await w.send(other.parts, { for: "edition", into: "apart", again: false }));
    const third = await pack({ ...caseOf({}, first.document), edition: 3 }, theirs.key);
    const unsaid = failed(await w.send(third.parts));
    assert.deepEqual([unsaid.why, [...unsaid.fits].sort()], ["project_unsaid", [one.imported, two.imported].sort()]);
    const named = await w.send(third.parts, { for: "edition", into: { into: two.imported }, again: false });
    assert.equal(w.editionIn(named).imported, two.imported);
  },

  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  "a case in this team's own name is not brought in, and is told as made by somebody else": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const ours = await pack(
      caseOf({ team: { slug: "oakland-team", address: "https://harbor.example.org/" } as never }),
      key,
    );
    const came = await w.send(ours.parts);
    assert.equal(why(came), "not_published_by_us");
    const published = await publishOurs(w);
    assert.equal(why(await w.send((await pack(published.document, key)).parts)), "case_is_ours");
    assert.deepEqual(await w.said(), [
      ["bringing_ended", "in_our_name"],
      ["bringing_ended", "nothing_brought"],
    ]);
    assert.deepEqual(await w.said("bo"), []);
  },

  // canon:zk9t2b — When the member behind a watch or a sweep leaves the team, it pauses until another member takes it over
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a bringing in whose member left waits for another to take it up, and one can be stopped": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const asked = { address: theirs.casePage(), edition: null, into: "beside", again: false } as const;
    const { bringing } = await w.done("bo", C.importFromAddress, asked);
    w.here.left.add("bo");
    await w.settle();
    const waits = await w.bringing(bringing);
    assert.ok(waits.state === "coming" && waits.waits?.why === "member_gone" && waits.waits.until === null);
    assert.deepEqual(await w.said("ann"), [["bringing_paused", "bringing_paused"]]);
    const standing = await C.importsStandingBehind(w.importing)("bo" as never);
    assert.deepEqual(standing, [{ ref: bringing, project: null }]);
    await w.done("ann", C.takeUpBringing, { bringing });
    await w.settle();
    const came = await w.bringing(bringing);
    assert.equal(w.editionIn(came).edition, 1);
    assert.equal(came.by, "bo");
    assert.equal(await w.refused("ann", C.takeUpBringing, { bringing }), "bringing_standing");
    assert.equal(await w.refused("ann", C.stopBringing, { bringing }), "bringing_standing");
    assert.equal(await w.refused("ann", C.stopBringing, { bringing: "BRING-2026-0" }), "bringing_unknown");

    const other = await w.done("ann", C.importFromAddress, {
      ...asked,
      into: "apart",
      edition: 1,
      address: theirs.casePage(1),
    });
    await w.done("ann", C.stopBringing, { bringing: other.bringing });
    await w.settle();
    assert.equal((await w.bringing(other.bringing)).state, "stopped");
    assert.equal((await w.done("ann", C.importedCases, { after: null, limit: 10 })).items.length, 1);
  },

  "a bringing in that failed begins again when it is taken up, and one long over leaves the list": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const { bringing } = await w.bring(theirs.casePage());
    assert.equal(why(await w.bringing(bringing)), "not_a_public_page");
    theirs.publish(await pack(caseOf(), theirs.key));
    await w.done("cy", C.takeUpBringing, { bringing });
    await w.settle();
    const at = w.editionIn(await w.bringing(bringing));
    await w.pass(31 * DAY + MINUTE);
    const listed = async () => (await w.done("ann", C.bringings, { after: null, limit: 10 })).items;
    assert.deepEqual(await listed(), []);
    // A later check of its edition is none of what it asked for.
    await w.done("ann", C.checkAgain, { at, publisher: null });
    await w.settle();
    assert.deepEqual([await listed(), await w.said("cy")], [[], []]);
  },

  // canon:343836 — A write over a stale base is never silently applied
  "one case asked for by two members at once is new to the first and held already for the second": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const asked = { address: theirs.casePage(), edition: null, into: "beside", again: false } as const;
    const first = await w.done("ann", C.importFromAddress, asked);
    const second = await w.done("bo", C.importFromAddress, asked);
    await w.pass(HOUR);
    const [one, two] = [await w.bringing(first.bringing), await w.bringing(second.bringing)];
    assert.deepEqual([one.state === "done" && one.held, two.state === "done" && two.held], ["new", "already"]);
    const at = w.editionIn(two);
    assert.deepEqual(at, w.editionIn(one));
    assert.deepEqual(
      (await w.history(at)).map(({ did }) => did),
      ["checked", "brought_in"],
    );
    assert.ok(!(await w.said("bo")).some(([, code]) => code === "files_added"));
  },

  // canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
  "each file is recorded as fetched by the act, and for the member, that brought it, from where it was": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const lease = pathOf({ is: "original", material: LEASE });
    const packed = await pack(caseOf(), theirs.key, { partOf: (path) => (path === lease ? 2 : 1) });
    theirs.publish(packed);
    const [first, archive] = packed.parts;
    assert.ok(first !== undefined && archive !== undefined);
    const at = w.editionIn(await w.send([first]));
    const added = await w.bring(theirs.casePage(), {}, "bo");
    assert.ok(added.state === "done" && added.held === "added");
    const receipts = receiptsOf(w.provenance, await w.as("ann"), LEASE);
    assert.deepEqual(
      receipts.map(({ fetch }) => [fetch?.onBehalfOf, fetch?.retrievedFrom, fetch?.directedBy]),
      [["bo", theirs.fileAt(sha256(archive)), { directed: "act", kind: "import", act: added.bringing }]],
    );
    const minutes = packed.document.materials[0]?.sha256 ?? assert.fail();
    const [sent] = receiptsOf(w.provenance, await w.as("ann"), minutes);
    assert.deepEqual([sent?.fetch, (await w.shown(at)).broughtBy], [null, "ann"]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an archive that has one file's bytes in another's place takes neither, and both come": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const packed = await pack(caseOf(), theirs.key);
    // The one taken out first is sound, and the other has its bytes.
    const [sound = LEASE, other = LEASE] = [LEASE, MINUTES].sort();
    const at = pathOf({ is: "original", material: other });
    const { parts } = await tampered(packed, { [at]: new TextDecoder().decode(bytesOf(sound)) });
    theirs.publish({ ...packed, parts });
    const edition = w.editionIn(await w.bring(theirs.casePage()));
    assert.deepEqual([(await w.shown(edition)).marks.recreated, w.asked.includes(theirs.fileAt(other))], [3, true]);
  },

  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "an edition held that lacks a file is completed from its address, though its case only names something": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    const document = caseOf({
      chain: [finding(), dredging({ legs: [...dredging().legs, legOnLetter()] }), gate()],
      materials: [...caseOf().materials, letter()],
    });
    const packed = await pack(document, theirs.key);
    const lease = pathOf({ is: "original", material: LEASE });
    const at = w.editionIn(await w.send((await tampered(packed, { [lease]: null })).parts));
    theirs.publish(packed);
    const added = await w.bring(theirs.casePage());
    assert.ok(added.state === "done" && added.held === "added");
    assert.deepEqual(
      (await w.materials(at)).map(({ held }) => held.state),
      ["filed", "filed", "not_carried"],
    );
  },

  // canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
  "a file the publisher serves with other bytes is held as what it is, until the sound one comes": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const theirs = await Publisher.at(w);
    // One small enough to be held as it is read, and one that is not.
    const { material, leg } = survey();
    const large = material.sha256;
    const document = caseOf({
      chain: [finding(), dredging({ legs: [...dredging().legs, leg] }), gate()],
      materials: [...caseOf().materials, material],
    });
    const packed = await pack(document, theirs.key);
    theirs.publish(packed, { archives: "being_written" });
    // The page is longer than the file it is served for.
    w.pages.set(theirs.fileAt(LEASE), { body: new TextEncoder().encode("<!doctype html>We are moving. ".repeat(9)) });
    w.pages.set(theirs.fileAt(large), { body: new Uint8Array(9 * 1024 * 1024).fill(66) });
    const at = w.editionIn(await w.bring(theirs.casePage()));
    const states = async () => (await w.materials(at)).map(({ held }) => held.state);
    assert.deepEqual(await states(), ["filed", "differs", "differs"]);
    const marks = async () => (await w.findings(at)).map(({ mark }) => mark);
    assert.deepEqual(await marks(), ["recreated", "did_not_recreate", "recreated"]);
    theirs.refresh();
    const again = await w.bring(theirs.casePage());
    assert.ok(again.state === "done" && again.held === "added");
    assert.deepEqual([await states(), (await marks())[1]], [["filed", "filed", "filed"], "recreated"]);
  },

  // canon:ndm7nh — The case file's format is published and versioned, under an open specification
  "a case's page that is of another format, too large, malformed or another case's is refused as that": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const page = "/public/cases/CASE-2026-4k7m2p9qa3xtn6bw?as=data";
    const sound = JSON.parse(new TextDecoder().decode((w.pages.get(theirs.address(page)) ?? assert.fail()).body));
    const served = async (given: object | string) => {
      const body = new TextEncoder().encode(typeof given === "string" ? given : JSON.stringify(given));
      theirs.serve(page, { type: "application/json", body });
      return why(await w.bring(theirs.casePage()));
    };
    assert.equal(await served({ ...sound, format: "civicsmith-public/99" }), "public_format_unknown");
    assert.equal(await served({ ...sound, editions: "two" }), "public_page_malformed");
    const other = { ...sound, edition: { ...sound.edition, case: "CASE-2026-aaaaaaaaaaaaaaaa" } };
    assert.equal(await served(other), "public_page_other");
    const large = `${JSON.stringify(sound).slice(0, -1)},"more":"${"x".repeat(33_600_000)}"}`;
    assert.equal(await served(large), "public_page_too_large");
  },

  // canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
  // canon:9vj5qy — A pacing refusal is a fact about the team's copy, never about the source
  "a bringing in waits for its member's browser to be read, or for the team's to have requests again": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const asked = { address: theirs.casePage(), edition: null, into: "beside", again: false } as const;
    const { bringing } = await w.done("ann", C.importFromAddress, asked);
    w.here.browser = { code: "browser-full", until: new Date(w.clock.now() + HOUR).toISOString() };
    await w.settle();
    const full = await w.bringing(bringing);
    assert.ok(full.state === "coming" && full.waits?.why === "requests_spent" && full.waits.until !== null);
    w.here.browser = null;
    // As in a copy put back, in which no member's browser has been read.
    w.empty("intake_fetch", "browser");
    await w.pass(2 * HOUR);
    const unread = await w.bringing(bringing);
    assert.ok(unread.state === "coming" && unread.waits?.why === "browser_unread" && unread.waits.until === null);
    assert.deepEqual(await w.said(), [["bringing_ended", "waits_for_member"]]);
    await w.done("ann", C.takeUpBringing, { bringing });
    await w.settle();
    w.editionIn(await w.bringing(bringing));
  },

  // canon:97q32s — A member authors every transition that binds
  "no act is taken without its member's own signed-in session": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const { theirs } = await published(w);
    const at = w.editionIn(await w.bring(theirs.casePage()));
    const { imported } = at;
    const [bringing, reason] = ["BRING-2026-0", "x"];
    const acts: readonly (readonly [unknown, object])[] = [
      [C.importFromAddress, { address: theirs.casePage(), edition: null, into: "beside", again: false }],
      [C.openBringing, { what: { for: "missing", at }, publisher: null }],
      [C.addFile, { bringing, name: null, bytes: 1 }],
      [C.putPiece, { bringing, file: 1, index: 0, bytes: new Uint8Array(1) }],
      [C.finishFiles, { bringing }],
      [C.completeWith, { at, document: "INFO-2026-0" }],
      [C.takeUpBringing, { bringing }],
      [C.stopBringing, { bringing }],
      [C.checkAgain, { at, publisher: null }],
      [C.fileMaterials, { at, reason }],
      [
        C.applyOwnStatement,
        {
          at,
          under: null,
          finding: LEASED,
          leg: 0,
          by: { of: "case", statement: "S" },
          effect: { did: "excluded" },
          reason,
        },
      ],
      [C.takeOffStatement, { application: "x", reason }],
      [C.acceptImported, { at, seen: "x", findings: "all", gaps: [], checked: "x", reason, credit: "team" }],
      [C.withdrawAcceptance, { at, findings: "all", reason }],
      [C.keepAcceptance, { at, seen: "x", gaps: [], reason }],
      [C.flagImported, { at, finding: null, issue: "x" }],
      [C.clearFlag, { flag: "x", reason }],
      [C.watchDocket, { imported, publisher: null }],
      [C.stopWatching, { imported }],
      [C.readDocketNow, { imported }],
      [C.startRerun, { project: "x", at }],
      [C.endRerun, { rerun: "x" }],
      [C.pairFinding, { rerun: "x", finding: LEASED, question: "x", paired: true }],
      [C.expungeImported, { at, what: { at: "edition" }, ground: { ground: "unlawful_to_hold" }, reason }],
    ];
    const before = await w.shown(at);
    for (const [op, args] of acts)
      assert.equal(
        await w.refused("unsigned", op as typeof C.finishFiles, args as never),
        "not_a_session",
        (op as typeof C.finishFiles).description.name,
      );
    assert.deepEqual(await w.shown(at), before);
  },
});
