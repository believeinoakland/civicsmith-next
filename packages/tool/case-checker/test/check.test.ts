// Recreating each finding from a case file, and what a fault in each thing it carries comes to.
import assert from "node:assert/strict";
import { test } from "node:test";
import { keyLine } from "@civicsmith/found-signatures";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { type CaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { type CaseFileEntry, CHECKS } from "@civicsmith/slice-case-judging";
import {
  type CaseCheck,
  CHECKER_VERSIONS,
  type CheckOptions,
  type CheckProgress,
  checkCaseFile,
  readPublishedKeys,
} from "../contract.ts";
import {
  ANA_KEY,
  accountOf,
  at,
  BY_SHEET,
  calculated,
  calculation,
  caseOf,
  checked,
  checkOf,
  codes,
  day,
  determined,
  device,
  digest,
  dredging,
  finding,
  GATE,
  gate,
  inOrder,
  instant,
  LEASE,
  LEASE_ID,
  LOCKED,
  leaseDocument,
  leg,
  legOn,
  MINUTES,
  MINUTES_ID,
  MINUTES_TEXT,
  material,
  minutes,
  OPTIONS,
  OWNER,
  of,
  opened,
  PHOTO,
  PHOTO_COPY,
  pack,
  passage,
  photo,
  plain,
  png,
  REGISTER,
  REGISTER_FILE,
  registerRow,
  results,
  rowLeg,
  SIGNED,
  STRANGER,
  TOKEN,
  tampered,
  target,
  tokenOver,
  unnamedMinutes,
  utf8,
  workbook,
  zip,
} from "./support.ts";

/** The lease is relied on; the dredging is supporting; the gate is only rested on, by the dredging. */
const several = caseOf(
  {
    chain: [finding(), dredging({ legs: [leg(LEASE, LEASE_ID, SIGNED), legOn(LOCKED)] }), gate()],
    materials: [minutes(), leaseDocument(), photo()],
  },
  { supporting: ["dredging"] },
);
const file = await pack(several);
const [whole] = file.parts as readonly [Uint8Array];
const ORIGINAL = at({ is: "original", material: MINUTES });
const COPY = at({ is: "copy", material: PHOTO });
const ALL = { lease: "recreated", dredging: "recreated", gate: "recreated" } as const;
const NONE = { lease: "did_not_recreate", dredging: "did_not_recreate", gate: "did_not_recreate" } as const;

const tamperedCheck = async (
  changes: Readonly<Record<string, Uint8Array | string | null>>,
  over: Partial<CheckOptions> = {},
): Promise<CaseCheck> => checked(tampered(file, changes), over);

// canon:q6r1jt — Each finding is "Recreated", "Recreated in part" or "Did not recreate"
test("a sound case recreates every finding, with its role, its strength and the bar, and says what was not shown", async () => {
  const check = await checked(file.parts);
  assert.deepEqual(results(check), ALL);
  assert.deepEqual([check.differs, check.missing, check.otherCopies, check.restsOn], [[], [], [], []]);
  assert.deepEqual(check.checker, CHECKER_VERSIONS);
  assert.deepEqual([check.team, check.case, check.edition], ["harbor-watch", several.case, 1]);
  assert.equal(check.document, file.manifest.document);
  assert.deepEqual(check.notJudged, CHECKS.record);
  const lease = of(check, "lease");
  assert.deepEqual(
    [lease.role, lease.bar, lease.strength],
    ["relied_on", { stands: "meets" }, several.findings[0]?.strength],
  );
  assert.deepEqual([of(check, "dredging").role, of(check, "dredging").bar], ["supporting", null]);
  assert.equal(of(check, "gate").role, "beneath");
  // canon:renb8p — Recreating is not endorsing
  assert.deepEqual(codes(lease.unconfirmed), ["text_not_compared", "timestamp_authority_not_checked"]);
  assert.deepEqual(codes(of(check, "gate").unconfirmed), []);
  assert.deepEqual(of(check, "dredging").beneath, []);
  assert.ok(check.signatures.every(({ state, published }) => state === "holds" && published === "published"));
  // The case's own, three findings' and three documents'.
  assert.equal(check.signatures.length, 7);
  assert.deepEqual(plain(check), check);
});

// ---- files ----

test("a changed file is named as altered, counts against each finding on it and no other, and nothing is judged from it", async () => {
  const check = await tamperedCheck({
    [ORIGINAL]: "%PDF other minutes",
    [at({ is: "extracted_text", material: MINUTES })]: "[]",
  });
  assert.deepEqual(results(check), { ...ALL, lease: "did_not_recreate" });
  assert.deepEqual(codes(of(check, "lease").differs), ["file_altered"]);
  assert.equal(of(check, "lease").differs.length, 2);
  assert.deepEqual(check.differs, []);
});

test("a missing file makes its findings recreated in part, and names what to fetch; supplied, it completes them", async () => {
  const parts = tampered(file, { [ORIGINAL]: null });
  const check = await checked(parts);
  assert.deepEqual(results(check), { ...ALL, lease: "recreated_in_part" });
  assert.deepEqual(of(check, "lease").missing, [
    {
      code: "file_missing",
      path: ORIGINAL,
      entry: { is: "original", material: MINUTES },
      wanted: MINUTES,
      part: 1,
    },
  ]);
  assert.deepEqual(results(await checked(parts, {}, [utf8("%PDF the minutes")])), ALL);
});

test("a file of the case as a whole that is missing counts for every finding", async () => {
  const check = await tamperedCheck({ [at({ is: "complete_edition" })]: null });
  assert.deepEqual([...new Set(Object.values(results(check)))], ["recreated_in_part"]);
  assert.deepEqual(codes(check.missing), ["file_missing"]);
  assert.deepEqual(of(check, "lease").missing, []);
});

test("a good copy beside a damaged one lowers nothing, and the damaged one is named by its archive", async () => {
  const check = await checked([...tampered(file, { [ORIGINAL]: "damaged" }), whole]);
  assert.deepEqual(results(check), ALL);
  assert.deepEqual(check.otherCopies, [{ path: ORIGINAL, given: 0 }]);
});

// canon:9wmqq4 — A refusal by the system is never shown to a reader as a negative finding about the case
test("a file larger than the caller lets the checker hold is not checked here, which is never said as differing", async () => {
  const check = await checked(file.parts, { heldBytes: 40 });
  assert.ok(!Object.values(results(check)).includes("did_not_recreate"));
  assert.deepEqual(
    of(check, "gate").missing,
    [at({ is: "finding_signature", finding: "gate" }), COPY, at({ is: "material_signature", material: PHOTO })].map(
      (path) => ({ code: "not_checked_here", path, why: "file_too_large" }),
    ),
  );
  assert.deepEqual(codes(of(check, "lease").differs), []);
  assert.ok(check.signatures.every(({ state }) => state === "not_checked"));
});

test("a file that cannot be read out of its archive leaves its findings in part, and names the archive", async () => {
  const members = [...file.files].map(([name, bytes]) => ({ name, bytes, ...(name === ORIGINAL ? { crc: 7 } : {}) }));
  const [lacking] = tampered(file, { [ORIGINAL]: null }) as readonly [Uint8Array];
  const check = await checked([lacking, zip(members)]);
  assert.deepEqual(results(check), { ...ALL, lease: "recreated_in_part" });
  assert.deepEqual(of(check, "lease").missing, [
    {
      code: "file_unreadable",
      path: ORIGINAL,
      entry: { is: "original", material: MINUTES },
      wanted: MINUTES,
      part: 1,
      given: 1,
      why: "crc-mismatch",
    },
  ]);
});

// ---- the manifest ----

test("a manifest that departs from its case counts against every finding", async () => {
  const listed = await pack(several, { files: (files) => void files.set("extra.txt", utf8("x")) });
  const check = await checked(listed.parts);
  assert.deepEqual(results(check), NONE);
  assert.deepEqual(check.differs, [{ code: "manifest_departs", fault: { code: "path_refused", path: "extra.txt" } }]);
  const unsigned = await pack(several, {
    files: (files) => void files.delete(at({ is: "finding_signature", finding: "gate" })),
  });
  assert.deepEqual(codes((await checked(unsigned.parts)).differs), ["manifest_departs"]);
});

// canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
test("a key added to the manifest that signs nothing is a difference, though the edition was made again to show it", async () => {
  const check = await checkOf(several, { keys: [OWNER.key, STRANGER.key] });
  assert.deepEqual(check.differs, [{ code: "key_signs_nothing", key: STRANGER.key }]);
  assert.deepEqual(results(check), NONE);
});

test("a complete edition other than the one the signed case gives is a difference of the case", async () => {
  const check = await checkOf(several, {
    files: (files) => void files.set(at({ is: "complete_edition" }), utf8("<!doctype html><p>another")),
  });
  assert.deepEqual(check.differs, [{ code: "complete_edition_differs" }]);
});

// ---- signatures ----

const signs = (is: CaseFileEntry["is"], key = STRANGER) => ({
  signedBy: (entry: CaseFileEntry) => (entry.is === is ? key : OWNER),
});
const states = (check: CaseCheck) =>
  check.signatures.flatMap((one) => (one.state === "fails" ? [[one.over.signs, one.fault]] : []));

// canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
test("a finding or a document signed by another key than the case's is told, for that thing alone", async () => {
  const byAnother = await checkOf(several, signs("material_signature"));
  assert.deepEqual(
    states(byAnother),
    ["minutes", "lease", "photo"].map(() => ["material", "other_key"]),
  );
  assert.deepEqual(byAnother.differs, []);
  const finding = await checkOf(several, {
    signedBy: (entry) => (entry.is === "finding_signature" && entry.finding === "gate" ? STRANGER : OWNER),
  });
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  assert.deepEqual(results(finding), { lease: "recreated", dredging: "did_not_recreate", gate: "did_not_recreate" });
  assert.deepEqual(of(finding, "gate").differs, [
    { code: "signature_fails", over: { signs: "finding", finding: "gate" }, fault: "other_key" },
  ]);
  assert.deepEqual(of(finding, "dredging").beneath, [
    { finding: "gate", result: "did_not_recreate", unconfirmed: false },
  ]);
});

test("a signature that cannot be read, is for another purpose, is by an unlisted key or is over other bytes fails as that", async () => {
  const path = at({ is: "case_signature" });
  const cases = [
    ["malformed", "no signature"],
    ["malformed", Uint8Array.from([0xff])],
    ["other_purpose", await OWNER.sign(utf8("x"), "bio-release")],
    ["key_not_in_file", await STRANGER.sign(utf8("x"))],
    ["does_not_verify", await OWNER.sign(utf8("x"))],
  ] as const;
  for (const [fault, signature] of cases) {
    const check = await checkOf(several, {
      keys: [OWNER.key],
      files: (files) => void files.set(path, typeof signature === "string" ? utf8(signature) : signature),
    });
    assert.deepEqual(check.differs, [{ code: "signature_fails", over: { signs: "case_document" }, fault }], fault);
    assert.deepEqual(results(check), NONE);
  }
});

test("a signature whose file, or whose finding's text, is not held as listed is not checked, never said to hold", async () => {
  const text = at({ is: "finding", finding: "gate" });
  const check = await tamperedCheck({ [text]: "{}", [at({ is: "case_signature" })]: null });
  const unchecked = check.signatures.filter(({ state }) => state === "not_checked");
  assert.deepEqual(
    unchecked.map((one) => [one.over.signs, one.key, one.state === "not_checked" && one.why]),
    [
      ["case_document", null, "file_not_held"],
      ["finding", null, "file_not_held"],
    ],
  );
  assert.deepEqual(results(check), {
    lease: "recreated_in_part",
    dredging: "did_not_recreate",
    gate: "did_not_recreate",
  });
});

test("where this computer cannot verify a signature, it is missing and not said to fail", async (t) => {
  t.mock.method(globalThis.crypto.subtle, "importKey", () => Promise.reject(new Error("no Ed25519 here")));
  const check = await checked(file.parts);
  assert.deepEqual(codes(check.missing), ["signature_not_checked"]);
  assert.deepEqual([...new Set(Object.values(results(check)))], ["recreated_in_part"]);
  assert.ok(check.signatures.every((one) => one.state === "not_checked" && one.why === "signatures_not_available"));
});

test("a member's own signed words are verified over the document they are for", async () => {
  const under = async (account: Awaited<ReturnType<typeof accountOf>>) =>
    checkOf(
      { ...several, materials: [minutes({ attestations: [account] }), ...several.materials.slice(1)] },
      { keys: [OWNER.key, ANA_KEY.key] },
    );
  const held = await under(await accountOf(MINUTES, "I took this in at the clerk's desk."));
  assert.deepEqual(results(held), ALL);
  // A key among the owners' the page lists it need not be.
  assert.deepEqual(
    of(held, "lease").unconfirmed.filter(({ code }) => code === "key_not_compared"),
    [{ code: "key_not_compared", over: { signs: "attestation", material: MINUTES, attestation: 0 } }],
  );
  const forged = await under(await accountOf(LEASE, "I took this in at the clerk's desk."));
  assert.deepEqual(of(forged, "lease").differs, [
    {
      code: "signature_fails",
      over: { signs: "attestation", material: MINUTES, attestation: 0 },
      fault: "does_not_verify",
    },
  ]);
  assert.deepEqual(results(forged), { ...ALL, lease: "did_not_recreate" });
});

// ---- the team's published keys ----

// canon:tsdy52 — The team's public page lists its owners' public signing keys, without names
test("an unlisted key differs only on a list taken since publication; a revoked one, and no list, are said at each finding", async () => {
  const keys = [{ key: STRANGER.key, revoked: false }];
  const since = await checked(file.parts, { publishedKeys: { keys, afterPublication: true } });
  assert.deepEqual(since.differs, [{ code: "key_not_published", over: { signs: "case_document" }, key: OWNER.key }]);
  assert.deepEqual(results(since), NONE);
  assert.deepEqual(codes(of(since, "gate").differs), ["key_not_published"]);

  const older = await checked(file.parts, { publishedKeys: { keys, afterPublication: false } });
  assert.deepEqual(codes(older.missing), ["key_not_published"]);
  assert.deepEqual([...new Set(Object.values(results(older)))], ["recreated_in_part"]);

  const revoked = await checked(file.parts, {
    publishedKeys: { keys: [{ key: OWNER.key, revoked: true }], afterPublication: true },
  });
  assert.deepEqual(results(revoked), ALL);
  assert.ok(revoked.findings.every(({ unconfirmed }) => codes(unconfirmed).includes("key_revoked")));

  const none = await checked(file.parts, { publishedKeys: null });
  assert.deepEqual(results(none), ALL);
  for (const { unconfirmed } of none.findings)
    assert.ok(unconfirmed.some((one) => one.code === "key_not_compared" && one.over.signs === "case_document"));
  assert.ok(none.signatures.every(({ published }) => published === "not_asked"));
});

// canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
// canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
test("a case a device signed once is confirmed as any other, and each thing in it by its own signature", async () => {
  const owner = device("oversight.example.org");
  const packed = await pack(several, { signedOnceBy: owner });
  const listed = readPublishedKeys(`${keyLine(owner.key)}\n`);
  assert.ok(listed.ok);
  const publishedKeys = { keys: listed.value, afterPublication: true };
  const check = await checked(packed.parts, { publishedKeys });
  assert.deepEqual(results(check), ALL);
  assert.ok(check.signatures.every((one) => one.state === "holds" && one.key === owner.key));

  const path = (finding: string) => at({ is: "finding_signature", finding });
  const swapped = tampered(packed, { [path("lease")]: packed.files.get(path("gate")) ?? null });
  const failed = (await checked(swapped, { publishedKeys })).signatures.filter(({ state }) => state !== "holds");
  assert.deepEqual(
    failed.map(({ over }) => over),
    [{ signs: "finding", finding: "lease" }],
  );
});

test("a list of keys is read a line at a time, and anything that is none refuses it whole", () => {
  const read = readPublishedKeys(
    `# the harbor watch\n\nssh-ed25519 ${OWNER.key} a comment\r\nrevoked ${ANA_KEY.key}\nrevoked ssh-ed25519 ${STRANGER.key}\n${STRANGER.key}\n`,
  );
  assert.ok(read.ok);
  assert.deepEqual(read.value, [
    { key: OWNER.key, revoked: false },
    { key: ANA_KEY.key, revoked: true },
    { key: STRANGER.key, revoked: true },
  ]);
  const refused = (text: string) => {
    const answer = readPublishedKeys(text);
    assert.ok(!answer.ok && answer.code === "published_keys_malformed");
    return answer.line;
  };
  assert.equal(refused(""), null);
  assert.equal(refused("# nothing here\n"), null);
  assert.equal(refused(`${OWNER.key}\n<html>`), 2);
  assert.equal(refused(`<li>ssh-ed25519 ${OWNER.key}</li>`), 1);
  assert.equal(refused(`ssh-rsa ${OWNER.key}`), 1);
});

// ---- the evidence ----

test("a passage not where it is said to be, one with another's address, and a text of no such form are each named", async () => {
  const moved = leg(MINUTES, MINUTES_ID, "The Board voted for the lease.");
  const readdressed = leg(LEASE, LEASE_ID, SIGNED, {
    passages: [passage(LEASE, SIGNED), passage(LEASE, SIGNED, { address: passage(MINUTES, SIGNED).address })],
  });
  const check = await checkOf(caseOf({ chain: [finding({ legs: [moved, readdressed] })], account: [] }));
  assert.deepEqual(
    of(check, "lease").differs.filter(({ code }) => code === "passage_differs"),
    [
      { code: "passage_differs", finding: "lease", leg: 0, passage: 0, why: "passage_not_found" },
      { code: "passage_differs", finding: "lease", leg: 1, passage: 1, why: "passage_address_differs" },
    ],
  );
  const text = "not units";
  const malformed = await checkOf(caseOf({ materials: [minutes({ text: digest(text) }), leaseDocument()] }), {
    bytes: [text],
  });
  assert.ok(
    of(malformed, "lease").differs.some(
      (one) => one.code === "passage_differs" && one.why === "extracted_text_malformed",
    ),
  );
});

// canon:fdjans — A published rendering that is an image is verified by its pixels
test("a photo written again with the same picture is no difference, and its bytes are said to be others", async () => {
  const again = png(4, 3, GATE, "taken at the gate with a phone");
  const check = await tamperedCheck({ [COPY]: again });
  assert.deepEqual(results(check), ALL);
  assert.deepEqual(of(check, "gate").unconfirmed, [
    { code: "photo_bytes_differ", material: PHOTO, wanted: PHOTO_COPY, given: digest(again) },
  ]);
  assert.deepEqual(of(check, "dredging").beneath, [{ finding: "gate", result: "recreated", unconfirmed: true }]);
});

test("a photo whose pixels the case doesn't state is verified by its file", async () => {
  const travels = { as: "photo_copy", copy: PHOTO_COPY, pixels: null, covered: false } as const;
  const { materials } = several;
  const its = await pack({
    ...several,
    materials: materials.map((one) => (one.sha256 === PHOTO ? ({ ...one, travels } as typeof one) : one)),
  });
  assert.deepEqual(results(await checked(its.parts)), ALL);
  const again = await checked(tampered(its, { [COPY]: png(4, 3, GATE, "taken at the gate with a phone") }));
  assert.deepEqual(of(again, "gate").differs, [{ code: "file_altered", path: COPY, wanted: PHOTO_COPY }]);
  assert.deepEqual(codes(of(again, "gate").unconfirmed), []);
});

test("a photo of another picture, or that is no picture, differs; one of a kind not decoded here is only not checked", async () => {
  const why = async (bytes: Uint8Array | string) => {
    const { differs, missing } = of(await tamperedCheck({ [COPY]: bytes }), "gate");
    return [...differs, ...missing].map((one) => ("why" in one ? [one.code, one.why] : [one.code]));
  };
  assert.deepEqual(await why(png(4, 3, [0, 0, 0])), [["picture_differs", "other_pixels"]]);
  assert.deepEqual(await why(png(3, 4, GATE)), [["picture_differs", "other_pixels"]]);
  assert.deepEqual(await why("no picture"), [["picture_differs", "not_a_picture"]]);
  assert.deepEqual(await why(png(4, 3, GATE, "", 1)), [["not_checked_here", "picture_not_decoded"]]);
});

// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a timestamp that cannot be read, is over other bytes or states another time is told apart", async () => {
  const under = async (token: Uint8Array, stated = "2024-03-04T09:05:00Z") => {
    const attestation = {
      by: "timestamp",
      authority: "An authority",
      at: instant(stated),
      token: digest(token),
    } as const;
    const check = await checkOf(caseOf({ materials: [minutes({ attestations: [attestation] }), leaseDocument()] }), {
      bytes: [token],
    });
    return of(check, "lease").differs.map((one) => "why" in one && one.why);
  };
  const sound = tokenOver(MINUTES, "20240304090500.414Z");
  assert.equal(digest(sound), TOKEN);
  assert.deepEqual(await under(sound), []);
  assert.deepEqual(await under(sound, "2024-03-04T09:05:00.414Z"), []);
  assert.deepEqual(await under(sound, "2024-03-04T09:05:00.415Z"), ["other_time"]);
  assert.deepEqual(await under(sound, "2024-03-04T09:06:00Z"), ["other_time"]);
  assert.deepEqual(await under(tokenOver(LEASE, "20240304090500Z")), ["other_bytes"]);
  assert.deepEqual(await under(utf8("no token")), ["malformed"]);
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a timestamp on an unnamed source's document is held to the day stated, by UTC, and to a day after it came in", async () => {
  const under = async (stamped: string, stated: string) => {
    const token = tokenOver(MINUTES, stamped);
    const attestation = { by: "timestamp", authority: "An authority", day: day(stated), token: digest(token) } as const;
    const check = await checkOf(
      caseOf({ bar: null, materials: inOrder(unnamedMinutes([attestation]), leaseDocument()) }),
      {
        bytes: [token],
      },
    );
    return of(check, "lease").differs.flatMap((one) =>
      one.code === "timestamp_differs" ? [one.why] : one.code === "check_fails" ? [one.fault.check] : [],
    );
  };
  assert.deepEqual(await under("20240306000000Z", "2024-03-06"), []);
  assert.deepEqual(await under("20240306235959.999Z", "2024-03-06"), []);
  assert.deepEqual(await under("20240307000000Z", "2024-03-06"), ["other_time"]);
  // The token asked at receipt is told by its own time, whether or not the case owns to its day.
  assert.deepEqual(await under("20240305140503Z", "2024-03-06"), ["tells_hour"]);
  assert.deepEqual(await under("20240305140503Z", "2024-03-05"), ["tells_hour", "hour_told"]);
});

// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a case with an unnamed source recreates, its file its own copy, and an earlier timestamp left out is the team's word", async () => {
  const token = tokenOver(MINUTES, "20240306030000Z");
  const attestation = {
    by: "timestamp",
    authority: "An authority",
    day: day("2024-03-06"),
    token: digest(token),
  } as const;
  const on = async (earlier: "left_out" | "none") =>
    of(
      await checkOf(
        caseOf({ bar: null, materials: inOrder(unnamedMinutes([attestation], earlier), leaseDocument()) }),
        {
          bytes: [token],
        },
      ),
      "lease",
    );
  const left = await on("left_out");
  assert.deepEqual([left.result, left.differs, left.missing], ["recreated", [], []]);
  const told = { code: "earlier_timestamp_left_out", material: MINUTES };
  assert.deepEqual(
    left.unconfirmed.filter(({ code }) => code === told.code),
    [told],
  );
  assert.ok(!(await on("none")).unconfirmed.some(({ code }) => code === told.code));
});

// canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
// canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
test("a document with something covered is held to its copy and that copy's own text, under a fingerprint that is sealed", async () => {
  const on = (over: object = {}) =>
    checkOf(
      caseOf({
        materials: [
          minutes(),
          leaseDocument({
            travels: { as: "covered_copy", copy: PHOTO_COPY, covered: ["home_address"], leftOut: ["links"] },
            sealed: true,
            ...over,
          }),
        ],
      }),
    );
  const lease = of(await on(), "lease");
  assert.deepEqual([lease.result, lease.differs, lease.missing], ["recreated", [], []]);
  assert.ok(lease.unconfirmed.some((one) => one.code === "text_not_compared" && one.material === LEASE));
  assert.ok(!lease.unconfirmed.some(({ code }) => code === "passage_text_not_carried"));
  // A quotation that the copy's text does not hold is not what the case says it is.
  const other = of(await on({ text: MINUTES_TEXT }), "lease");
  assert.ok(other.differs.some((one) => one.code === "passage_differs" && one.why === "passage_not_found"));
  // Where the case carries no text of it, the quotation is neither confirmed nor denied.
  const bare = of(await on({ text: null }), "lease");
  assert.deepEqual([bare.result, bare.differs], ["recreated", []]);
  assert.ok(bare.unconfirmed.some(({ code }) => code === "passage_text_not_carried"));
  const told = of(await on({ sealed: false }), "lease");
  assert.deepEqual(
    told.differs.map((one) => one.code === "check_fails" && one.fault.check),
    ["original_fingerprint_told"],
  );
});

