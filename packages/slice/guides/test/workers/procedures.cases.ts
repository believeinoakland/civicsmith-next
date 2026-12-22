// The procedure guides for a kind of action: the profiles' as they stand now, and the team's own beside them.
import assert from "node:assert/strict";
import { get, notYetReread } from "@civicsmith/found-jurisdictions";
import { canonicalJson, type JsonValue, sha256 } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  adoptGuide,
  expungeGuideWords,
  type Given,
  type ProfileGuide,
  procedureGuides,
  withdrawGuide,
} from "../../contract.ts";
import {
  act,
  ask,
  type CallerName,
  COMPLAINT,
  ELLERY,
  given,
  look,
  procedure,
  profile,
  reading,
  refusedWith,
  teams,
  type World,
  world,
  write,
} from "./support.ts";

const guides = (w: World, who: CallerName, asked: { own?: boolean; after?: string | null; limit?: number } = {}) =>
  look(w, who, procedureGuides, { action: COMPLAINT, own: false, after: null, limit: 200, ...asked });
const ids = async (w: World, who: CallerName, own: boolean) =>
  (await guides(w, who, { own })).team.items.map((one) => given(one).guide.id);

/** What the made-up profile writes. */
const written = (get(ELLERY) as unknown as { procedure_guides: readonly any[] }).procedure_guides[0];
const ITEMS = [
  { route: written.items[0].route, expect: written.items[0].expect, citation: written.items[0].citation, after: [] },
  { route: written.items[1].route, expect: null, citation: written.items[1].citation, after: written.items[1].after },
];

