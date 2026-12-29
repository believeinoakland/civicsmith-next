// The homes of one byte sequence: one open to the team, and, limited to projects, one for each set of projects and each
// member who brought the bytes in; none telling of another; standing side by side once opened; and each with its own
// receipts, weight, parts and expunging.
import assert from "node:assert/strict";
import type { Id, ObjectTypeName } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import {
  auditPage,
  deleteBundle,
  promote,
  readBundle,
  registerProjectReader,
  registerReleaseJudge,
  registerRestrictionJudge,
  releaseRestriction,
  restrictBundles,
  widenRestriction,
} from "@civicsmith/kernel-record";
import { askHold } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  captureUnstated,
  determineAuthority,
  expungeDocument,
  homesOf,
  type Part,
  partsHeld,
  receiptsOf,
  recordReceipt,
  registerBytes,
  weightOf,
} from "../../contract.ts";
import {
  ANNS,
  actor,
  capture,
  createDocument,
  digest,
  direct,
  documentOf,
  homed,
  id,
  inline,
  inTx,
  large,
  receive,
  refusedWith,
  uploaded,
  value,
  type World,
  world,
} from "./support.ts";

const PACKET = digest("a packet handed over");
const OTHER = id("PRJ-2026-0002");

const limited = (w: World, broughtBy: string, giver: string, restrictedTo: readonly Id<string>[] = [ANNS]) =>
  capture(w, PACKET, uploaded(giver), { ctx: w.ctx.scheduler, broughtBy, restrictedTo });

// Registers the bytes for a new document of the sight given, and answers what the register did.
const again = (w: World, ctx = w.ctx.ann, restrictedTo?: readonly Id<string>[], broughtBy?: string) =>
  inTx(w.intakeStore, (tx) => {
    const made = createDocument(w, tx, [], ctx, restrictedTo);
    const by = broughtBy === undefined ? [] : [actor(broughtBy)];
    return registerBytes(w.provenance, tx, ctx, PACKET, made.bundle, [], ...by);
  });

const open = (w: World, document: Id<string>) =>
  value(
    inTx(w.intakeStore, (tx) =>
      releaseRestriction(w.intake, tx, w.ctx.ann, { bundle: document, reason: "The source agreed." }),
    ),
  );

const limitNow = (w: World, document: Id<string>, restrictedTo: readonly Id<string>[] = [ANNS], ctx = w.ctx.ann) =>
  value(
    inTx(w.intakeStore, (tx) =>
      restrictBundles(w.intake, tx, ctx, {
        bundles: [document],
        restrictedTo,
        projects: [ANNS, OTHER],
        reason: "It was given in confidence.",
      }),
    ),
  );

