// An edition's way in: what is verified, what refuses it, what is carried, and the one commit.
import assert from "node:assert/strict";
import {
  captureAccountStatement,
  NS_DOCKET,
  NS_RATIFY,
  ratifyStatement,
  sha256Hex,
} from "@civicsmith/found-signatures";
import { type Instant, sha256, type TeamSlug } from "@civicsmith/kernel-grammar";
import { hasFile, parseFileUpload } from "@civicsmith/kernel-store";
import { type CaseDocument, writeCaseDocument } from "@civicsmith/slice-case-document";
import { type CaseDay } from "@civicsmith/slice-case-facts";
import { checkManifest } from "@civicsmith/slice-case-judging";
import { type EditionsAsked, registerEditions, startPublicDocket } from "@civicsmith/slice-public-docket";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  abandonCarrying,
  beginCarrying,
  type ClearedEdition,
  carryFile,
  carryPart,
  caseFileOf,
  clearEdition,
  drawCaseId,
  dropCarried,
  editionsOf,
  filesOwed,
  findingEdition,
  finishCarrying,
  movesAfter,
  nextEdition,
  publishEdition,
  publishedCases,
  publishedEdition,
  type ReadyEdition,
  readPublishedFile,
  readyEdition,
  type SignedEdition,
  signaturesOf,
  type VerifiedEdition,
  verifyEdition,
  whereIs,
} from "../../contract.ts";
import {
  ANA_M,
  at,
  BO_M,
  bytesOf,
  CY_M,
  carry,
  caseOf,
  clearing,
  clearingEntry,
  contentLeg,
  DREDGING_Q,
  device,
  document,
  entryOf,
  everyRow,
  file,
  finding,
  id,
  keyOf,
  LEASE,
  LEASE_ID,
  LEASE_Q,
  LEASE_TEXT,
  MINUTES,
  MINUTES_ID,
  MINUTES_TEXT,
  newCase,
  now,
  OTHER_PROJECT,
  own,
  PREPARED,
  PROJECT,
  publish,
  REPLY,
  refused,
  response,
  revised,
  sign,
  signed,
  signedOnce,
  value,
  type World,
  world,
} from "./support.ts";

const verify = (w: World, given: SignedEdition, by = ANA_M) => verifyEdition(w.publication, w.ctx, given, by);
const over = (digest: string) => sha256Hex(digest) ?? assert.fail("not a digest");
const whole = { offset: 0, length: 1_000_000 };

const dredging = (more = {}) =>
  finding({
    key: "dredging",
    inquiry: DREDGING_Q,
    question: "What did the dredging cost?",
    claim: "The dredging cost nine million dollars",
    legs: [contentLeg(LEASE, LEASE_ID, "Dredging: nine million dollars.")],
    ...more,
  });

