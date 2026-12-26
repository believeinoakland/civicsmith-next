// Removing for good what may not be held: the words of every act, a person named as harmed, and what a comparison says;
// what stays in its place; who may; and what a litigation hold does.
import assert from "node:assert/strict";
import { testify } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import {
  type ComparisonProposal,
  consequencesOf,
  DETERMINATIONS_PACKAGE,
  determinationsChangedAfter,
  determinationsExpungedUnderHold,
  determine,
  expungeFromDeterminations,
  linkCure,
  openComparisons,
  proposeComparison,
  reevaluate,
  setComparisonAside,
  stateAddressed,
} from "../../contract.ts";
import { begun, day, determined, entity, event, partOf, recorded, revised, seenBy, stating } from "./support.ts";
import { determinationsOf, world } from "./world.ts";

const SECRET = "Whistlejack";
/** Words that hold what may not be held, each its own. */
const told = (what: string) => ({ words: `${what}, says ${SECRET}.`, drafted: null });
type Named = { readonly act: string } | { readonly comparison: string };
type Ground = Parameters<typeof asking>[1];
const asking = (
  what: readonly Named[],
  ground: unknown = { ground: "unlawful_to_hold" },
  reason = "It may not be held.",
) => ({ what, ground, reason }) as never;
const expunge = (w: World, what: readonly Named[], ground?: Ground, who: Who = "ann", reason?: string) =>
  w.refused(who, expungeFromDeterminations, asking(what, ground, reason));
