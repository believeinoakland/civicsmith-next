// Removing for good what may not be held of an imported case, and what is left of it.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { accepting, type CasesEnv, caseOf, type Id, LEASED, newKey, pack, type World, world } from "./world.ts";

const UNLAWFUL = { ground: "unlawful_to_hold" } as const;
const REASON = "It names somebody who may not be named.";
async function brought(w: World): Promise<C.ImportedRef> {
  const key = await newKey();
  return w.kept(await pack(caseOf(), key), key);
}
/** Whether nothing a publisher said of itself and its stake is told but that it was expunged. */
const isUnsaid = (says: C.PublisherSays | null): boolean =>
  says !== null && [says.identity, says.matterStake].every((one) => typeof one === "object" && "expungedBy" in one);
type Expunging = Parameters<World["done"]>[2] & object;
const expunging = (at: C.ImportedRef, what: C.ExpungedPlace, over: object = {}) =>
  ({ at, what, ground: UNLAWFUL, reason: REASON, ...over }) as Expunging as {
    readonly at: { readonly imported: string; readonly edition: number | null };
    readonly what: C.ExpungedPlace;
    readonly ground: typeof UNLAWFUL;
    readonly reason: string;
  };

export const Cases = casesObject({
  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:tnxf4b — The removal of cited material is never silent
  // canon:aj9ta0 — Every edge's target resolves
  "an edition goes whole, and says so wherever it is named": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const ref = held?.ref ?? assert.fail();
    const question = await w.question();
    await w.rest(question, ref);
    await w.done("ann", C.flagImported, { at, finding: LEASED, issue: "Its first leg is thin." });
    const files = await w.filesHeld();
    assert.ok(files.length > 5);

    const done = await w.done("bo", C.expungeImported, expunging(at, { at: "edition" }));
    assert.deepEqual([done.expunged, done.stillFiled.length], ["edition", 2]);
    await w.settle();
    assert.deepEqual(await w.filesHeld(), []);
    const page = { after: null, limit: 5 };
    for (const op of [
      C.importedFindings,
      C.importedCalculations,
      C.importedMaterials,
    ] as unknown as readonly (typeof C.importedFindings)[])
      assert.equal(await w.refused("ann", op, { at, ...page }), "edition_expunged");
    assert.equal(await w.refused("ann", C.importedEdition, at), "edition_expunged");
    assert.equal(await w.refused("ann", C.importedEdition, { ...at, edition: null }), "edition_expunged");
    assert.equal(await w.refused("ann", C.editionNamed, { id: ref.imported, finding: LEASED }), "edition_expunged");
    const read = await C.importedDocument(w.importing, await w.as("ann"), at);
    assert.ok(!read.ok && read.code === "edition_expunged");
    const reasons = { at, finding: LEASED, ...page };
    assert.equal(await w.refused("ann", C.importedReasons, reasons), "edition_expunged");
    const gone = await w.done("ann", C.importedCase, { imported: at.imported });
    assert.deepEqual([gone.newest, gone.editions, gone.displayName], [null, 0, null]);
    const { id, edition, expungedBy, ground } = gone.expunged[0] ?? assert.fail();
    assert.deepEqual([id, edition, expungedBy, ground], [ref.imported, 1, "bo", "unlawful_to_hold"]);
    // What rests on it is told, and its leg still resolves.
    assert.equal(w.accepted(ref), null);
    assert.deepEqual(w.changes().at(-1)?.happened, "expunged");
    assert.equal(w.changes().at(-1)?.edition, ref.imported);
    const history = await w.history(at);
    const words = history.flatMap((act) => ("reason" in act ? [act.reason] : "words" in act ? [act.words] : []));
    assert.ok(words.length >= 2 && words.every((one) => typeof one === "object" && one.expungedBy === "bo"));
    const what = history.find(({ did }) => did === "expunged");
    assert.ok(what?.did === "expunged" && what.what === "edition" && what.ground === "unlawful_to_hold");
    await w.audit();
  },

  // canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "a member's words go alone, and what was done stays": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.accepts(at);
    const flag = await w.done("bo", C.flagImported, { at, finding: null, issue: "Ask Jo Park at the port." });
    await w.done("bo", C.clearFlag, { flag: flag.flag, reason: "Jo Park answered." });
    const [held] = await w.findings(at);
    const acceptance = held?.acceptance?.acceptance ?? assert.fail();
    const go = (what: C.ExpungedPlace, who: "ann" | "bo" = "ann", over: object = {}) =>
      w.refused(who, C.expungeImported, expunging(at, what, over));

    assert.equal(await go({ at: "acceptance", acceptance }), "accepted");
    const [now] = await w.findings(at);
    const given = now?.acceptance;
    assert.ok(typeof given?.reason === "object" && typeof given.checked === "object");
    assert.deepEqual([given.stands.is, given.by, given.reason.expungedBy], ["in_force", "ann", "ann"]);
    assert.equal(await go({ at: "acceptance", acceptance }), "nothing_there");

    // A flag the member may not see is none, and its removing is told to who saw it alone.
    assert.equal(await go({ at: "flag", flag: flag.flag }), "nothing_there");
    assert.equal(await go({ at: "flag", flag: flag.flag }, "bo"), "accepted");
    const [seen] = (await w.shown(at, "bo")).flags;
    assert.ok(typeof seen?.issue === "object" && typeof seen.cleared?.reason === "object");
    const told = async (who: "ann" | "bo") =>
      (await w.history(at, who)).flatMap((act) => (act.did === "expunged" ? [act.what] : []));
    assert.deepEqual([await told("bo"), await told("ann")], [["flag", "acceptance"], ["acceptance"]]);
  },

  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "under a hold the confidential ground waits, and the others go on and are told": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.accepts(at);
    const [held] = await w.findings(at);
    const acceptance = held?.acceptance?.acceptance ?? assert.fail();
    const go = (over: object, what: C.ExpungedPlace = { at: "edition" }) =>
      w.refused("ann", C.expungeImported, expunging(at, what, over));
    const confidential = { ground: { ground: "confidential" } };
    w.here.hold = true;
    assert.equal(await go(confidential), "hold_in_place");
    w.here.hold = null;
    assert.equal(await go(confidential), "hold_unknown");
    assert.equal((await w.shown(at)).edition, 1);
    assert.equal(await go({ ground: { ground: "court_order", order: " " } }), "ground_incomplete");
    const demand = { ground: "lawful_demand", demand: "Letter of 3 December" };
    assert.equal(await go({ ground: { ...demand, demandKind: "a_neighbor" } }), "demand_kind_unlisted");
    assert.equal(await go({ reason: " " }), "text_malformed");
    assert.equal(await go({ reason: "https://news.example.org/lease" }), "text_malformed");
    assert.equal(
      await go({ ground: { ...demand, demandKind: "records_act_order" } }, { at: "acceptance", acceptance }),
      "accepted",
    );
    w.here.hold = true;
    assert.equal(await go({}), "accepted");
    const { expunged, next } = C.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.edition, one.ground, one.by, one.hold]),
      [
        [1, "lawful_demand", "ann", "unknown"],
        [1, "unlawful_to_hold", "ann", "in_place"],
      ],
    );
    assert.deepEqual(C.importsExpungedUnderHold(w.importing, next, 10).expunged, []);
    w.here.idle.add("ann");
    assert.equal(await go({}), "capability_missing");
    assert.equal(
      await w.refused("run", C.expungeImported, expunging(at, { at: "edition" })).then((code) => code !== "accepted"),
      true,
    );
  },

  // canon:693q64 — A document in a published case that must be destroyed is destroyed alone, and the edition stays, with a note of what was done and why
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  // canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
  "one document goes alone, and the edition it came with stays, is told by the document and says what went": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    await w.accepts(at);
    const [first] = await w.materials(at);
    assert.ok(first?.held.state === "filed");
    const { document } = first.held;
    const page = { document, after: null, limit: 5 };
    const { items } = await w.done("ann", C.editionsOfDocument, page);
    assert.deepEqual(
      items.map(({ team, edition, acceptedBy }) => [team, edition.edition, acceptedBy]),
      [["harbor-watch", at.edition, ["ann"]]],
    );
    assert.equal(
      await w.refused("ann", C.editionsOfDocument, { ...page, document: "INFO-2026-0000000000000000" }),
      "document_unknown",
    );
    w.here.hold = true;
    const what = { at: "document", material: first.sha256 } as const;
    const went = await w.done("ann", C.expungeImported, expunging(at, what));
    assert.deepEqual(went, { expunged: "document", stillFiled: [document], copiesLeft: [] });
    assert.equal(await w.refused("ann", C.expungeImported, expunging(at, what)), "nothing_there");
    const { expunged } = C.importsExpungedUnderHold(w.importing, null, 10);
    assert.deepEqual(
      expunged.map((one) => [one.at.edition, one.hold]),
      [[at.edition, "in_place"]],
    );
    const [last] = await w.history(at);
    assert.ok(last?.did === "expunged" && last.what === "document" && last.by === "ann");
    await w.settle();
    assert.equal((await w.materials(at))[0]?.held.state, "removed");
    assert.ok((await w.findings(at)).some(({ acceptance }) => (acceptance?.unstated ?? []).length > 0));
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "an edition goes only with what is written on it above, and a refusal of that undoes it all": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env, { writtenOn: null });
    const at = await brought(w);
    await w.accepts(at);
    const { id } = await w.shown(at);
    const go = () => w.refused("ann", C.expungeImported, expunging(at, { at: "edition" }));
    await assert.rejects(go(), TypeError);
    let answer: ReturnType<C.WrittenOnEdition> = "hold_in_place";
    const asked: unknown[] = [];
    const removes: C.WrittenOnEdition = (_tx, edition, ground, by, { stands }) => {
      asked.push([edition, ground, by, stands]);
      return answer;
    };
    assert.ok(C.registerWrittenOn(w.within, removes).ok);
    const again = C.registerWrittenOn(w.within, removes);
    assert.ok(!again.ok && again.code === "import_slot_filled");
    assert.equal(await go(), "hold_in_place");
    const [held] = await w.findings(at);
    assert.equal(typeof held?.acceptance?.reason, "string");
    answer = null;
    assert.equal(await go(), "accepted");
    assert.equal(await w.refused("ann", C.importedEdition, at), "edition_expunged");
    assert.deepEqual(asked.at(-1), [id, UNLAWFUL, "ann", false]);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "what a publisher says of itself goes only with what is being brought in of it, and is not kept again": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env, { arrivals: null });
    const at = await brought(w);
    const { id } = await w.shown(at);
    const go = () =>
      w.refused(
        "ann",
        C.expungeImported,
        expunging(at, { at: "publisher_says" }, { at: { imported: at.imported, edition: null } }),
      );
    await assert.rejects(go(), TypeError);
    assert.equal((await w.shown(at)).says?.matterStake, "stake_none");
    let isAwaited = false;
    const forgotten: string[] = [];
    const above: C.ArrivalsAbove = {
      watched: () => true,
      awaited: (edition) => isAwaited && edition === id,
      checked: () => {},
      forgets: (_tx, imported) => {
        forgotten.push(imported);
        if (forgotten.length === 1) throw new Error("it could not");
      },
    };
    assert.equal((await w.done("ann", C.importedCase, { imported: at.imported })).watched, false);
    assert.ok(C.registerArrivals(w.within, above).ok);
    const again = C.registerArrivals(w.within, above);
    assert.ok(!again.ok && again.code === "import_slot_filled");
    assert.equal((await w.done("ann", C.importedCase, { imported: at.imported })).watched, true);
    // An asked-for check that waits for the publisher's page is one under way.
    isAwaited = true;
    const { seen, checking } = await w.shown(at);
    assert.equal(checking, true);
    assert.equal(await w.refused("ann", C.acceptImported, accepting(at, seen)), "not_yet_checked");
    isAwaited = false;
    await assert.rejects(go(), /it could not/);
    assert.equal((await w.shown(at)).says?.matterStake, "stake_none");
    assert.equal(await go(), "accepted");
    assert.deepEqual(forgotten, [at.imported, at.imported]);
    assert.ok(isUnsaid((await w.shown(at)).says));
    await w.pageSays(at);
    assert.ok(isUnsaid((await w.shown(at)).says));
    assert.equal(await go(), "nothing_there");
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  // canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
  "copies of a publisher's words go first, one that is kept stops it all, and the same act again goes on": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const at = await w.kept(packed, key);
    const { id } = await w.shown(at);
    const { imported } = at;
    const asked: unknown[] = [];
    /** What each asking to come is answered; `true` once none is left. */
    let answers: Awaited<ReturnType<C.PublisherWordsCopied>>[] = [];
    const empty: C.PublisherWordsCopied = async (ctx, of, ground, reason) => {
      const isHeld = (await w.done("ann", C.importedCase, { imported })).editions === 1;
      asked.push([ctx.caller, of.edition, ground.ground, reason, isHeld]);
      assert.equal(of.imported, imported);
      return answers.shift() ?? { ok: true, value: true };
    };
    assert.ok(C.registerPublisherWordsCopied(w.importing, "slice/copies", empty).ok);
    const twice = C.registerPublisherWordsCopied(w.importing, "slice/copies", empty);
    assert.ok(!twice.ok && twice.code === "import_slot_filled");
    const kept = { ok: false, code: "hold_in_place", items: ["TEXT-1" as Id<string>] } as const;
    const go = async (what: C.ExpungedPlace, over: object = {}) => {
      const answer = await w.ask("ann", C.expungeImported, expunging(at, what, over));
      if (!answer.ok) return [answer.code, answer.items ?? []] as const;
      const { stillFiled, copiesLeft } = answer.value;
      return ["accepted", stillFiled, copiesLeft.map(({ why, items }) => [why, items])] as const;
    };
    const said = { at: { imported, edition: null } };

    // While a hold keeps what is held here, no copy goes either.
    w.here.hold = true;
    assert.deepEqual(await go({ at: "edition" }, { ground: { ground: "confidential" } }), ["hold_in_place", []]);
    w.here.hold = false;
    assert.deepEqual(asked, []);

    answers = [kept];
    assert.deepEqual(await go({ at: "publisher_says" }, said), ["hold_in_place", kept.items]);
    assert.equal((await w.shown(at)).says?.matterStake, "stake_none");
    assert.deepEqual(await go({ at: "publisher_says" }, said), ["accepted", [], []]);
    assert.ok(isUnsaid((await w.shown(at)).says));
    const ofSaid = ["ann", null, "unlawful_to_hold", REASON, true];
    assert.deepEqual(asked.splice(0), [ofSaid, ofSaid, ofSaid]);

    const [document] = (await w.materials(at)).flatMap(({ held }) => (held.state === "filed" ? [held.document] : []));
    answers = [kept];
    assert.deepEqual(await go({ at: "edition" }), ["hold_in_place", kept.items]);
    assert.equal((await w.shown(at)).id, id);
    // Once it is gone the act is answered as done, with what is left, and again until nothing is.
    const left = [kept.code, kept.items];
    answers = [{ ok: true, value: true }, kept];
    const [done, filed, copies] = await go({ at: "edition" });
    assert.ok(done === "accepted" && filed?.includes(document ?? assert.fail()));
    assert.deepEqual(copies, [left]);
    assert.equal(await w.refused("ann", C.importedEdition, at), "edition_expunged");
    answers = [kept];
    assert.deepEqual(await go({ at: "edition" }), ["accepted", filed, [left]]);
    assert.deepEqual(await go({ at: "edition" }), ["accepted", filed, []]);
    const ofEdition = (isHeld: boolean) => ["ann", id, "unlawful_to_hold", REASON, isHeld];
    assert.deepEqual(asked, [true, true, false, false, false].map(ofEdition));

    // A hold placed since keeps nothing that is gone here, and the copies are asked for as before.
    w.here.hold = true;
    asked.splice(0);
    const confidential = { ground: { ground: "confidential" } };
    assert.deepEqual(await go({ at: "edition" }, confidential), ["accepted", filed, []]);
    assert.deepEqual(await go({ at: "publisher_says" }, { ...said, ...confidential }), ["nothing_there", []]);
    assert.equal(asked.length, 2);
    w.here.hold = false;

    // Brought in again it has another id, and what the first may have left is asked for with it.
    await w.kept(packed, key, { again: true });
    const { id: later } = await w.shown(at);
    asked.splice(0);
    answers = [kept];
    assert.equal((await go({ at: "edition" }))[0], "hold_in_place");
    assert.equal((await go({ at: "edition" }))[0], "accepted");
    const ids = asked.map((one) => (one as readonly unknown[])[1]);
    assert.deepEqual([ids.length, ids.slice(0, 3)], [5, [later, later, id]]);
  },

  // canon:9vk4q9 — Expunging is a named member's act on one of four grounds
  "an edition that came in again while copies were emptied goes only once they were asked for it": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const key = await newKey();
    const packed = await pack(caseOf(), key);
    const at = await w.kept(packed, key);
    const { id: first } = await w.shown(at);
    const asked: string[] = [];
    let isMeddling = true;
    const empty: C.PublisherWordsCopied = async (_ctx, { edition }) => {
      asked.push(String(edition));
      if (isMeddling) {
        isMeddling = false;
        await w.done("bo", C.expungeImported, expunging(at, { at: "edition" }));
        await w.kept(packed, key, { again: true });
        asked.push("again");
      }
      return { ok: true, value: true };
    };
    assert.ok(C.registerPublisherWordsCopied(w.importing, "slice/copies", empty).ok);
    await w.done("ann", C.expungeImported, expunging(at, { at: "edition" }));
    const { expunged } = await w.done("ann", C.importedCase, { imported: at.imported });
    const later = expunged.map(({ id }) => String(id)).find((id) => id !== first) ?? assert.fail();
    const since = asked.slice(asked.indexOf("again") + 1);
    assert.deepEqual(since.toSorted(), [first, later, first, later].toSorted());
  },

  // canon:tnxf4b — The removal of cited material is never silent
  "once an edition is gone every package is asked, though one fails, and what each left is told": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const asked: string[] = [];
    const register = (name: string, fails: () => boolean) => {
      const empty: C.PublisherWordsCopied = async () => {
        asked.push(name);
        if (fails()) throw new Error("the store of files did not answer");
        return { ok: true, value: true };
      };
      assert.ok(C.registerPublisherWordsCopied(w.importing, name, empty).ok);
    };
    register("slice/one", () => asked.length > 2);
    register("slice/two", () => false);
    const done = await w.done("ann", C.expungeImported, expunging(at, { at: "edition" }));
    assert.deepEqual(asked, ["slice/one", "slice/two", "slice/one", "slice/two"]);
    assert.deepEqual(done.copiesLeft, [{ package: "slice/one", why: null, items: [] }]);
    assert.equal(done.stillFiled.length, 2);
  },

  // canon:97q32s — A member authors every transition that binds
  "no act is taken without its member's own signed-in session": async (state, env: CasesEnv) => {
    const w = await world(state, env);
    const at = await brought(w);
    const reason = "x";
    const acts: readonly (readonly [unknown, object])[] = [
      [C.fileMaterials, { at, reason }],
      [C.acceptImported, { at, seen: "x", findings: "all", gaps: [], checked: "x", reason, credit: "team" }],
      [C.withdrawAcceptance, { at, findings: "all", reason }],
      [C.keepAcceptance, { at, seen: "x", gaps: [], reason }],
      [C.flagImported, { at, finding: null, issue: "x" }],
      [C.clearFlag, { flag: "x", reason }],
      [C.expungeImported, { at, what: { at: "edition" }, ground: UNLAWFUL, reason }],
    ];
    const before = await w.shown(at);
    for (const [op, args] of acts)
      assert.equal(
        await w.refused("unsigned", op as typeof C.clearFlag, args as never),
        "not_a_session",
        (op as typeof C.clearFlag).description.name,
      );
    assert.deepEqual(await w.shown(at), before);
  },

  "what is not there is said, and no list goes on from what is no position of its own": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const at = await brought(w);
    const other = { imported: "IMPT-2026-4k7m2p9qa3xtn6bw" as C.ImportId, edition: 1 };
    const page = { after: null, limit: 5 };
    for (const op of [
      C.importedFindings,
      C.importedCalculations,
      C.importedMaterials,
    ] as unknown as readonly (typeof C.importedFindings)[]) {
      assert.equal(await w.refused("ann", op, { at: other, ...page }), "import_unknown");
      assert.equal(await w.refused("ann", op, { at: { ...at, edition: 3 }, ...page }), "edition_not_held");
      assert.equal(await w.refused("ann", op, { at, ...page, after: "0".repeat(28) }), "position_malformed");
    }
    for (const op of [C.importedEditions, C.importHistory] as unknown as readonly (typeof C.importedEditions)[]) {
      assert.equal(await w.refused("ann", op, { imported: other.imported, ...page }), "import_unknown");
      assert.equal(await w.refused("ann", op, { imported: at.imported, ...page, after: "x" }), "position_malformed");
    }
    assert.equal(await w.refused("ann", C.importedCases, { after: "x", limit: 1 }), "position_malformed");
    assert.equal(await w.refused("ann", C.importedCase, { imported: "x" }), "import_unknown");
    assert.equal(await w.refused("ann", C.editionNamed, { id: "x", finding: null }), "edition_not_held");
    const { id } = await w.shown(at);
    assert.equal(await w.refused("ann", C.editionNamed, { id, finding: "x" }), "imported_finding_unknown");
    assert.equal((await w.done("ann", C.editionNamed, { id, finding: null })).finding, null);
    // The assistant reads what is imported.
    assert.equal((await w.shown(at, "run")).edition, 1);
  },
});