const withProjects = async (s: DurableObjectState) => {
  const w = await world(s);
  value(
    registerProjectReader(w.record, (project) => ([ANNS, OTHER].includes(project) ? { owners: [actor("ann")] } : null)),
  );
  value(registerReleaseJudge(w.intake, "document" as ObjectTypeName, () => true));
  value(registerRestrictionJudge(w.intake, "document" as ObjectTypeName, () => true));
  return w;
};

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "the same bytes have a home for each sight and, where limited, each member, and none is told of to who may not see it":
    async (s) => {
      const w = await withProjects(s);
      const anns = limited(w, "ann", "Ann's giver");
      const bos = limited(w, "bo", "Bo's giver");
      const both = limited(w, "ann", "a third giver", [OTHER, ANNS]);
      const fetched = capture(w, PACKET, direct(undefined, undefined, { onBehalfOf: actor("bo") }), { ctx: w.ctx.bo });
      assert.deepEqual(
        homesOf(w.provenance, w.ctx.ann, PACKET),
        homed(anns.document, bos.document, both.document, fetched.document),
      );
      assert.deepEqual(homesOf(w.provenance, w.ctx.bo, PACKET), homed(fetched.document));
      assert.deepEqual(receiptsOf(w.provenance, w.ctx.bo, PACKET), [fetched.receipt]);
      assert.equal(receiptsOf(w.provenance, w.ctx.ann, PACKET).length, 4);
    },

  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a second home of one sight is refused: of the same projects in any order and the same member, or of the team":
    async (s) => {
      const w = await withProjects(s);
      const first = limited(w, "ann", "a giver", [ANNS, OTHER]);
      assert.deepEqual(again(w, w.ctx.scheduler, [OTHER, ANNS], "ann"), {
        ok: false,
        code: "home_held",
        holder: first.document,
      });
      assert.deepEqual(value(again(w, w.ctx.ann, [ANNS])), { registered: "home" }, "her own call names her");
      refusedWith(again(w, w.ctx.scheduler, [ANNS], "ann"), "home_held");
      assert.deepEqual(value(again(w, w.ctx.scheduler, [ANNS], "bo")), { registered: "home" });
      assert.deepEqual(value(again(w, w.ctx.bo)), { registered: "home" }, "nothing tells Bo that Ann holds them");
      refusedWith(again(w), "home_held");
      assert.throws(() => again(w, w.ctx.scheduler, [ANNS]), /the member who brought it in/);
    },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a home opened to the team counts as open, stands beside one open already, and leaves room for a limited one": async (
    s,
  ) => {
    const w = await withProjects(s);
    const secret = limited(w, "ann", "a giver");
    open(w, secret.document);
    assert.deepEqual(again(w, w.ctx.bo), { ok: false, code: "home_held", holder: secret.document });
    const second = limited(w, "ann", "another giver");
    open(w, second.document);
    assert.deepEqual(homesOf(w.provenance, w.ctx.bo, PACKET), homed(secret.document, second.document));
    refusedWith(again(w, w.ctx.bo), "home_held", "whichever of them");
    const live = value(
      inTx(w.intakeStore, (tx) => registerBytes(w.provenance, tx, w.ctx.bo, PACKET, second.document, [])),
    );
    assert.deepEqual(live, { registered: "revision" });
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  "a home limited since it was registered is told of to who may see it now, and leaves room for an open one": async (
    s,
  ) => {
    const w = await withProjects(s);
    const given = capture(w, PACKET, uploaded("a giver"));
    limitNow(w, given.document);
    const told = (ctx = w.ctx.bo) => [
      homesOf(w.provenance, ctx, PACKET).home,
      receiptsOf(w.provenance, ctx, PACKET).length,
      captureUnstated(w.provenance, ctx, PACKET),
    ];
    assert.deepEqual(told(), ["unregistered", 0, null]);
    assert.deepEqual(told(w.ctx.ann)[1], 1);
    refusedWith(again(w, w.ctx.ann, [ANNS]), "home_held", "Ann limited it to that project already");
    assert.deepEqual(value(again(w, w.ctx.scheduler, [ANNS], "bo")), { registered: "home" }, "Bo did not");
    const found = capture(w, PACKET, direct(undefined, undefined, { onBehalfOf: actor("bo") }), { ctx: w.ctx.bo });
    assert.deepEqual(homesOf(w.provenance, w.ctx.bo, PACKET), homed(found.document));
    assert.equal(receiptsOf(w.provenance, w.ctx.bo, PACKET).length, 1);
    const findings = async () =>
      (await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50)).findings.map((one) => one.finding.code);
    assert.deepEqual(await findings(), []);
    // Limited to another project once it was opened, it is seen by that one's members alone, whatever its rows say.
    open(w, given.document);
    limitNow(w, given.document, [OTHER], w.ctx.cy);
    const homes = (ctx = w.ctx.ann) => homesOf(w.provenance, ctx, PACKET);
    const others = [homes(), homes(w.ctx.cy)].map(
      (one) => one.home === "held" && one.documents.includes(given.document),
    );
    assert.deepEqual(others, [false, true]);
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a home shared with more projects is of those from then on, beside another of the same member that has them already":
    async (s) => {
      const w = await withProjects(s);
      const [first, second] = [limited(w, "ann", "a giver"), limited(w, "ann", "a giver", [OTHER, ANNS])];
      const widening = { bundle: first.document, projects: [OTHER], reason: "They work on it too." };
      value(inTx(w.intakeStore, (tx) => widenRestriction(w.intake, tx, w.ctx.ann, widening)));
      assert.deepEqual(homesOf(w.provenance, w.ctx.cy, PACKET), homed(first.document, second.document));
      const both = again(w, w.ctx.scheduler, [ANNS, OTHER], "ann");
      assert.deepEqual(both, { ok: false, code: "home_held", holder: first.document });
      const alone = again(w, w.ctx.scheduler, [ANNS], "ann");
      assert.deepEqual(value(alone), { registered: "home" }, "it is of the first project alone no more");
    },

  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "a home opened to the team and deleted since still refuses a second open one": async (s) => {
    const w = await withProjects(s);
    const secret = limited(w, "ann", "a giver");
    open(w, secret.document);
    const { version } = value(readBundle(w.intake, w.ctx.ann, secret.document));
    value(
      inTx(w.intakeStore, (tx) =>
        deleteBundle(w.intake, tx, w.ctx.ann, { bundle: secret.document, base: version, reason: "Not ours." }),
      ),
    );
    assert.deepEqual(again(w, w.ctx.bo), { ok: false, code: "home_held" });
    assert.deepEqual(value(again(w, w.ctx.ann, [ANNS])), { registered: "home" }, "a limited one is of another sight");
  },

  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:jar177 — The register is keyed by the bytes, and a capture has one home for each circle of readers
  "what the team may publish is judged by the homes open to it now, and no limited home's receipt stands in for theirs":
    async (s) => {
      const w = await withProjects(s);
      const publish = () => {
        const outcome = inTx(w.editionsStore, (tx) =>
          promote(w.editions, tx, w.ctx.ann, {
            target: { create: "edition" as ObjectTypeName, year: 2026, slug: null },
            writer: { writer: "authored" },
            files: [inline("bundle.md", documentOf("edition")), large("a.pdf", PACKET)],
            resolves: [],
          }),
        );
        return outcome.ok ? [] : (outcome.findings ?? []).map((found) => found.code);
      };
      const unstated = (ctx = w.ctx.ann) => captureUnstated(w.provenance, ctx, PACKET);
      const bare = value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [], w.ctx.ann, [ANNS]);
          const registered = registerBytes(w.provenance, tx, w.ctx.ann, PACKET, made.bundle, []);
          return registered.ok ? { ok: true as const, value: made.bundle } : registered;
        }),
      );
      assert.deepEqual([unstated(), unstated(w.ctx.bo)], [["route_unrecorded"], null], "to Bo there is none");
      limited(w, "bo", "a source in confidence");
      assert.deepEqual(
        [unstated(), publish()],
        [["route_unrecorded"], ["route_unrecorded"]],
        "each limited one counts",
      );
      open(w, bare);
      for (const ctx of [w.ctx.ann, w.ctx.bo]) assert.deepEqual(unstated(ctx), ["route_unrecorded"]);
      assert.deepEqual(publish(), ["route_unrecorded"]);
      value(receive(w, PACKET, bare, uploaded()));
      assert.deepEqual([unstated(w.ctx.bo), publish()], [[], []]);
    },

  // canon:ep3cxn — Registering held bytes under a second document is refused by name
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:ta5ckm — A check is fed identical input wherever it runs
  "the gate refuses the team a second home of what is open to it, and never tells of what is limited": async (s) => {
    const w = await withProjects(s);
    const secret = limited(w, "ann", "a giver");
    const holding = (ctx = w.ctx.bo, restrictedTo?: readonly Id<string>[]) =>
      inTx(w.intakeStore, (tx) =>
        promote(w.intake, tx, ctx, {
          target: {
            create: "document" as ObjectTypeName,
            year: 2026,
            slug: null,
            ...(restrictedTo === undefined ? {} : { restrictedTo }),
          },
          writer: { writer: "authored" },
          files: [inline("bundle.md", documentOf()), large("copy.bin", PACKET)],
          resolves: [],
        }),
      );
    const codes = (outcome: ReturnType<typeof holding>) =>
      outcome.ok ? "landed" : (outcome.findings ?? []).map((found) => [found.code, found.severity]);
    assert.equal(codes(holding()), "landed", "to Bo no document holds them");
    assert.equal(codes(holding(w.ctx.ann)), "landed", "nor is Ann stopped from holding them for the team");
    open(w, secret.document);
    for (const ctx of [w.ctx.bo, w.ctx.ann]) assert.deepEqual(codes(holding(ctx)), [["home_held", "error"]]);
    assert.equal(codes(holding(w.ctx.ann, [ANNS])), "landed", "a limited one is the register's to judge");
    const audited = await auditPage(w.record, w.ctx.scheduler, async () => true, [], 0, 50);
    assert.equal(
      audited.findings.filter((found) => found.finding.code === "home_held").length,
      2,
      "the two landed for the team before, and not the limited one",
    );
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:wtjztg — The evidence stays shared, with named exceptions
  "a file cut from one home of an archive takes that home's giver, and never another's": async (s) => {
    const w = await withProjects(s);
    const secret = limited(w, "ann", "a source in confidence");
    const shared = capture(w, PACKET, uploaded("Dana Ortiz, city clerk"), { ctx: w.ctx.bo });
    const cut = (text: string, containerDocument: Id<string>) =>
      inTx(w.intakeStore, (tx) => {
        const made = createDocument(w, tx, [], w.ctx.scheduler);
        value(registerBytes(w.provenance, tx, w.ctx.scheduler, digest(text), made.bundle, []));
        const observed = { route: "unpacked", container: PACKET, containerDocument, innerPath: "a.pdf" } as const;
        return recordReceipt(w.provenance, tx, w.ctx.scheduler, digest(text), made.bundle, "document", observed);
      });
    assert.deepEqual(value(cut("a letter", shared.document)).source, {
      source: "stated",
      giver: "Dana Ortiz, city clerk",
    });
    refusedWith(cut("another letter", secret.document), "container_restricted");
    refusedWith(cut("another letter", id("DOC-2026-0404")), "container_unregistered");
  },

  // canon:r6x1v0 — A capture may be published only with its route and authority stated
  // canon:svqks2 — Content authority is determined or undetermined, with a dated basis
  // canon:2mfdr7 — Weight is source authority, chain integrity and corroboration, side by side and never combined
  "a second home undoes no determination made of the first, tells its chain apart, and holds back no publication of it":
    async (s) => {
      const w = await withProjects(s);
      const shared = capture(w, PACKET, uploaded("Dana Ortiz, city clerk"), { ctx: w.ctx.bo });
      const outcome = { status: "determined", issuer: "Office of the City Clerk" } as const;
      value(
        await call(w.intakeOps, w.ctx.bo, determineAuthority, { capture: PACKET, document: shared.document, outcome }),
      );
      w.clock.advance(1000);
      value(
        inTx(w.intakeStore, (tx) => {
          const made = createDocument(w, tx, [], w.ctx.ann, [ANNS]);
          return registerBytes(w.provenance, tx, w.ctx.ann, PACKET, made.bundle, []);
        }),
      );
      assert.deepEqual(captureUnstated(w.provenance, w.ctx.bo, PACKET), [], "the limited home has no receipt, unsaid");
      const secret = limited(w, "bo", "a source in confidence");
      const weight = value(weightOf(w.provenance, w.ctx.ann, PACKET, []));
      assert.equal(weight.sourceAuthority.status, "determined");
      assert.deepEqual(
        weight.chainIntegrity.map((chain) => chain.document),
        [shared.document, secret.document],
      );
    },

  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "expunging one home leaves the other whole, its parts included, and names no byte the other still holds": async (
    s,
  ) => {
    const w = await withProjects(s);
    const text = "the only part";
    const parts: readonly Part[] = [{ sha256: digest(text), bytes: text.length, index: 0 }];
    const secret = capture(w, PACKET, uploaded(), { restrictedTo: [ANNS], parts });
    const shared = capture(w, PACKET, direct(undefined, undefined, { onBehalfOf: actor("bo") }), {
      ctx: w.ctx.bo,
      parts,
    });
    const expunge = (document: Id<string>, version: typeof secret.version) =>
      askHold(w.intakeStore, { form: "bundle", bundle: document }, (hold) =>
        inTx(w.intakeStore, (tx) => {
          value(deleteBundle(w.intake, tx, w.ctx.ann, { bundle: document, base: version, reason: "Not ours." }));
          return expungeDocument(w.provenance, tx, w.ctx.ann, { document, ground: { ground: "confidential" }, hold });
        }),
      );
    const reader = async () => ({ read: "held" as const, bytes: new TextEncoder().encode(text) });
    assert.deepEqual(value(await expunge(secret.document, secret.version)).bytes, []);
    assert.deepEqual(homesOf(w.provenance, w.ctx.ann, PACKET), homed(shared.document));
    assert.deepEqual(receiptsOf(w.provenance, w.ctx.ann, PACKET), [shared.receipt]);
    assert.deepEqual(await partsHeld(w.provenance, reader, PACKET), { parts: "sound" });
    assert.deepEqual(value(await expunge(shared.document, shared.version)).bytes, [PACKET, digest(text)].sort());
  },

  // canon:5e2cyt — A capture held in parts is never called absent or new for want of an object under its whole hash
  "homes that state other parts are each read: one sound is enough, and none is called missing while one cannot be told":
    async (s) => {
      const w = await withProjects(s);
      const part = (text: string): Part => ({ sha256: digest(text), bytes: text.length, index: 0 });
      capture(w, PACKET, uploaded(), { restrictedTo: [ANNS], parts: [part("one")] });
      capture(w, PACKET, direct(), { parts: [part("two")] });
      const over = (sound: string | null, unsure: string | null) => async (address: string) => {
        if (sound !== null && address === digest(sound))
          return { read: "held" as const, bytes: new TextEncoder().encode(sound) };
        return {
          read: unsure !== null && address === digest(unsure) ? ("undetermined" as const) : ("absent" as const),
        };
      };
      assert.deepEqual(await partsHeld(w.provenance, over("one", null), PACKET), { parts: "sound" });
      assert.deepEqual(await partsHeld(w.provenance, over("two", null), PACKET), { parts: "sound" });
      for (const unsure of ["one", "two"])
        assert.deepEqual(await partsHeld(w.provenance, over(null, unsure), PACKET), {
          parts: "undetermined",
          undetermined: 1,
        });
      assert.equal(Object(await partsHeld(w.provenance, over(null, null), PACKET)).parts, "missing");
    },
});