/** Where the secret stands: in this package's tables, and in the record's, whose bundles hold what a search reads. */
const kept = (w: World) => [
  ...w.keeps(DETERMINATIONS_PACKAGE, SECRET),
  ...w.keeps({ name: "@civicsmith/kernel-record" } as never, SECRET),
];

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "every text of every act goes, with a person named as harmed, wherever it shows, and what was done stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of, breach } = await begun(w);
    const [one] = breach.norms;
    const rows = (one?.rows ?? []).map((row) => ({ ...row, note: told("A note") }));
    const norms = [{ ...one, rows }] as unknown as typeof breach.norms;
    const cause = { says: told("The clerk was away"), shownBy: breach.act.shownBy.map((piece) => ({ piece })) };
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...breach, norms, cause });
    const { seen } = await seenBy(w, id);
    await w.done("bo", reevaluate, { determination: id, seen, findings: null, reason: told("Looked at") });

    const person = await entity(w, "person", "Ada Quill");
    const { document } = await bring(w, "Ada Quill lost her berth.");
    const reference = { passage: { document, extent: paragraph(0) }, text: "Ada Quill", key: null, name: "Ada Quill" };
    await w.done("ann", testify, { document, reference, entity: person, basis: "I know her." });
    const namedIn = await passage(w, document, 0);
    const each = { in: "count", each: told("berths") } as const;
    const extent = { state: "assessed", least: "1", most: "1", how: told("Counted"), restsOn: [] } as const;
    const affected = { is: "person", entity: person, namedIn } as const;
    const first = await recorded(w, id, partOf(its, { affected, measure: each, extent }));
    const second = await recorded(w, id, {
      ...partOf(its, { affected: { is: "class", says: told("The tenants"), entity: null } }),
      extent: { state: "undetermined", why: told("Nobody kept count") },
    });
    const by = {
      consequence: first.consequence,
      addressed: false,
      how: null,
      why: told("Nothing was done"),
      shownBy: [],
    };
    await w.done("bo", stateAddressed, by);
    const complies = {
      ...of,
      event: await event(w, day("2024-09-10")),
      norms: [{ ...its, outcome: "compliant" as const }],
    };
    const { determination: curing } = await w.done("ann", determine, {
      project: TIPS,
      ...(await stating(w, complies)),
    });
    const linking = { breach: id, norm: its.norm, portion: null, by: curing, why: told("It was put to a vote") };
    const { cure } = await w.done("ann", linkCure, linking);
    await w.pass(1000);

    const before = {
      read: await seenBy(w, id),
      harm: (await w.done("ann", consequencesOf, { determination: id })).parts,
    };
    const [part, other] = before.harm;
    assert.ok(part !== undefined && other !== undefined && "says" in other.affected);
    const acts = [
      before.read.cause?.says.act,
      before.read.lookedAgain[0]?.why.act,
      part.addressed[0]?.why.act,
      other.affected.says.act,
      cure.why?.act,
      "each" in part.measure ? part.measure.each.act : undefined,
    ].map((act) => ({ act: act ?? "" }));
    assert.equal(kept(w).length, 2);
    await w.done("bo", expungeFromDeterminations, asking(acts));

    assert.deepEqual(kept(w), []);
    const read = await seenBy(w, id);
    const gone = (was: { readonly act: string } | null | undefined) => ({ ...was, words: null, gone: "expunged" });
    assert.deepEqual(read.cause, { ...before.read.cause, says: gone(before.read.cause?.says) });
    assert.deepEqual(read.norms[0]?.rows[0]?.note, gone(before.read.norms[0]?.rows[0]?.note));
    assert.deepEqual(read.lookedAgain, [{ ...before.read.lookedAgain[0], why: gone(before.read.lookedAgain[0]?.why) }]);
    assert.deepEqual([read.standing, read.curedBy[0]?.why], [{ is: "live" }, gone(cure.why)]);
    const { parts } = await w.done("ann", consequencesOf, { determination: id });
    assert.deepEqual(parts[0]?.affected, { is: "person", entity: null, namedIn: null, gone: "expunged" });
    assert.deepEqual(parts[1]?.affected, { ...other.affected, says: gone(other.affected.says) });
    assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, person), []);
    assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, namedIn.address), []);
    assert.equal(parts[0]?.by, "ann");
    const changes = determinationsChangedAfter(determinationsOf(w), null, 500).changes.filter(
      ({ did }) => did === "expunged" || did === "cause_expunged",
    );
    assert.deepEqual(
      changes.map((one) => [one.determination, one.did]),
      [
        [id, "cause_expunged"],
        [id, "expunged"],
        [id, "expunged"],
      ],
    );

    // Done again, as after a stop, it changes nothing; and nothing written since is written back.
    assert.equal(await expunge(w, acts), "accepted");
    assert.equal(
      determinationsChangedAfter(determinationsOf(w), null, 500).changes.at(-1)?.position,
      changes.at(-1)?.position,
    );
    await revised(w, second.consequence, partOf(its));
    await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }], inPlaceOf: id });
    assert.deepEqual(kept(w), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "who may expunge, on what ground, and what a litigation hold stops": async (state, env) => {
    const w = world(state, env);
    const { its, breach } = await begun(w);
    const shownBy = breach.act.shownBy.map((piece) => ({ piece }));
    const cause = { says: told("The clerk was away"), shownBy };
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...breach, cause });
    const part = await recorded(w, id, partOf(its));
    const act = { act: (await seenBy(w, id)).cause?.says.act ?? "" };
    const harm = { act: "says" in part.affected ? part.affected.says.act : "" };
    const confidential = { ground: "confidential" };

    assert.deepEqual(
      [
        await w.refused("ann", expungeFromDeterminations, asking([act]), { password: null }),
        await expunge(w, [act], undefined, "dee"),
        await expunge(w, [act, { act: "nothing" }]),
        await expunge(w, []),
        await expunge(w, [act], { ground: "lawful_demand", demandKind: "a wish", demand: "No. 7" } as never),
        await expunge(w, [act], { ground: "court_order", order: " " } as never),
        await expunge(w, [act], undefined, "ann", "https://port.example/ada-quill was named."),
      ],
      [
        "password_required",
        "nothing_there",
        "nothing_there",
        "nothing_there",
        "demand_kind_unlisted",
        "ground_incomplete",
        "text_malformed",
      ],
    );
    // One record is held, and nothing of either goes.
    w.here.hold = part.consequence;
    const refused = await w.ask("ann", expungeFromDeterminations, asking([act, harm], confidential));
    assert.deepEqual([refused.ok || refused.code, refused.ok || refused.items], ["hold_in_place", [part.consequence]]);
    w.here.hold = null;
    assert.equal(await expunge(w, [act], confidential as never), "hold_unknown");
    assert.notDeepEqual(kept(w), []);
    const heard = () => determinationsExpungedUnderHold(determinationsOf(w), null, 50).expunged;
    assert.deepEqual(heard(), []);

    w.here.hold = part.consequence;
    assert.equal(await expunge(w, [act, harm]), "accepted");
    assert.deepEqual(kept(w), []);
    assert.deepEqual(
      heard().map(({ project, over, ground, by, hold }) => [project, over, ground, by, hold]),
      [[TIPS, part.consequence, "unlawful_to_hold", "ann", "in_place"]],
    );
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "what a comparison says goes, whether it is open, set aside or drawn on, and that there was one stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, act, office, breach } = await begun(w);
    const rows = (breach.norms[0]?.rows ?? []).map((row) => ({ ...row, note: told("A note") }));
    const proposal: ComparisonProposal = {
      project: TIPS,
      event: act,
      office,
      norms: [{ norm: its.norm, portion: null, rows }],
      unanswered: [],
    };
    const sent = async () => (await w.done("bo", proposeComparison, { request: null, proposal })).proposal as string;
    const [open, aside, drawn, left] = [await sent(), await sent(), await sent(), await sent()];
    await w.done("ann", setComparisonAside, { proposal: aside, reason: `So ${SECRET} asked.` } as never);
    const { determination } = await w.done("ann", determine, { project: TIPS, ...breach, comparison: drawn });
    const named = [open, aside, drawn].map((comparison) => ({ comparison }));
    assert.equal(await expunge(w, named, undefined, "dee"), "nothing_there");
    assert.equal(await expunge(w, named), "accepted");
    assert.deepEqual(
      (await w.done("ann", openComparisons, { after: null, limit: 10, request: null })).map(({ id }) => id),
      [left],
    );
    assert.equal(await expunge(w, [{ comparison: left }]), "accepted");
    assert.deepEqual(w.keeps(DETERMINATIONS_PACKAGE, SECRET), []);
    assert.equal(await expunge(w, [...named, { comparison: left }]), "accepted", "what is gone is passed over");
    assert.deepEqual((await seenBy(w, determination)).comparison, { proposal: drawn, machine: false });
    assert.equal(
      await w.refused("ann", setComparisonAside, { proposal: open, reason: null } as never),
      "comparison_unknown",
    );
  },
});