// canon:razm7v — A cited register row travels as a labeled extract, with the register file's fingerprint and date
test("a register's row is held to its extract, and that its file has the row is said not to be shown", async () => {
  const on = (quoted?: string) =>
    checkOf(
      caseOf({
        chain: [finding({ legs: [...finding().legs, rowLeg(quoted)] })],
        materials: [minutes(), leaseDocument(), registerRow()],
      }),
    );
  const lease = of(await on(), "lease");
  assert.deepEqual([lease.result, lease.differs, lease.missing], ["recreated", [], []]);
  assert.deepEqual(
    lease.unconfirmed.filter((one) => "material" in one && one.material === REGISTER),
    [{ code: "register_file_not_compared", material: REGISTER, file: REGISTER_FILE, line: 88_123 }],
  );
  assert.ok(!lease.unconfirmed.some(({ code }) => code === "passage_text_not_carried"));
  const other = of(await on("PORT PIER LLC | $25,000.00"), "lease");
  assert.equal(other.result, "did_not_recreate");
  assert.deepEqual(
    other.differs.map((one) => one.code === "check_fails" && one.fault.check),
    ["extract_differs"],
  );
});

// canon:bas156 — Published case
// canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
// canon:mwv4q5 — A timestamp proves the capture existed at the claimed instant
test("a timestamp on an unnamed source's document is held to the first day it came in, by its receipts or else its source's own hops", async () => {
  type Came = [receipts?: Parameters<typeof unnamedMinutes>[2], custody?: Parameters<typeof unnamedMinutes>[3]];
  const under = async (stamped: string, stated: string, ...[receipts, custody]: Came) => {
    const token = tokenOver(MINUTES, stamped);
    const attestation = { by: "timestamp", authority: "An authority", day: day(stated), token: digest(token) } as const;
    const check = await checkOf(
      caseOf({
        materials: [
          unnamedMinutes([attestation], "none", receipts ?? ["2024-03-04"], custody ?? [["source", "2024-03-04"]]),
          leaseDocument(),
        ],
      }),
      {
        bytes: [token],
      },
    );
    return of(check, "lease").differs.flatMap((one) => (one.code === "timestamp_differs" ? [one.why] : []));
  };
  assert.deepEqual(await under("20240305000000Z", "2024-03-05"), []);
  assert.deepEqual(await under("20240305235959.999Z", "2024-03-05"), []);
  assert.deepEqual(await under("20240306000000Z", "2024-03-05"), ["other_time"]);
  // The source handed it over on the 4th, so a timestamp of that day could tell the hour.
  assert.deepEqual(await under("20240304235959.999Z", "2024-03-04"), ["tells_hour"]);
  assert.deepEqual(await under("20240303120000Z", "2024-03-03"), ["tells_hour"]);
  // Handed over more than once, it first came in on the earliest day, wherever that is listed.
  const days = ["2024-03-08", "2024-03-04", "2024-03-06"];
  assert.deepEqual(await under("20240304093112Z", "2024-03-04", days), ["tells_hour"]);
  assert.deepEqual(await under("20240305000000Z", "2024-03-05", days), []);
  // A source who left no receipt is judged by the days of their own hops, and of nobody else's.
  const hops = [
    ["clerk", "2024-03-01"],
    ["source", "2024-03-06"],
    ["source", "2024-03-04"],
  ] as const;
  assert.deepEqual(await under("20240304093112Z", "2024-03-04", [], hops), ["tells_hour"]);
  assert.deepEqual(await under("20240305000000Z", "2024-03-05", [], hops), []);
  assert.deepEqual(await under("20240304093112Z", "2024-03-04", [], [["source", null]]), []);
});

// canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
test("a document not included leaves its finding in part, says where it is, and completes it once supplied", async () => {
  const outside = leaseDocument({
    text: null,
    travels: { as: "fingerprint" },
    archivedCopy: "https://archive.example/lease",
    attestations: [{ by: "archive", locator: "https://archive.example/lease", at: instant() }],
  });
  const packed = await pack(
    caseOf(
      {
        chain: [finding({ legs: [leg(MINUTES, MINUTES_ID, "Item 7.")] }), dredging()],
        materials: [minutes(), outside],
        account: [],
      },
      { supporting: ["dredging"] },
    ),
  );
  const check = await checked(packed.parts);
  assert.deepEqual(results(check), { lease: "recreated", dredging: "recreated_in_part" });
  assert.deepEqual(of(check, "dredging").missing, [
    {
      code: "not_included",
      wanted: LEASE,
      origin: `https://example.org/${LEASE_ID}`,
      archivedCopy: "https://archive.example/lease",
    },
  ]);
  const supplied = await checked(packed.parts, {}, [utf8("%PDF the lease")]);
  assert.deepEqual(results(supplied), { lease: "recreated", dredging: "recreated" });
  // Its words are still in no text the case carries, and the archive's copy is where nobody here has looked.
  assert.deepEqual(codes(of(supplied, "dredging").unconfirmed), ["archive_not_visited", "passage_text_not_carried"]);
});