export const Cases = casesObject({
  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  // canon:j4vjy6 — A display name is the team's own words, never in signed material, always shown with the slug
  "an edition crosses whole in one commit, and a second try answers it as it stands": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const doc = caseOf(of);
    const cleared = value(await clearing(w, doc, ANA_M, "by_another_member"));
    const signedAt = now(w);
    assert.deepEqual(
      filesOwed(cleared).map((one) => one.sha256),
      [MINUTES, MINUTES_TEXT, LEASE, LEASE_TEXT],
    );
    await carry(w, cleared);
    // Nothing answers for a file, or for the case, until the commit.
    refused(whereIs(w.publication, MINUTES), "file_unknown");
    refused(await readPublishedFile(w.publication, MINUTES, whole), "file_unknown");
    refused(publishedEdition(w.publication, at(of)), "edition_unknown");
    assert.deepEqual(publishedCases(w.publication, null, null, 10).items, []);
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    w.clock.advance(5_000);
    const receipt = value(publishEdition(w.publication, ready));
    const text = writeCaseDocument(doc);
    assert.deepEqual(receipt, {
      case: of,
      edition: 1,
      publishedAt: now(w),
      document: sha256(text),
      manifest: value(caseFileOf(w.publication, at(of))).sha256,
      published: "now",
    });

    const read = value(publishedEdition(w.publication, at(of)));
    assert.deepEqual(
      { ...read, document: null },
      {
        case: of,
        edition: 1,
        project: PROJECT,
        sha256: sha256(text),
        key: keyOf(w, ANA_M).key,
        signedAt,
        publishedAt: now(w),
        delivered: "by_another_member",
        displayName: "Harbor Watch of Oakland",
        document: null,
        links: [],
        standing: { newest: null, withdrawn: false, stamps: [] },
      },
    );
    assert.equal(read.document.text, text);
    assert.deepEqual(read.document.document, JSON.parse(JSON.stringify(doc)));

    const { manifest } = value(caseFileOf(w.publication, at(of)));
    assert.deepEqual(checkManifest(manifest, doc, sha256(text)), []);
    assert.equal(manifest.displayName, "Harbor Watch of Oakland");
    for (const { sha256: digest, bytes } of manifest.files) {
      const served = value(await readPublishedFile(w.publication, digest, whole));
      assert.deepEqual([sha256(served.bytes), served.size], [digest, bytes]);
    }
    const complete = manifest.files.find(({ path }) => path === "complete-edition.html");
    const page = value(await readPublishedFile(w.publication, complete?.sha256 ?? MINUTES, whole)).bytes;
    assert.ok(new TextDecoder().decode(page).includes("Harbor Watch of Oakland"));

    // The same act again, in a later run and after everything moved, is answered and not judged.
    w.clock.advance(1_000);
    w.now.displayName = "Another name";
    const before = everyRow(w);
    assert.deepEqual(await publish(w, doc), { ...receipt, published: "before" });
    assert.equal(everyRow(w), before);
    assert.deepEqual(
      movesAfter(w.publication, null, 10).items.map(({ happened }) => happened),
      ["published"],
    );
  },

  // canon:jc4gqp — `slice/publication`: the published record
  "no member's handle is in any row, the record of the commit included": async (state, env) => {
    const w = await world(state, env);
    await publish(w, caseOf(newCase(w)));
    const rows = everyRow(w);
    for (const handle of ['"ana"', '"bo"', '"cy"']) assert.ok(!rows.includes(handle), handle);
    const actors = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE '%commits%'")
      .toArray()
      .flatMap(({ name }) => state.storage.sql.exec(`SELECT DISTINCT actor FROM "${String(name)}"`).toArray())
      .map(({ actor }) => String(actor));
    assert.ok(actors.includes(keyOf(w, ANA_M).key));
    assert.ok(!actors.includes("ana"));
  },

  // canon:36t8tj — The checks before signing
  "a text that is no case, another team's, or one with a fault is refused before any signature is read": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const doc = caseOf(newCase(w));
    const good = await signed(w, doc);
    const text = (changed: string) => verify(w, { ...good, text: changed });
    refused(await text("another-case/9\n\n{}\n"), "case_format_unknown", { at: "another-case/9" });
    refused(await text(`civicsmith-case/1\n${"x".repeat(8 * 1024 * 1024)}\n{}\n`), "case_too_large", {
      at: "documentBytes",
    });
    refused(await text(good.text.replaceAll("civicsmith-checks/1", "civicsmith-checks/2")), "case_method_unknown", {
      at: "method.checks",
      version: "civicsmith-checks/2",
    });
    refused(await text(good.text.replace('"edition":1', '"edition":0')), "case_malformed", { at: "edition" });
    refused(await text(good.text.replace("# The harbor lease", "# Another title")), "case_page_differs", { at: null });
    w.now.team = null;
    refused(await verify(w, good), "team_differs");
    w.now.team = "pier-watch" as TeamSlug;
    refused(await verify(w, good), "team_differs");
    w.now.team = "harbor-watch" as TeamSlug;
    const untied = await signed(w, caseOf(doc.case, { ties: [], area: "" }));
    const unsound = await verify(w, { ...untied, signature: "none" });
    assert.ok(!unsound.ok && unsound.code === "case_checks_failed");
    assert.deepEqual(
      unsound.faults?.map(({ check }) => check),
      ["metadata_missing", "tie_unattested"],
    );
  },

  // canon:m6fqwb — A large case file is split into fingerprinted parts, never trimmed
  "a case whose file would list more than a manifest holds is refused": async (state, env) => {
    const w = await world(state, env);
    const tokens = Array.from({ length: 20_000 }, (_, i) => ({
      by: "timestamp",
      authority: "T",
      at: "2026-12-20T10:00:00Z",
      token: sha256(`token ${i}`),
    }));
    const { materials } = caseOf(newCase(w));
    const doc = caseOf(newCase(w), {
      materials: [document(MINUTES, MINUTES_ID, { text: MINUTES_TEXT, attestations: tokens }), ...materials.slice(1)],
    });
    const given = { text: writeCaseDocument(doc), signature: "", findings: [], evidence: [] };
    refused(await verify(w, given), "case_too_large", { at: "manifestFiles" });
  },

  // canon:28se92 — Publishing is one signing: one confirmation signs the edition, its findings and their evidence
  // canon:pgs9qk — An owner signs in their own browser, with a registered key, as a deliberate act
  "an edition a device signed once for all of it is verified in each of its parts": async (state, env) => {
    const w = await world(state, env);
    const doc = caseOf(newCase(w));
    const { key, sign: once } = await device("oversight.example.org");
    w.keys.set(ANA_M, { ...keyOf(w, ANA_M), key });
    const given = await signedOnce(doc, once);
    value(await verify(w, given));
    const [first] = given.findings;
    assert.ok(first !== undefined);
    refused(await verify(w, { ...given, signature: first.signature }), "signature_refused", { why: "does_not_verify" });
  },

  // canon:g3tgmx — Publication takes two kinds of signature: the case document's, then each finding's
  // canon:16eptb — The signature is in a standard form a stranger verifies with ordinary tools
  "every signature must be over what the text states, for this purpose, by one key": async (state, env) => {
    const w = await world(state, env);
    const doc = caseOf(newCase(w));
    const good = await signed(w, doc);
    const bo = await signed(w, doc, BO_M);
    refused(await verify(w, { ...good, signature: "not one" }), "signature_refused", { why: "malformed" });
    const elsewhere = await sign(keyOf(w, ANA_M), NS_DOCKET, new Uint8Array(1));
    refused(await verify(w, { ...good, signature: elsewhere }), "signature_refused", { why: "other_namespace" });
    const other = await signed(w, caseOf(doc.case, { title: "Another title" }));
    refused(await verify(w, { ...good, signature: other.signature }), "signature_refused", { why: "does_not_verify" });

    // A runtime that cannot judge a signature says nothing against it.
    const { importKey } = crypto.subtle;
    Object.defineProperty(crypto.subtle, "importKey", {
      configurable: true,
      value: () => Promise.reject(new Error("no such key operation")),
    });
    const unjudged = await verify(w, good);
    Object.defineProperty(crypto.subtle, "importKey", { configurable: true, value: importKey });
    refused(unjudged, "signature_refused", { why: "not_judged" });

    const [lease] = good.findings;
    assert.ok(lease !== undefined);
    refused(await verify(w, { ...good, findings: [] }), "finding_unsigned", { finding: "lease" });
    refused(await verify(w, { ...good, findings: [lease, lease] }), "finding_unsigned", { finding: "lease" });
    const extra = { finding: "other", signature: lease.signature };
    refused(await verify(w, { ...good, findings: [lease, extra] }), "finding_unsigned", { finding: "other" });
    refused(await verify(w, { ...good, findings: bo.findings }), "signature_refused", {
      finding: "lease",
      why: "other_key",
    });
    const wrong = { finding: "lease", signature: good.evidence[0]?.signature ?? "" };
    refused(await verify(w, { ...good, findings: [wrong] }), "signature_refused", {
      finding: "lease",
      why: "does_not_verify",
    });

    const [minutes, theLease] = good.evidence;
    assert.ok(minutes !== undefined && theLease !== undefined);
    refused(await verify(w, { ...good, evidence: [minutes] }), "evidence_unsigned", { material: LEASE });
    const stray = { material: MINUTES_TEXT, signature: minutes.signature };
    refused(await verify(w, { ...good, evidence: [...good.evidence, stray] }), "evidence_unsigned", {
      material: MINUTES_TEXT,
    });
    const crossed = await sign(keyOf(w, ANA_M), NS_RATIFY, ratifyStatement(MINUTES_ID, over(LEASE)));
    refused(
      await verify(w, { ...good, evidence: [minutes, { material: LEASE, signature: crossed }] }),
      "signature_refused",
      { material: LEASE, why: "does_not_verify" },
    );
  },

  // canon:fp4kz9 — What the case file holds
  // canon:wft8ra — Verification is mechanical
  "a member's signed account must be over its words and its document, and its key is then listed": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const words = "I photographed each page at the clerk's counter.";
    const of = newCase(w);
    const bo = keyOf(w, BO_M);
    const account = (signature: string) =>
      caseOf(of, {
        materials: [
          document(MINUTES, MINUTES_ID, {
            text: MINUTES_TEXT,
            attestations: [
              { by: "project", at: PREPARED },
              {
                by: "member",
                at: PREPARED,
                credit: { level: "name", name: "bo-chen" },
                signed: { statement: words, signature },
              },
            ],
          }),
          ...caseOf(of).materials.slice(1),
        ],
      });
    const over1 = async (digest: string, said: string, namespace: typeof NS_RATIFY | typeof NS_DOCKET = NS_RATIFY) =>
      await signed(w, account(await sign(bo, namespace, captureAccountStatement(over(digest), said))));
    const wrong: readonly (readonly [SignedEdition, string])[] = [
      [await signed(w, account("none")), "malformed"],
      [await over1(MINUTES, "I was not there."), "does_not_verify"],
      [await over1(LEASE, words), "does_not_verify"],
      [await over1(MINUTES, words, NS_DOCKET), "other_namespace"],
    ];
    for (const [given, why] of wrong)
      refused(await verify(w, given), "signature_refused", { material: MINUTES, account: 1, why });
    const signature = await sign(bo, NS_RATIFY, captureAccountStatement(over(MINUTES), words));
    await publish(w, account(signature));
    assert.deepEqual(value(caseFileOf(w.publication, at(of))).manifest.keys, [keyOf(w, ANA_M).key, bo.key]);
  },

  // canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
  // canon:ben2x2 — A case is committed only under an owner's signature
  "the key must be accepted as the signer's now, and the signer must own the project": async (state, env) => {
    const w = await world(state, env);
    const doc = caseOf(newCase(w));
    const good = await signed(w, doc);
    refused(await verify(w, good, BO_M), "key_not_accepted", { why: "key_absent" });
    w.now.refusedKeys.set(keyOf(w, ANA_M).key, "key_pending");
    refused(await verify(w, good), "key_not_accepted", { why: "key_pending" });
    w.now.refusedKeys.clear();
    refused(await verify(w, await signed(w, doc, CY_M), CY_M), "signer_not_owner");
    w.now.owners.delete(PROJECT);
    refused(await verify(w, good), "signer_not_owner");
    // A caller the key's roster is not answered to gets that roster's own refusal.
    refused(await verifyEdition(w.publication, w.stranger, good, ANA_M), "class_refused");
  },

  // canon:krb8v7 — A published case is revised only as a new edition
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  "an edition must be the case's next, and say of the one before exactly what was published": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const receipt = await publish(w, caseOf(of));
    w.clock.advance(60_000);
    assert.deepEqual(nextEdition(w.publication, of), {
      edition: 2,
      previous: {
        edition: 1,
        document: receipt.document,
        preparedAt: caseOf(of).preparedAt,
        title: "The harbor lease",
        findings: [
          {
            inquiry: LEASE_Q,
            claim: "The lease was approved without a vote",
            role: "relied_on",
            strength: caseOf(of).findings[0]?.strength,
          },
        ],
      },
    });
    refused(await clearing(w, caseOf(of, { title: "Another text" })), "edition_held");
    refused(await clearing(w, caseOf(of), BO_M), "edition_held");
    const second = revised(w, of);
    const { previous } = second;
    assert.ok(previous !== null);
    refused(await clearing(w, { ...second, edition: 3, previous: { ...previous, edition: 2 } }), "edition_stale");
    refused(await clearing(w, { ...second, previous: { ...previous, title: "Not its title" } }), "edition_stale");
    refused(await clearing(w, { ...second, project: OTHER_PROJECT }), "case_other_project");
    await publish(w, second);
    assert.deepEqual(
      editionsOf(w.publication, of).map(({ edition, standing }) => [edition, standing.newest]),
      [
        [1, 2],
        [2, null],
      ],
    );
    assert.deepEqual(
      movesAfter(w.publication, null, 10).items.map((one) => one.happened === "published" && one.supersedes),
      [null, 1],
    );
  },

  // canon:dcw5xt — An id carries no count and is never issued again
  "a first edition needs an id that was drawn here, and asking spends none": async (state, env) => {
    const w = await world(state, env);
    const never = id<"CASE">("CASE-2026-aaaabbbbccccdddd");
    const verified = value(await verify(w, await signed(w, caseOf(never))));
    const act = { signedAt: now(w), delivered: "by_signer" } as const;
    refused(clearEdition(w.publication, verified, act), "case_not_drawn");
    refused(clearEdition(w.publication, verified, act), "case_not_drawn");
    // Nothing public tells that an id was drawn, or how many were.
    const before = everyRow(w);
    const one = newCase(w);
    const two = newCase(w);
    assert.equal(everyRow(w), before);
    assert.match(one, /^CASE-2026-[a-z0-9]{16}$/);
    assert.notEqual(one, two);
    refused(publishedEdition(w.publication, at(one)), "edition_unknown");
    assert.deepEqual(nextEdition(w.publication, one), { edition: 1, previous: null });
    w.now.randomStuck = true;
    newCase(w);
    refused(drawCaseId(w.publication), "ids_exhausted");
  },

  // canon:wbh9js — The public page of an edition shows when it was signed and when it was published
  "a signing cannot be later than now, or earlier than the preparation or the last edition": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const clear = async (doc: CaseDocument, signedAt: string) =>
      clearEdition(w.publication, value(await verify(w, await signed(w, doc))), {
        signedAt: signedAt as Instant,
        delivered: "by_signer",
      });
    refused(await clear(caseOf(of), "2026-12-21T09:30:01Z"), "signing_misdated");
    refused(await clear(caseOf(of), "2026-12-20T09:59:59Z"), "signing_misdated");
    assert.ok((await clear(caseOf(of), "2026-12-20T10:00:00Z")).ok);
    await publish(w, caseOf(of));
    const second = { ...revised(w, of), preparedAt: caseOf(of).preparedAt };
    refused(await clear(second, "2026-12-21T09:29:59Z"), "signing_misdated");
    w.clock.advance(1_000);
    assert.ok((await clear(second, "2026-12-21T09:30:00Z")).ok);
  },

  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a signing given by its day alone is judged by days, and shown as a day": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const clear = async (doc: CaseDocument, day: string) =>
      clearEdition(w.publication, value(await verify(w, await signed(w, doc))), {
        signedAt: day as CaseDay,
        delivered: "by_signer",
      });
    // Prepared at 10:00 on the 20th, and now is 09:30 on the 21st.
    refused(await clear(caseOf(of), "2026-12-22"), "signing_misdated");
    refused(await clear(caseOf(of), "2026-12-19"), "signing_misdated");
    assert.ok((await clear(caseOf(of), "2026-12-21")).ok);
    const cleared = value(await clear(caseOf(of), "2026-12-20"));
    await carry(w, cleared);
    value(publishEdition(w.publication, value(await readyEdition(w.publication, w.ctx, cleared))));
    assert.equal(value(publishedEdition(w.publication, at(of))).signedAt, "2026-12-20");
    // The edition before was published on the 21st: that day will do, whatever the hour, and the one before won't.
    const second = { ...revised(w, of), preparedAt: caseOf(of).preparedAt };
    refused(await clear(second, "2026-12-20"), "signing_misdated");
    assert.ok((await clear(second, "2026-12-21")).ok);
  },

  // canon:6cn64k — A finding serves many cases, and a project may span several
  "a finding keeps one number for one version, whichever case names it; of two cases prepared at once with a new version each, the second is prepared again":
    async (state, env) => {
      const w = await world(state, env);
      const [one, two, three] = [newCase(w), newCase(w), newCase(w)];
      await publish(w, caseOf(one));
      await publish(w, caseOf(two));
      const changed = (question: string) => finding({ question });
      const digestOf = (doc: CaseDocument) => doc.findings[0]?.sha256 ?? assert.fail("no finding");
      const first = caseOf(three, { chain: [changed("Was it put to a vote?")] }, [{ key: "lease", edition: 2 }]);
      const second = caseOf(newCase(w), { chain: [changed("Was a vote held?")] }, [{ key: "lease", edition: 2 }]);
      assert.equal(findingEdition(w.publication, LEASE_Q, digestOf(caseOf(one))), 1);
      assert.equal(findingEdition(w.publication, LEASE_Q, digestOf(first)), 2);
      const cleared = value(await clearing(w, second));
      await carry(w, cleared);
      const ready = value(await readyEdition(w.publication, w.ctx, cleared));
      await publish(w, first);
      const before = everyRow(w);
      refused(publishEdition(w.publication, ready), "finding_edition_differs", { finding: "lease" });
      assert.equal(everyRow(w), before);
      assert.equal(findingEdition(w.publication, LEASE_Q, digestOf(second)), 3);
    },

  // canon:md8pv8 — Nothing crosses to the public outside a signed case
  "no file is held for an act that is refused, and none the act does not carry": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    refused(await clearing(w, caseOf(id("CASE-2026-aaaabbbbccccdddd"))), "case_not_drawn");
    const cleared = value(await clearing(w, caseOf(of)));
    const stray = file("a file of nobody's");
    refused(await carryFile(w.publication, cleared, stray, bytesOf(stray)), "file_not_named");
    refused(await beginCarrying(w.publication, cleared, stray), "file_not_named");
    refused(await carryFile(w.publication, cleared, MINUTES, bytesOf(LEASE)), "digest_mismatch");
    for (const digest of [stray, MINUTES]) assert.equal(await hasFile(w.files, digest), false);
    refused(await readyEdition(w.publication, w.ctx, cleared), "file_not_carried", { file: MINUTES });
    value(await carryFile(w.publication, cleared, MINUTES, bytesOf(MINUTES)));
    assert.ok((await carryFile(w.publication, cleared, MINUTES, bytesOf(MINUTES))).ok);
    refused(await readyEdition(w.publication, w.ctx, cleared), "file_not_carried", { file: MINUTES_TEXT });
  },

  // canon:2fvj3r — Expunging
  // canon:25dvvb — Material unlawful to possess is met by discovery and action, never by pre-screening
  "a file carried for an act then refused is dropped, one that anything committed names stays, and an act made ready before carries it anew":
    async (state, env) => {
      const w = await world(state, env);
      const cleared = value(await clearing(w, caseOf(newCase(w))));
      await carry(w, cleared);
      const ready = value(await readyEdition(w.publication, w.ctx, cleared));
      assert.equal(value(await dropCarried(w.publication, MINUTES)), "dropped");
      assert.equal(await hasFile(w.files, MINUTES), false);
      assert.equal(value(await dropCarried(w.publication, MINUTES)), "not_held");
      refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
      const again = value(await clearing(w, caseOf(newCase(w))));
      refused(await readyEdition(w.publication, w.ctx, again), "file_not_carried", { file: MINUTES });
      await publish(w, caseOf(newCase(w)));
      assert.equal(value(await dropCarried(w.publication, MINUTES)), "named");
      assert.ok(await hasFile(w.files, MINUTES));
    },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "while one of two overlapping drops of a file may still take it, no act that carries it is committed": async (
    state,
    env,
  ) => {
    // The first delete is held back until it is let through.
    let letThrough = (): void => {};
    const isLetThrough = new Promise<void>((resolve) => {
      letThrough = resolve;
    });
    let reach = (): void => {};
    const isReached = new Promise<void>((resolve) => {
      reach = resolve;
    });
    let deletes = 0;
    const bucket = new Proxy(env.FILES, {
      get(target, name) {
        const member = Reflect.get(target, name);
        if (typeof member !== "function") return member;
        return async (...args: unknown[]) => {
          if (name === "delete" && ++deletes === 1) {
            reach();
            await isLetThrough;
          }
          return Reflect.apply(member, target, args);
        };
      },
    });
    const w = await world(state, env, bucket);
    const cleared = value(await clearing(w, caseOf(newCase(w))));
    await carry(w, cleared);
    const first = dropCarried(w.publication, MINUTES);
    await isReached;
    assert.equal(value(await dropCarried(w.publication, MINUTES)), "dropped");
    // The second has ended and the first may still land, however long it takes: an act that carries the file anew is kept back.
    w.clock.advance(60 * 60_000);
    await carry(w, cleared);
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    letThrough();
    value(await first);
    assert.equal(await hasFile(w.files, MINUTES), false);
    refused(publishEdition(w.publication, ready), "file_being_destroyed", { file: MINUTES });
    await publish(w, caseOf(newCase(w)));
    assert.ok(await hasFile(w.files, MINUTES));
  },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  "the original of a photo, or of a document with something covered, and what travels as a fingerprint are owed by no act, refused if brought, and unknown after":
    async (state, env) => {
      const w = await world(state, env);
      const of = newCase(w);
      const photo = file("the photo as it was taken in");
      const copy = file("the photo with its marked areas covered");
      const memo = file("a memo that stays at home");
      const letter = file("a letter with an address in it, or its sealed fingerprint");
      const hidden = file("the letter with the address covered");
      const text = file("the text of the letter with the address covered");
      const lease = finding({
        legs: [
          ...finding().legs,
          contentLeg(photo, "INFO-2026-0003-gate-photo", "Gate four."),
          contentLeg(letter, "INFO-2026-0005-letter", "She signed it."),
        ],
      });
      const doc = caseOf(
        of,
        {
          chain: [lease, dredging({ legs: [contentLeg(memo, "INFO-2026-0004-memo", "Nine million.")] })],
          materials: [
            ...caseOf(of).materials,
            document(photo, "INFO-2026-0003-gate-photo", {
              is: "photo",
              travels: { as: "photo_copy", copy, pixels: sha256("pixels"), covered: true },
              sealed: true,
            }),
            // canon:vdyj3p — The documents a case relies on travel whole and unredacted, but for a person's home address in one that wasn't public
            document(letter, "INFO-2026-0005-letter", {
              travels: { as: "covered_copy", copy: hidden, covered: ["home_address"], leftOut: [] },
              text,
              sealed: true,
            }),
            document(memo, "INFO-2026-0004-memo", { travels: { as: "fingerprint" }, selfAttested: null }),
          ],
        },
        [{ key: "lease" }, { key: "dredging", role: "supporting" }],
      );
      w.now.bytes.set("INFO-2026-0003-gate-photo", sha256("the photo itself"));
      refused(
        await clearing(w, doc),
        "bytes_unknown",
        { file: letter },
        "nobody can tell whether it was deleted as unlawful to hold",
      );
      w.now.bytes.set("INFO-2026-0005-letter", sha256("the letter itself"));
      const cleared = value(await clearing(w, doc));
      const owed = filesOwed(cleared).map((one) => one.sha256);
      assert.deepEqual([owed.includes(copy), owed.includes(photo), owed.includes(memo)], [true, false, false]);
      assert.deepEqual([owed.includes(hidden), owed.includes(text), owed.includes(letter)], [true, true, false]);
      for (const digest of [photo, memo, letter])
        refused(await carryFile(w.publication, cleared, digest, bytesOf(digest)), "file_not_named");
      await publish(w, doc);
      refused(whereIs(w.publication, photo), "file_unknown");
      assert.deepEqual(value(whereIs(w.publication, memo)), [{ at: at(of), fingerprintOnly: true }]);
      refused(await readPublishedFile(w.publication, memo, whole), "file_unknown");
      assert.deepEqual(
        value(signaturesOf(w.publication, at(of))).map(({ of: its }) => its),
        [
          { finding: "lease" },
          { finding: "dredging" },
          { material: MINUTES },
          { material: LEASE },
          { material: photo },
          { material: letter },
          { material: memo },
        ],
      );
    },

  // canon:k8jkfx — A relied-on photo travels with members' marked areas covered, a member's document cleaned, and every published picture without camera details
  // canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
  "a letter that held nothing to clean is carried as its own copy, in a case that gives its day alone": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const letter = file("a letter from somebody unnamed");
    const token = file("a timestamp asked after the day had ended");
    const withheld = { withheld: true, reason: "They fear for their job" } as const;
    const on = (preparedAt: string) =>
      caseOf(newCase(w), {
        preparedAt: preparedAt as CaseDocument["preparedAt"],
        // Evidence from a source not named counts a letter lower, and this project declares no bar.
        bar: null,
        chain: [
          finding({ legs: [...finding().legs, contentLeg(letter, "INFO-2026-7h3k9m2x5q8d4w6r", "Skip the vote.")] }),
        ],
        materials: [
          ...caseOf(newCase(w)).materials,
          document(letter, "INFO-2026-7h3k9m2x5q8d4w6r", {
            is: "member_document",
            travels: { as: "cleaned_copy", copy: letter, nothingToClean: true },
            custody: [{ who: withheld, did: "handed it over", day: "2026-12-18" }],
            author: withheld,
            source: {
              ...withheld,
              knows: { notSafeToSay: true },
              genuine: null,
              receipts: [{ fingerprint: sha256("a receipt"), day: "2026-12-18" }],
            },
            captureGrade: "B",
            selfAttested: null,
            origin: null,
            attestations: [
              { by: "timestamp", authority: "An authority", day: "2026-12-19", token },
              {
                by: "member",
                day: "2026-12-18",
                knowsSource: true,
                credit: { level: "cover", name: "Heron" },
                signed: null,
              },
            ],
            earlierTimestamp: "left_out",
          }),
        ].sort((one, other) => (one.sha256 < other.sha256 ? -1 : 1)),
      });
    refused(await clearing(w, on("2026-12-22")), "signing_misdated");
    const doc = on("2026-12-21");
    await publish(w, doc);
    const path = `materials/${letter}/copy`;
    assert.deepEqual(value(whereIs(w.publication, letter)), [{ at: at(doc.case), path }]);
    assert.ok((await readPublishedFile(w.publication, letter, { offset: 0, length: 5 })).ok);
    // An hour told is a fault of the case, and is refused before anything of it is stored.
    const told = { ...on("2026-12-21"), preparedAt: "2026-12-18T14:05:00Z" as CaseDocument["preparedAt"] };
    const verified = await verifyEdition(w.publication, w.ctx, await signed(w, told), ANA_M);
    assert.ok(!verified.ok && verified.code === "case_checks_failed" && "faults" in verified);
    assert.ok(verified.faults?.some(({ check }) => check === "hour_told"));
  },

  "a file is carried in parts, taken up again from what was kept, and an upload can be dropped": async (state, env) => {
    const w = await world(state, env);
    const cleared = value(await clearing(w, caseOf(newCase(w))));
    const begun = value(await beginCarrying(w.publication, cleared, MINUTES));
    assert.ok(begun !== null);
    refused(await carryPart(w.publication, begun, new Uint8Array(0)), "part_malformed");
    const put = value(await carryPart(w.publication, begun, bytesOf(MINUTES)));
    const kept = value(parseFileUpload(JSON.parse(JSON.stringify(put))));
    value(await finishCarrying(w.publication, cleared, kept));
    assert.equal(value(await beginCarrying(w.publication, cleared, MINUTES)), null);

    const wrong = value(await beginCarrying(w.publication, cleared, LEASE));
    assert.ok(wrong !== null);
    const crossed = value(await carryPart(w.publication, wrong, bytesOf(MINUTES)));
    refused(await finishCarrying(w.publication, cleared, crossed), "digest_mismatch");

    const dropped = value(await beginCarrying(w.publication, cleared, LEASE));
    assert.ok(dropped !== null);
    assert.equal(value(await abandonCarrying(w.publication, dropped)), true);
    refused(await carryPart(w.publication, dropped, bytesOf(LEASE)), "upload_lost");
    const again = value(await beginCarrying(w.publication, cleared, LEASE));
    assert.ok(again !== null);
    const full = value(await carryPart(w.publication, again, bytesOf(LEASE)));
    value(await abandonCarrying(w.publication, full));
    refused(await finishCarrying(w.publication, cleared, full), "upload_lost");

    // An upload begun for one act is no file of another.
    const memo = file("a memo of another case");
    const other = caseOf(newCase(w), {
      chain: [finding({ legs: [...finding().legs, contentLeg(memo, "INFO-2026-0004-memo", "Skip it.")] })],
      materials: [...caseOf(newCase(w)).materials, document(memo, "INFO-2026-0004-memo", { text: MINUTES_TEXT })],
    });
    const theirs = value(await beginCarrying(w.publication, value(await clearing(w, other)), memo));
    assert.ok(theirs !== null);
    refused(await finishCarrying(w.publication, cleared, theirs), "file_not_named");
  },

  "a bucket that fails is said to have failed, and nothing is taken from it": async (state, env) => {
    let down = false;
    const bucket = new Proxy(env.FILES, {
      get: (target, name) => {
        const its = Reflect.get(target, name) as unknown;
        return typeof its !== "function"
          ? its
          : (...given: unknown[]) => {
              if (down) throw new Error("the bucket is down");
              return Reflect.apply(its, target, given);
            };
      },
    });
    const w = await world(state, env, bucket);
    const of = newCase(w);
    const cleared = value(await clearing(w, caseOf(of)));
    await carry(w, cleared);
    down = true;
    refused(await carryFile(w.publication, cleared, MINUTES, bytesOf(MINUTES)), "files_unavailable");
    refused(await beginCarrying(w.publication, cleared, MINUTES), "files_unavailable");
    refused(await readyEdition(w.publication, w.ctx, cleared), "files_unavailable");
    down = false;
    value(publishEdition(w.publication, value(await readyEdition(w.publication, w.ctx, cleared))));
    down = true;
    refused(await readPublishedFile(w.publication, MINUTES, whole), "files_unavailable");
  },

  // canon:c4p7nt — Overlapping executions are normal; an operation that can create something first takes a self-expiring claim
  "a file whose drop the bucket failed at first is carried anew a minute after a later drop is answered": async (
    state,
    env,
  ) => {
    let down = false;
    const bucket = new Proxy(env.FILES, {
      get: (target, name) => {
        const its = Reflect.get(target, name) as unknown;
        return typeof its !== "function"
          ? its
          : (...given: unknown[]) => {
              if (down) throw new Error("the bucket is down");
              return Reflect.apply(its, target, given);
            };
      },
    });
    const w = await world(state, env, bucket);
    const cleared = value(await clearing(w, caseOf(newCase(w))));
    await carry(w, cleared);
    down = true;
    refused(await dropCarried(w.publication, MINUTES), "files_unavailable");
    down = false;
    assert.equal(value(await dropCarried(w.publication, MINUTES)), "dropped");
    await carry(w, cleared);
    // What failed may still land for a moment, and then no more.
    const early = value(await readyEdition(w.publication, w.ctx, cleared));
    refused(publishEdition(w.publication, early), "file_being_destroyed", { file: MINUTES });
    w.clock.advance(60_000);
    await publish(w, caseOf(newCase(w)));
    assert.ok(await hasFile(w.files, MINUTES));
  },

  // canon:0m1gtg — For publishing, the capability governs the surface and the key the authority
  // canon:ben2x2 — A case is committed only under an owner's signature
  "the key is asked again after the files, and the owners in the commit": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const cleared = value(await clearing(w, caseOf(of)));
    await carry(w, cleared);
    w.now.refusedKeys.set(keyOf(w, ANA_M).key, "key_revoked");
    refused(await readyEdition(w.publication, w.ctx, cleared), "key_not_accepted", { why: "key_revoked" });
    w.now.refusedKeys.clear();
    refused(await readyEdition(w.publication, w.stranger, cleared), "class_refused");
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    w.now.owners.set(PROJECT, [BO_M]);
    const before = everyRow(w);
    refused(publishEdition(w.publication, ready), "signer_not_owner");
    refused(await clearingOf(w, caseOf(of), ready), "signer_not_owner");
    assert.equal(everyRow(w), before);
  },

  // canon:4tm890 — Publication cannot be undone, and below it nothing is undone silently
  "a commit that fails partway leaves nothing, and the same act then publishes": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const cleared = value(await clearing(w, caseOf(of)));
    await carry(w, cleared);
    const ready = value(await readyEdition(w.publication, w.ctx, cleared));
    const before = everyRow(w);
    // The feed is written last, so a fault there comes after every other row.
    const [moves] = state.storage.sql
      .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE 'published%moves'")
      .toArray();
    state.storage.sql.exec(
      `CREATE TRIGGER stops BEFORE INSERT ON "${String(moves?.["name"])}" BEGIN SELECT RAISE(ABORT, 'stopped'); END`,
    );
    assert.throws(() => publishEdition(w.publication, ready));
    state.storage.sql.exec("DROP TRIGGER stops");
    assert.equal(everyRow(w), before);
    refused(whereIs(w.publication, MINUTES), "file_unknown");
    assert.equal(value(publishEdition(w.publication, ready)).published, "now");
  },

  "a step takes only what the one before it made": async (state, env) => {
    const w = await world(state, env);
    const doc = caseOf(newCase(w));
    const verified = value(await verify(w, await signed(w, doc)));
    const act = { signedAt: now(w), delivered: "by_signer" } as const;
    const cleared = value(clearEdition(w.publication, verified, act));
    assert.throws(() => clearEdition(w.publication, { ...verified } as VerifiedEdition, act), TypeError);
    assert.throws(() => filesOwed(verified as unknown as ClearedEdition), TypeError);
    assert.throws(() => publishEdition(w.publication, cleared as unknown as ReadyEdition), TypeError);
    await assert.rejects(readyEdition(w.publication, w.ctx, verified as unknown as ClearedEdition), TypeError);

    // An entry that another record's docket cleared brings no file here.
    const of = newCase(w);
    await publish(w, caseOf(of));
    const another = startPublicDocket(w.docketGiven);
    const held = { project: PROJECT, newest: sha256("theirs"), publishedAt: [now(w)] };
    const theirs = { caseHeld: () => held, carrying: () => [], isGoing: () => false } as unknown as EditionsAsked;
    value(registerEditions(another, theirs));
    const entry = value(await clearingEntry({ ...w, docket: another }, entryOf(w, of, response())));
    await assert.rejects(carryFile(w.publication, entry, file(REPLY), bytesOf(file(REPLY))), TypeError);
  },

  "a long text is held in pieces and read by any range of it": async (state, env) => {
    const w = await world(state, env);
    const of = newCase(w);
    const long = "señales del muelle — ".repeat(60_000);
    const doc = caseOf(of, { statements: { ...caseOf(of).statements, scope: [own(long)] } });
    const receipt = await publish(w, doc);
    const text = new TextEncoder().encode(writeCaseDocument(doc));
    assert.ok(text.length > 2_000_000);
    const read = value(publishedEdition(w.publication, at(of))).document;
    assert.ok(read.text === writeCaseDocument(doc));
    for (const [offset, length] of [
      [0, 10],
      [999_990, 20],
      [text.length - 5, 100],
      [500_000, 1_200_000],
    ] as const) {
      const range = value(await readPublishedFile(w.publication, receipt.document, { offset, length }));
      assert.deepEqual([range.size, range.bytes], [text.length, text.slice(offset, offset + length)]);
    }
    refused(
      await readPublishedFile(w.publication, receipt.document, { offset: text.length, length: 1 }),
      "range_malformed",
    );
  },
});

/** Clears an act again while its first clearing is still held. */
async function clearingOf(w: World, doc: CaseDocument, _ready: ReadyEdition) {
  // Verifying asks for the owner too, so the owner is put back while it does.
  const owners = w.now.owners.get(PROJECT) ?? [];
  w.now.owners.set(PROJECT, [ANA_M]);
  const verified = value(await verify(w, await signed(w, doc)));
  w.now.owners.set(PROJECT, owners);
  return clearEdition(w.publication, verified, { signedAt: now(w), delivered: "by_signer" });
}
