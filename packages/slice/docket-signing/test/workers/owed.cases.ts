import assert from "node:assert/strict";
import type { ForeignCode } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { MINE, TIPS, value } from "@civicsmith/world-docket";
import { type About, publish, published } from "@civicsmith/world-docket/cases";
import { docketOwes, placeEntry, prepareEntry, registerLateDisclosures, withdrawEditions } from "../../contract.ts";
import { codesTold, inConflict, placed, prepared, preparedAndSigned, standing, stoppedAt, told } from "./support.ts";
import { type World, world } from "./world.ts";

const HOUR = 3_600_000;
const owes = async (w: World, of: string | null, by: "bo" | "ann" = "bo") =>
  w.done(by, docketOwes, { case: of, after: null, limit: 50 });
const disclosing = (of: string, answers: { finding: string; candidate: string | null } | { late: string }) =>
  ({
    place: "disclosure",
    case: of,
    edition: 1,
    says: "Another of our claims is in conflict with this one.",
    drafted: null,
    document: null,
    answers,
  }) as const;
const back = (of: string, entry: number) =>
  ({ place: "take_back", case: of, entry, reason: "It named the wrong claim." }) as const;

export const Cases = casesObject({
  // canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a newer edition and a late disclosure are owed until an entry answers them, and again once that is taken back":
    async (state, env) => {
      const w = await world(state, env);
      const { case: of, finding } = await published(w);
      assert.deepEqual(await owes(w, of), { items: [], next: null, untold: ["other_disclosures"] });
      assert.deepEqual(await codesTold(w, "bo"), [], "that nobody is there to tell is nothing an owner can mend");
      const since = w.today();
      const late = { key: "gap", code: "gap_found" as ForeignCode, values: { gap: 1 }, since: `${since}T00:00:00Z` };
      value(registerLateDisclosures(w.signing, async () => [late as never]));
      assert.deepEqual(
        registerLateDisclosures(w.signing, async () => null),
        {
          ok: false,
          code: "late_disclosures_registered",
        },
      );
      await publish(w, { project: TIPS, findings: [finding] }, of);
      const both = await owes(w, null);
      assert.deepEqual(
        both.items.map((one) => one.owes),
        ["new_edition", "late"],
      );
      assert.deepEqual(both.untold, []);
      const first = await w.done("bo", docketOwes, { case: null, after: null, limit: 1 });
      const second = await w.done("bo", docketOwes, { case: null, after: first.next, limit: 1 });
      assert.deepEqual([...first.items, ...second.items], both.items, "page by page the same");
      assert.equal(second.next, null);
      assert.deepEqual(await codesTold(w, "bo"), ["edition_owed", "late_disclosure"]);
      assert.deepEqual(await codesTold(w, "ann"), [], "nobody but an owner is told");
      assert.equal(await w.refused("ann", docketOwes, { case: of, after: null, limit: 5 }), "not_an_owner");
      assert.equal(await w.refused("bo", docketOwes, { case: of, after: "x", limit: 5 }), "position_malformed");

      await placed(w, { place: "new_edition", case: of, newer: 2 });
      await placed(w, { ...disclosing(of, { late: "gap" }), edition: 2 });
      assert.deepEqual((await owes(w, of)).items, []);
      assert.equal(
        await w.refused("bo", prepareEntry, { ...disclosing(of, { late: "gap" }), edition: 2 }),
        "nothing_owed",
      );
      w.clock.advance(HOUR);
      await placed(w, back(of, 1));
      await placed(w, back(of, 2));
      const again = await owes(w, of);
      assert.deepEqual(
        again.items.map((one) => one.owes),
        ["new_edition", "late"],
      );
      assert.ok(again.items.every((one) => one.since >= new Date(w.clock.now() - HOUR / 2).toISOString()));
    },

  // canon:ar00xf — A tension found after publication leaves the signed edition as it is
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a conflict found after publication is owed until an entry discloses it": async (state, env) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    w.clock.advance(HOUR);
    const { candidate } = await inConflict(w, finding.question, "The lease was put to a vote");
    const { question } = finding;
    const { items, untold } = await owes(w, of);
    assert.deepEqual(untold, ["other_disclosures"]);
    const [owed] = items;
    assert.ok(owed?.owes === "contradiction");
    const { since, ...rest } = owed;
    assert.deepEqual(rest, {
      owes: "contradiction",
      case: of,
      edition: 1,
      finding: question,
      candidate,
      standing: "in_tension",
      otherLimited: false,
      readInPart: false,
    });
    assert.ok(Math.abs(Date.parse(since) - w.clock.now()) < HOUR / 2, "since it was found, not since the case");
    assert.deepEqual(await codesTold(w, "bo"), ["contradiction_found"]);

    const answering = disclosing(of, { finding: question, candidate });
    assert.equal((await prepared(w, answering)).told.otherLimited, false);
    await placed(w, answering);
    assert.deepEqual((await owes(w, of)).items, []);
    await placed(w, back(of, 1));
    assert.equal((await owes(w, of)).items.length, 1);
  },

  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:m3nb22 — A count is a disclosure
  "conflicts whose other side the owner may not see are owed as one, and one entry answers them all": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of, finding } = await published(w);
    await inConflict(w, finding.question, "The lease was put to a vote", MINE);
    await inConflict(w, finding.question, "The lease was never approved", MINE);
    const { items } = await owes(w, of);
    assert.deepEqual(
      items.map((one) => one.owes === "contradiction" && [one.candidate, one.standing, one.otherLimited]),
      [[null, "unseen", false]],
    );
    const answering = disclosing(of, { finding: finding.question, candidate: null });
    assert.equal((await prepared(w, answering)).told.otherLimited, true);
    await placed(w, answering);
    assert.deepEqual((await owes(w, of)).items, []);
    const third = await inConflict(w, finding.question, "The lease went to another board", MINE);
    assert.equal((await owes(w, of)).items.length, 1, "one found since is owed anew");
    const named = disclosing(of, { finding: finding.question, candidate: third.candidate });
    assert.equal(await w.refused("bo", prepareEntry, named), "nothing_owed", "and is never confirmed by its id");
  },

  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  "a disclosure of the edition counts for the conflict it states, and one of the finding's own side alone only for one that stood as it was signed":
    async (state, env) => {
      const w = await world(state, env);
      w.here.owners.set(TIPS, ["bo", "ann"]);
      const claim = "The lease was approved without a vote";
      const finding = await w.claimed("lease", claim, "The Board approved the lease of pier one.\n");
      const seen = await inConflict(w, finding.question, "The lease was put to a vote");
      const hidden = await inConflict(w, finding.question, "The lease was never approved", MINE);
      const [own, says] = [{ to: "finding", finding: "lease" } as const, claim];
      const by = { level: "team" } as const;
      const at = new Date(w.clock.now()).toISOString().replace(/\.\d+Z/, "Z");
      const stated = { findings: ["lease"], acknowledged: { by, at }, publisherSays: null };
      const about = (contradictions: readonly unknown[]): About => ({
        project: TIPS,
        findings: [finding],
        over: () => ({ contradictions }) as never,
      });
      const notShown = { ...stated, standing: "not_shown", sides: [{ at: own, says }] };
      const shown = {
        ...stated,
        standing: "in_tension",
        sides: [
          { at: own, says },
          { at: own, says: "The lease was put to a vote" },
        ],
      };
      w.clock.advance(HOUR);
      const whole = await publish(w, about([shown, notShown]));
      const part = await publish(w, about([notShown]));
      await w.settle();
      const open = async ({ case: of }: typeof whole) => {
        const { items } = await w.done("ann", docketOwes, { case: of, after: null, limit: 50 });
        return items.map((one) => one.owes === "contradiction" && one.candidate);
      };
      assert.deepEqual(await open(whole), [], "both are disclosed");
      assert.deepEqual(
        (await open(part)).sort(),
        [seen.candidate, hidden.candidate].sort(),
        "of which of the two it is nobody can tell",
      );
      w.clock.advance(HOUR);
      const since = await inConflict(w, finding.question, "The lease went to another board", MINE);
      assert.deepEqual(await open(whole), [since.candidate], "one found after the signing was not disclosed by it");
    },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  "whoever signed an entry that stopped, and the owners, are asked to sign it again until the same is public": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const { case: of } = await published(w);
    const granting = {
      place: "standing_granted",
      case: of,
      edition: 1,
      holder: "Tenants' Union",
      reason: "Asked.",
    } as const;
    const withdrawal = { place: "withdrawal", case: of, editions: 1, reason: "The minutes were misread." } as const;
    const listing = { ...granting, edition: 1 };
    const [one, other] = [await preparedAndSigned(w, listing), await preparedAndSigned(w, withdrawal)];
    await stoppedAt(w, 2, placeEntry, one);
    await w.done("bo", withdrawEditions, other);
    assert.deepEqual((await standing(w, of))[1]?.slice(1, 3), ["standing_granted", "stopped"]);
    const [item, ...more] = await told(w, "bo");
    assert.equal(more.length, 0, "a withdrawn case owes nothing");
    assert.deepEqual(item?.summary, {
      code: "sign_again",
      values: { entry: 1, place: "standing_granted", why: "entry_stale" },
    });
    assert.deepEqual(item?.addressed, [
      { to: "member", member: "bo" },
      { to: "owners", project: TIPS },
    ]);
    assert.deepEqual(await codesTold(w, "cy"), []);
    await placed(w, { ...listing, reason: "They asked again." });
    assert.deepEqual(await codesTold(w, "bo"), []);
  },
});