test("what no file can show is said where it is: a container, an archive's copy, a standard's words, another edition", async () => {
  const container = "PK a binder of minutes";
  const strength = {
    capture: { state: "graded", letter: "B", sourceWithheld: false },
    connection: { state: "graded", letter: "B", sourceWithheld: false },
    testimony: { state: "unrated", letter: null },
  } as const;
  const edition = { manifest: digest("their manifest"), address: "https://example.org/theirs", strength };
  const standard = {
    title: "Port rules",
    madeBy: "The city",
    citedAs: "Port rules, section 4",
    access: "free",
    binding: { answer: "binds", body: "The Port Board", because: "the council adopted it" },
    text: "Leases go to a vote.",
    heldIn: [MINUTES],
  } as const;
  const rest = { role: "supports", ground: null } as const;
  const theirs = target({
    kind: "published_case",
    case: "CASE-2025-0001-old-lease",
    edition: 2,
    finding: "INQ-2025-0001-old-lease",
  });
  const imported = target({
    kind: "imported_finding",
    imported: "IMP-2026-0001-pier-watch",
    edition: 1,
    finding: "f1",
  });
  const doc = caseOf({
    chain: [
      finding({
        legs: [
          ...finding().legs,
          {
            ...rest,
            facts: leg(MINUTES, MINUTES_ID, "x").facts,
            target: target({ kind: "standard", norm: "STD-2026-0001-port-rules", portion: "s. 4" }),
            standard,
          },
          {
            ...rest,
            facts: legOn(LOCKED).facts,
            target: theirs,
            published: edition,
          },
          {
            ...rest,
            facts: legOn(LOCKED).facts,
            target: imported,
            accepted: {
              ...edition,
              team: "Pier Watch",
              case: "CASE-9",
              edition: 1,
              shownTheirs: true,
              recreated: "recreated_in_part",
              missing: ["one letter"],
              unconfirmed: [],
              accepted: { by: { level: "project" }, at: instant(), reason: "It recreated but for one letter" },
              openIssues: [],
            },
          },
        ],
      }),
    ],
    materials: [
      minutes({
        travels: { as: "whole", container: digest(container) },
        attestations: [{ by: "archive", locator: "https://archive.example/1", at: instant() }],
      }),
      leaseDocument(),
    ],
  });
  const check = await checkOf(doc, { bytes: [container] });
  assert.deepEqual(results(check), { lease: "recreated" });
  const { unconfirmed } = of(check, "lease");
  assert.deepEqual(codes(unconfirmed), [
    "archive_not_visited",
    "container_not_opened",
    "edition_not_checked",
    "stated_not_compared",
    "text_not_compared",
  ]);
  // canon:wv1dww — A leg on another published finding takes that finding's grade, names its edition, and is no stronger
  assert.deepEqual(check.restsOn, [
    { finding: "lease", leg: 3, target: theirs, edition },
    { finding: "lease", leg: 4, target: imported, edition },
  ]);
  assert.deepEqual(
    unconfirmed.flatMap((one) => (one.code === "edition_not_checked" ? [one.leg] : [])),
    [3, 4],
  );
});

// canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
// canon:zx7qjw — A determination rests on published, held or accepted findings
test("a case with a determination recreates, and an edition the determination rests on is named and said to be unchecked", async () => {
  const doc = caseOf({ determinations: [determined] });
  const check = await checkOf(doc);
  assert.deepEqual([check.differs, results(check)], [[], { lease: "recreated" }]);
  assert.deepEqual(check.restsOn, [{ determination: 0, on: 1, edition: determined.rests[1].published }]);
  assert.deepEqual(
    of(check, "lease").unconfirmed.filter(({ code }) => code === "determined_edition_not_checked"),
    [{ code: "determined_edition_not_checked", determination: 0, on: 1 }],
  );

  // A fault in one is the case's, and counts against every finding.
  const [norm] = determined.norms;
  const compliant = { ...determined, norms: [{ ...norm, outcome: "compliant" }] } as const;
  const cause = { says: "Nobody asked for a vote", shownBy: [{ to: "finding", finding: "lease" }] } as const;
  const faulty = await checkOf(caseOf({ determinations: [{ ...compliant, cause }] }));
  assert.deepEqual(results(faulty), { lease: "did_not_recreate" });
  assert.deepEqual(
    faulty.differs.map((one) => (one.code === "check_fails" ? [one.fault.check, one.fault.determination] : one.code)),
    [["determination_overstated", 0]],
  );
});