export const Cases = casesObject({
  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  // canon:0g18m6 — Procedure guide
  // canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
  "a profile's guide is answered with its routes in its order, its status and basis, labeled, and named by its text":
    async (state) => {
      const w = await world(state);
      const body = { purpose: "procedure", action: COMPLAINT, items: ITEMS } as unknown as JsonValue;
      assert.deepEqual(await guides(w, "ann"), {
        action: COMPLAINT,
        label: "legal_information_not_legal_advice",
        profiles: {
          state: "held",
          guide: {
            given: true,
            value: {
              ref: { profile: ELLERY, action: COMPLAINT, digest: sha256(canonicalJson(body)) },
              items: ITEMS,
              status: "researched",
              withheldFromAssistant: null,
              bases: [{ profile: ELLERY, basis: "TEST", confirmBy: null }],
            },
          },
        },
        team: { items: [], next: null },
      });
    },

  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  "a kind that follows a procedure and has no guide is missing one, apart from a kind that needs none or no profile holds":
    async (state) => {
      const w = await world(state);
      const kinds = (get(ELLERY) as unknown as { action_kinds: readonly { kind: string }[] }).action_kinds;
      const none = kinds.find(({ kind }) => kind !== COMPLAINT && kind !== "records_request")?.kind;
      w.now.profiles = [
        profile("test-none", (copy) => {
          copy.action_kinds.find((one: any) => one.kind === none).procedure = "none";
        }),
      ];
      for (const [action, expected] of [
        ["records_request", "missing"],
        [String(none), "none_needed"],
        ["no_such_kind", "not_given"],
        ["", "not_given"],
      ] as const)
        for (const who of ["ann", "annRun"] as const) {
          const answered = await look(w, who, procedureGuides, { action, own: true, after: null, limit: 1 });
          assert.deepEqual(
            [answered.profiles, answered.team],
            [{ state: expected }, { items: [], next: null }],
            action,
          );
        }
      w.now.profiles = [];
      assert.deepEqual((await guides(w, "ann")).profiles, { state: "not_given" });
    },

  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "profiles that differ on whether a kind follows a procedure are answered with what each says, and none is chosen":
    async (state) => {
      const w = await world(state);
      const says = (id: string, change: (copy: { [section: string]: any }) => void = () => {}) =>
        profile(id, (copy) => {
          copy.action_kinds.find((one: any) => one.kind === COMPLAINT).procedure = "none";
          copy.procedure_guides = [];
          change(copy);
        });
      w.now.profiles = [ELLERY, says("test-none")];
      const said = [
        { profile: ELLERY, procedure: "followed", basis: "TEST" },
        { profile: "test-none", procedure: "none", basis: "TEST" },
      ];
      assert.deepEqual((await guides(w, "ann")).profiles, { state: "undetermined", guides: [], says: said });
      const other = profile("test-other", (copy) => copy.procedure_guides[0].items.reverse());
      w.now.profiles = [ELLERY, says("test-none"), other];
      const { profiles } = await guides(w, "ann");
      if (profiles.state !== "undetermined") assert.fail(profiles.state);
      assert.deepEqual(
        profiles.guides.map((guide) => given(guide).ref.profile),
        [ELLERY, "test-other"],
      );
      assert.deepEqual(
        profiles.says.map((one) => [one.profile, one.procedure]),
        [
          [ELLERY, "followed"],
          ["test-none", "none"],
          ["test-other", "followed"],
        ],
      );
    },

  // canon:0qst79 — A team's active profiles are read as one, and a fact they disagree on is withheld, never chosen
  "profiles that agree give one guide with each one's basis; where they disagree each one's is shown and none chosen":
    async (state) => {
      const w = await world(state);
      const same = profile("test-same", (copy) => {
        copy.procedure_guides[0].basis = notYetReread;
        copy.procedure_guides[0].confirm_by = "2027-03-01";
      });
      w.now.profiles = [ELLERY, same];
      const agreed = (await guides(w, "ann")).profiles;
      if (agreed.state !== "held") assert.fail(agreed.state);
      const one = given(agreed.guide);
      assert.deepEqual(one.bases, [
        { profile: ELLERY, basis: "TEST", confirmBy: null },
        { profile: "test-same", basis: notYetReread, confirmBy: "2027-03-01" },
      ]);
      const other = profile("test-other", (copy) => copy.procedure_guides[0].items.reverse());
      const ruled = profile("test-ruled", (copy) => {
        copy.procedure_guides[0].status = "ruled";
      });
      w.now.profiles = [other, ELLERY, same, ruled];
      const { profiles } = await guides(w, "ann");
      if (profiles.state !== "undetermined") assert.fail(profiles.state);
      assert.deepEqual(profiles.says, [], "that it follows a procedure is agreed");
      const all = profiles.guides.map((guide: Given<ProfileGuide>) => given(guide));
      assert.deepEqual(
        all.map((guide) => [guide.ref.profile, guide.status, guide.bases.map((basis) => basis.profile)]),
        [
          ["test-other", "researched", ["test-other"]],
          [ELLERY, "researched", [ELLERY, "test-same"]],
          ["test-ruled", "ruled", ["test-ruled"]],
        ],
      );
      assert.deepEqual(
        all[1]?.bases.map((basis) => basis.confirmBy),
        [null, "2027-03-01"],
        "each keeps its own date",
      );
      assert.deepEqual(all[0]?.items, [...ITEMS].reverse());
      assert.equal(all[1]?.ref.digest, one.ref.digest);
      const ref = { ...one.ref, profile: "test-same" as typeof ELLERY };
      assert.deepEqual((await write(w, "ann", procedure(), ref)).basedOn, ref, "any profile that gives it names it");
    },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "a profile's guide the rules check finds words in is withheld from the assistant alone, by its name": async (
    state,
  ) => {
    const w = await world(state);
    w.now.rules = (body) =>
      canonicalJson(body as unknown as JsonValue).includes("Examiner") ? [{ item: 1, field: "route" }] : [];
    const seen = (await guides(w, "ann")).profiles;
    if (seen.state !== "held") assert.fail(seen.state);
    const { ref, withheldFromAssistant } = given(seen.guide);
    assert.equal(withheldFromAssistant, "loosens_rules");
    assert.deepEqual((await guides(w, "annRun")).profiles, {
      state: "held",
      guide: { given: false, guide: ref, why: "loosens_rules" },
    });
    w.now.profiles = [ELLERY, profile("test-other", (copy) => void copy.procedure_guides[0].items.pop())];
    const both = (await guides(w, "annRun")).profiles;
    if (both.state !== "undetermined") assert.fail(both.state);
    assert.deepEqual(
      both.guides.map((guide) => guide.given),
      [false, true],
    );
  },

  // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
  "the team's guides stand beside the profile's in the order adopted, then the caller's own in the order written":
    async (state) => {
      const w = await world(state);
      const [first, second, third] = [
        await write(w, "ann", procedure()),
        await write(w, "bo", procedure()),
        await write(w, "ann", procedure()),
      ];
      await teams(w, "ann", procedure("records_request"));
      await teams(w, "ann", reading());
      await act(w, "bo", adoptGuide, { guide: second.id });
      await act(w, "ann", adoptGuide, { guide: first.id });
      assert.deepEqual(await ids(w, "ann", false), [second.id, first.id]);
      const own = await write(w, "ann", procedure());
      assert.deepEqual(await ids(w, "ann", true), [second.id, first.id, third.id, own.id]);
      assert.deepEqual(await ids(w, "bo", true), [second.id, first.id]);
      assert.deepEqual(await ids(w, "annRun", false), [second.id, first.id, third.id, own.id]);
      assert.deepEqual(await ids(w, "boRun", true), [second.id, first.id]);
      assert.deepEqual(await ids(w, "teamRun", true), [second.id, first.id]);
      assert.equal((await guides(w, "ann")).profiles.state, "held", "the profile's stays beside them");
    },

  "pages go on where the last ended, though a guide was withdrawn or adopted again meanwhile": async (state) => {
    const w = await world(state);
    const made: string[] = [];
    for (let n = 0; n < 4; n += 1) made.push((await teams(w, "ann", procedure())).id);
    for (let n = 0; n < 2; n += 1) made.push((await write(w, "ann", procedure())).id);
    const page = async (after: string | null, limit = 1) => {
      const { team, profiles } = await guides(w, "ann", { own: true, after, limit });
      assert.equal(profiles.state, "held");
      return { ids: team.items.map((one) => given(one).guide.id), next: team.next };
    };
    const met: string[] = [];
    let at = await page(null);
    met.push(...at.ids);
    while (at.next !== null) {
      at = await page(at.next);
      met.push(...at.ids);
    }
    assert.deepEqual(met, made);
    const second = await page(null, 2);
    await act(w, "ann", withdrawGuide, { guide: made[1] as string, reason: "Old." });
    assert.deepEqual((await page(second.next, 2)).ids, [made[2], made[3]]);
    await act(w, "ann", adoptGuide, { guide: made[1] as string });
    assert.deepEqual((await page(second.next, 9)).ids, [made[2], made[3], made[1], made[4], made[5]]);
  },

  // canon:cg7pwa — The assistant never approves a reading guide, and no guide can loosen its rules
  "the assistant's pages go on though the guide its position names has left the team's, and tell nothing of its history":
    async (state) => {
      const w = await world(state);
      const [first, second] = [await teams(w, "bo", procedure()), await teams(w, "bo", procedure())];
      const page = async (after: string | null) => {
        const { items, next } = (await guides(w, "annRun", { after, limit: 1 })).team;
        return { ids: items.map((one) => given(one).guide.id), next };
      };
      const before = await page(null);
      assert.deepEqual(before.ids, [first.id]);
      // Nothing but chance is in a position: neither the guide's id nor the number of the act.
      assert.match(String(before.next), /^[0-9a-f]{32}$/);
      await act(w, "bo", withdrawGuide, { guide: first.id, reason: "Old." });
      assert.deepEqual(await page(before.next), { ids: [second.id], next: null });
      await act(w, "bo", adoptGuide, { guide: first.id });
      const after = await page(before.next);
      assert.deepEqual(after.ids, [second.id]);
      assert.deepEqual((await page(after.next)).ids, [first.id]);
    },

  "a position this read did not make for the caller is refused": async (state) => {
    const w = await world(state);
    const own = await write(w, "ann", procedure());
    await write(w, "ann", procedure());
    const records = "records_request";
    for (let n = 0; n < 2; n += 1) await teams(w, "ann", procedure(records));
    const limit = 1;
    const madeFor = async (action: string) =>
      String((await look(w, "ann", procedureGuides, { action, own: true, after: null, limit })).team.next);
    const [after, elsewhere] = [await madeFor(COMPLAINT), await madeFor(records)];
    const bad = async (who: CallerName, after: string) =>
      refusedWith(
        await ask(w, who, procedureGuides, { action: COMPLAINT, own: true, after, limit }),
        "position_malformed",
        `${who} ${after}`,
      );
    for (const other of ["", "x", "null", own.id, `${own.id}:1`, "0".repeat(32), elsewhere]) await bad("ann", other);
    // Another member's own guide is no position of the caller's, and the assistant is not told that it is there.
    for (const who of ["bo", "boRun", "teamRun"] as const) await bad(who, after);
    assert.equal((await guides(w, "ann", { own: true, after })).team.items.length, 1);
    // One made for another kind stays so once the guides' texts, and their kinds with them, are expunged.
    const { items } = (await look(w, "ann", procedureGuides, { action: records, own: true, after: null, limit: 2 }))
      .team;
    for (const one of items)
      await act(w, "ann", expungeGuideWords, {
        item: { guide: given(one).guide.id },
        ground: { ground: "unlawful_to_hold" },
      });
    await bad("ann", elsewhere);
    const still = await look(w, "ann", procedureGuides, { action: records, own: true, after: elsewhere, limit });
    assert.deepEqual(still.team, { items: [], next: null }, "and still goes on for its own");
  },
});
