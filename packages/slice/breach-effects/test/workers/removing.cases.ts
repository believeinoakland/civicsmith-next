// Removing for good what may not be held: the words of every act, and a person named as harmed;
// what stays in its place; who may; and what a litigation hold does.
import assert from "node:assert/strict";
import { expungeDocument } from "@civicsmith/intake-withholding";
import {
  DETERMINATIONS_PACKAGE,
  determinationsChangedAfter,
  determinationsExpungedUnderHold,
  expungeFromDeterminations,
  reevaluate,
} from "@civicsmith/slice-determinations";
import { testify } from "@civicsmith/substrate-entities";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { judged } from "@civicsmith/world-determinations/cases";
import { BREACH_EFFECTS_PACKAGE, consequencesOf, linkCure, stateAddressed } from "../../contract.ts";
import { begun, day, entity, event, partOf, recorded, revised, seenBy } from "./support.ts";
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
/** The tables of this package and of `slice/determinations` in which a text stands. */
const ours = (w: World, text: string) =>
  [DETERMINATIONS_PACKAGE, BREACH_EFFECTS_PACKAGE].flatMap((of) => w.keeps(of, text));
/** Where the secret stands: in the tables of both, and in the record's, whose bundles hold what a search reads. */
const kept = (w: World) => [...ours(w, SECRET), ...w.keeps({ name: "@civicsmith/kernel-record" } as never, SECRET)];

export const Cases = casesObject({
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "every text of every act goes, with a person named as harmed, wherever it shows, and what was done stays": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const cause = { says: told("The clerk was away") };
    const id = await judged(w, { ...of, note: told("A note"), cause }, "noncompliant");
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
    const curing = await judged(w, { ...of, event: await event(w, day("2026-09-10")) }, "compliant");
    const linking = {
      breach: id,
      norm: its.norm,
      portion: null,
      cure: { by: curing },
      why: told("It was put to a vote"),
    };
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
    assert.equal(kept(w).length, 3);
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
    assert.deepEqual(ours(w, person), []);
    assert.deepEqual(ours(w, namedIn.address), []);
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
    await judged(w, { ...of, inPlaceOf: id }, "noncompliant");
    assert.deepEqual(kept(w), []);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
  // canon:pv4be6 — A paid or account-gated result is marked only by its capturer
  "who may expunge, on what ground, and what a litigation hold stops": async (state, env) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const id = await judged(w, { ...of, cause: { says: told("The clerk was away") } }, "noncompliant");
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

  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  // canon:tnxf4b — The removal of cited material is never silent
  "once a document is gone nothing keeps where in it a piece lay, and what was said stays": async (state, env) => {
    const w = world(state, env);
    const { its, of } = await begun(w);
    const id = await judged(w, of, "noncompliant");
    const person = await entity(w, "person", "Ada Quill");
    const { document } = await bring(w, "Ada Quill lost her berth.\n\nShe was paid for it.");
    const reference = { passage: { document, extent: paragraph(0) }, text: "Ada Quill", key: null, name: "Ada Quill" };
    await w.done("ann", testify, { document, reference, entity: person, basis: "I know her." });
    const [namedIn, paid] = [await passage(w, document, 0), await passage(w, document, 1)];
    const how = { words: "As the letter says.", drafted: null };
    const part = await recorded(w, id, {
      ...partOf(its, { affected: { is: "person", entity: person, namedIn } }),
      extent: { state: "assessed", least: "5", most: "5", how, restsOn: [{ piece: paid }] },
    });
    const said = { consequence: part.consequence, addressed: true, how: null, why: how, shownBy: [{ piece: paid }] };
    await w.done("ann", stateAddressed, said);
    const held = () => [namedIn, paid].map(({ address }) => w.keeps(BREACH_EFFECTS_PACKAGE, address).length > 0);
    assert.deepEqual(held(), [true, true]);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document, ground, reason: "It names a child." });
    await w.pass(24 * 60 * 60 * 1000);
    assert.deepEqual(held(), [false, false]);
    const [read] = (await w.done("ann", consequencesOf, { determination: id })).parts;
    const nowhere = { document, address: "" };
    assert.deepEqual(read?.affected, { is: "person", entity: person, namedIn: nowhere, gone: null });
    assert.deepEqual(
      [read?.extent.state === "assessed" && read.extent.restsOn, read?.addressed[0]?.shownBy],
      [[{ piece: nowhere }], [{ piece: nowhere }]],
    );
  },
});