// ---- the publication checks and the grades ----

// canon:k08bds — There is one open checker, built from the same check code Civicsmith runs
test("a publication check's fault counts against its finding, and one of no finding against the case", async () => {
  const [stated] = several.findings;
  assert.ok(stated);
  const strength = { ...stated.strength, capture: { state: "graded", letter: "A", sourceWithheld: false } } as const;
  const regraded: CaseDocument = { ...several, findings: [{ ...stated, strength }, ...several.findings.slice(1)] };
  const check = await checkOf(regraded);
  assert.deepEqual(results(check), { ...ALL, lease: "did_not_recreate" });
  assert.deepEqual(
    of(check, "lease").differs.map((one) => one.code === "check_fails" && [one.fault.check, one.fault.axis]),
    [["strength_differs", "capture"]],
  );
  // The strength shown is the one worked out here.
  assert.deepEqual(of(check, "lease").strength, stated.strength);

  const untitled = await checkOf({ ...several, title: "" });
  assert.deepEqual(codes(untitled.differs), ["check_fails"]);
  assert.deepEqual(results(untitled), NONE);
});

test("a relied-on finding below the bar is shown short of it, on each axis", async () => {
  const bar = { capture: "A", connection: "A", declaredAt: instant(), reason: "It is a grave matter" } as const;
  const check = await checkOf({ ...several, bar });
  assert.deepEqual(of(check, "lease").bar, { stands: "short", on: ["capture", "connection"] });
  assert.equal(results(check)["dredging"], "recreated");
  assert.equal(results(check)["lease"], "did_not_recreate");
});

test("a finding the chain does not hold counts against the case, and an empty chain leaves none recreated", async () => {
  const check = await checkOf({ ...several, chain: several.chain.filter(({ key }) => key !== "dredging") });
  assert.ok(check.differs.some((one) => one.code === "check_fails" && one.fault.check === "chain_incomplete"));
  assert.equal(results(check)["lease"], "did_not_recreate");
  const empty = await checkOf({ ...caseOf(), chain: [], findings: [] });
  assert.deepEqual(empty.findings, []);
  assert.ok(codes(empty.differs).includes("check_fails"));
});

test("an altered case document is named as that, no finding recreates, and the rest is judged of the text given", async () => {
  const other = writeCaseDocument({ ...several, title: "Another title" });
  const check = await tamperedCheck({ [at({ is: "case_document" })]: other });
  assert.deepEqual(results(check), NONE);
  assert.equal(check.document, digest(other));
  assert.deepEqual(codes(check.differs), ["complete_edition_differs", "file_altered", "signature_fails"]);
  assert.deepEqual(of(check, "lease").strength, several.findings[0]?.strength);
});

test("findings that rest on each other in a circle are answered, and fall together", async () => {
  const doc = caseOf(
    { chain: [finding(), dredging({ legs: [legOn(LOCKED)] }), gate({ legs: [legOn(dredging().inquiry)] })] },
    { supporting: ["dredging"] },
  );
  const packed = await pack(doc);
  const check = await checked(tampered(packed, { [at({ is: "finding", finding: "gate" })]: "{}" }));
  assert.deepEqual(results(check), { lease: "recreated", dredging: "did_not_recreate", gate: "did_not_recreate" });
  assert.equal(of(check, "dredging").strength.connection.state, "undetermined");
});

test("a document no finding rests on is the case's, and so is what is wrong with it", async () => {
  const spare = "a spare document";
  const doc = caseOf({
    materials: [minutes(), leaseDocument(), material(digest(spare), "INFO-2026-0009-spare-one")],
  });
  const packed = await pack(doc, { bytes: [spare] });
  const path = at({ is: "original", material: digest(spare) });
  const check = await checked(tampered(packed, { [path]: "changed" }));
  assert.deepEqual(codes(check.differs), ["check_fails", "file_altered"]);
});

// ---- pausing ----

const rich = await pack(calculated(calculation(), workbook()));
async function inSteps(parts: readonly Uint8Array[], over: Partial<CheckOptions> = {}) {
  let resume: CheckProgress | null = null;
  for (let run = 0; run < 100; run++) {
    // Each run is another invocation, which holds nothing of the last but its progress.
    const open = await opened(parts);
    let asked = 0;
    const read = await checkCaseFile(open, { ...OPTIONS, ...over, resume, pause: () => asked++ > 0 });
    assert.ok(read.ok);
    if (read.value.state === "checked") return { check: read.value.check, runs: run + 1 };
    resume = read.value.progress;
  }
  return assert.fail("the check never ended");
}

test("a check paused before every step gives the answer of one that never paused", async () => {
  const steps = rich.manifest.files.length + 2;
  const { check, runs } = await inSteps(rich.parts);
  assert.equal(runs, steps);
  assert.deepEqual(check, await checked(rich.parts));
  assert.equal(check.calculations[1]?.calculation, BY_SHEET);
  const broken = tampered(file, {
    [ORIGINAL]: "x",
    [COPY]: png(4, 3, GATE, "again"),
    [at({ is: "case_signature" })]: null,
  });
  assert.deepEqual((await inSteps(broken)).check, await checked(broken));
});

test("progress is refused over other files, keys or bounds, or where it is not whole", async () => {
  const open = await opened(file.parts);
  const paused = await checkCaseFile(open, { ...OPTIONS, pause: () => true });
  assert.ok(paused.ok && paused.value.state === "paused");
  const { progress } = paused.value;
  const refused = async (over: Partial<CheckOptions>, on = open) => {
    const read = await checkCaseFile(on, { ...OPTIONS, resume: progress, ...over });
    return read.ok ? null : read.code;
  };
  assert.equal(await refused({}), null);
  assert.equal(await refused({ heldBytes: 1 }), "progress_other");
  assert.equal(await refused({ publishedKeys: null }), "progress_other");
  assert.equal(
    await refused({ publishedKeys: { keys: [{ key: OWNER.key, revoked: false }], afterPublication: false } }),
    "progress_other",
  );
  assert.equal(await refused({}, await opened(file.parts, [utf8("x")])), "progress_other");
  assert.equal(await refused({ resume: progress.slice(0, -1) as CheckProgress }), "progress_other");
  assert.equal(await refused({ resume: "" as CheckProgress }), "progress_other");
});

test("the same file and options always give the same answer", async () => {
  assert.equal(sha256(JSON.stringify(await checked(rich.parts))), sha256(JSON.stringify(await checked(rich.parts))));
});

test("a chain of a thousand findings, each on the next, is answered", async () => {
  const id = (n: number): Id<"INQ"> => `INQ-2026-${String(n).padStart(5, "0")}-a-question` as Id<"INQ">;
  const long = Array.from({ length: 1000 }, (_, n) =>
    finding({ key: `f-${n}`, inquiry: id(n), legs: n === 999 ? finding().legs : [legOn(id(n + 1))] }),
  );
  const doc = caseOf({ chain: [finding(), ...long], account: [] }, { supporting: ["f-0"] });
  const open = await opened((await pack(doc)).parts);
  const read = await checkCaseFile(open, OPTIONS);
  assert.ok(read.ok && read.value.state === "checked");
  assert.equal(read.value.check.findings.length, 1001);
  // What it rests on is followed six deep and no further, so nothing is known to count for it.
  const { result, differs, strength } = of(read.value.check, "f-0");
  assert.deepEqual([result, strength.connection.state], ["did_not_recreate", "undetermined"]);
  assert.deepEqual(
    differs.map((one) => one.code === "check_fails" && one.fault.check),
    ["finding_unsupported"],
  );
});
