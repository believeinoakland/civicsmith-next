// What is told once a determination came to stand otherwise by no member's act: the note the consumer keeps, the feed
// for the packages above and the To-do; and the same once a copy is put back.
import assert from "node:assert/strict";
import { CAPTURE_PACKAGE } from "@civicsmith/intake-capture";
import { expungeDocument } from "@civicsmith/intake-withholding";
import type { Id } from "@civicsmith/kernel-grammar";
import { restrictBundles } from "@civicsmith/kernel-record";
import {
  type Actor,
  bindPackage,
  declareTable,
  openStore,
  parseStoreName,
  run,
  sql,
  transact,
} from "@civicsmith/kernel-store";
import type { HeldFinding, HeldState } from "@civicsmith/slice-case-preparation";
import { readCandidate } from "@civicsmith/slice-contradiction";
import { reopenCandidate, sayOneIsWrong } from "@civicsmith/slice-contradiction-acts";
import { flagImported } from "@civicsmith/slice-import";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { readQuestion } from "@civicsmith/slice-question-reading";
import { confirmOffices, correctOffice } from "@civicsmith/substrate-organisations";
import { addParticipant, attest, correctParticipant, mergeEvents, readEvent } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DUES, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring, capture } from "@civicsmith/world/intake-capture";
import { browserOf, pagesOf } from "@civicsmith/world/intake-fetch";
import { passage } from "@civicsmith/world/slice-content";
import { conflict } from "@civicsmith/world/slice-contradiction";
import { cited, concluded, draws } from "@civicsmith/world/slice-inquiry";
import {
  DETERMINATIONS_PACKAGE,
  type DeterminationsPosition,
  determinationsChangedAfter,
  determinationsOnFindings,
  determinationsRebuild,
  determine,
  linkCure,
  outcomeStands,
  reevaluate,
  supersede,
} from "../../contract.ts";
import {
  adopts,
  begun,
  day,
  determined,
  entity,
  event,
  imposes,
  looked,
  norm,
  partOf,
  placed,
  recorded,
  says,
  seenBy,
  stated,
} from "./support.ts";
import { theirs } from "./theirs.ts";
import { determinationsOf, preparedOf, world } from "./world.ts";

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
/** What the feed told since the last asking, of one determination or of every one. */
function listening(w: World) {
  let after: DeterminationsPosition | null = null;
  return (of?: string) => {
    const { changes, next } = determinationsChangedAfter(determinationsOf(w), after, 500);
    after = next;
    return changes.filter(({ determination }) => of === undefined || determination === of).map(({ did }) => did);
  };
}
/** Keeps a change as it was kept before one told what the determination rests on. */
function changedBefore(state: DurableObjectState): void {
  const randomness = { fill: (into: Uint8Array) => void crypto.getRandomValues(into) };
  const store = value(openStore(state.storage, value(parseStoreName("oakland-team")), { now: () => 0 }, randomness));
  const tables = DETERMINATIONS_PACKAGE.tables.map((table) =>
    value(declareTable({ ...table, migrations: table.migrations.slice(0, 1) })),
  );
  const changed = tables.find(({ name }) => String(name) === "changed");
  assert.ok(changed !== undefined);
  const producedBy = { component: DETERMINATIONS_PACKAGE.name, version: "0.1.0" };
  const before = value(bindPackage(store, { ...DETERMINATIONS_PACKAGE, tables }));
  value(
    transact(before, { producedBy, actor: "system" as Actor }, (tx) =>
      run(
        tx,
        sql`INSERT INTO ${changed} (position, determination, project, did, at) VALUES (1, 'DET-before', ${TIPS}, 'made', '2026-01-01T00:00:00.000Z')`,
      ),
    ),
  );
}
/** Limits a copy captured from its address to a project by the record alone, as one taken in with a member's own sign-in
 *  is. */
async function hidden(w: World, document: string): Promise<void> {
  const { store, record } = w.holds(CAPTURE_PACKAGE);
  const ctx = await w.as("ann");
  const by = { producedBy: { component: CAPTURE_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
  const asked = { bundles: [document as Id<string>], restrictedTo: [DUES], projects: [DUES, TIPS] };
  value(transact(store, by, (tx) => restrictBundles(record(), tx, ctx, { ...asked, reason: "It was signed in." })));
}
const items = async (w: World, who: Who = "ann") =>
  (await w.items(who, DETERMINATIONS_PACKAGE)).map(({ subject, summary, addressed }) => [
    subject.id,
    summary.code,
    summary.values.causes,
    addressed,
  ]);
const to = (member: string) => [{ to: "member", member }];

export const Cases = casesObject({
  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
  "a fall is told once, to whoever looked last, until a member looks or takes its place": async (state, env) => {
    const w = world(state, env);
    await w.settle();
    const { office, its, withdraw, of } = await begun(w);
    const norms = [{ ...its, outcome: "noncompliant" as const }];
    const heard = listening(w);
    const id = await determined(w, { ...of, norms }, "bo");
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["made"], []]);

    await withdraw();
    assert.equal((await seenBy(w, id)).standing.is, "undetermined", "no read waits for the consumer");
    assert.deepEqual([heard(), await items(w)], [[], []]);
    await w.settle();
    assert.deepEqual([heard(id), await items(w)], [["unsettled"], [[id, "norm_moved", 1, to("bo")]]]);
    assert.deepEqual(await items(w, "dee"), [], "who may not see it is told nothing");
    const [item] = await w.items("ann", DETERMINATIONS_PACKAGE);
    const doors = typeof item?.door === "string" ? [] : (item?.door ?? []);
    assert.deepEqual(
      doors.map(({ op }) => op.name),
      [reevaluate.description.name, supersede.description.name],
    );

    // Once who looked last has left, it is the owners', and with none it is nobody's yet.
    const project = w.here.projects.get(TIPS);
    project?.joined.delete("bo");
    assert.deepEqual((await items(w))[0]?.[3], [{ to: "owners", project: TIPS }]);
    project?.joined.add("bo");

    // Put back, it still waits for a look; nothing is told again, and a look ends the note.
    await adopts(w, its, office);
    await w.pass(2 * DAY);
    assert.deepEqual([heard(), (await items(w)).length], [[], 1]);
    assert.equal((await looked(w, id)).ok, true);
    assert.deepEqual([heard(), await items(w)], [["settled"], []]);

    // Another edition of what it rests on stirs and tells nobody.
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [[], []]);
    const other = await determined(w, { ...of, norms, inPlaceOf: id });
    assert.deepEqual([heard(id), await items(w)], [["superseded"], []]);
    assert.equal((await seenBy(w, other)).standing.is, "live");
  },

  // canon:0rc6yv — A To-do is addressed to somebody or honestly unassigned, and its refusal says who it is with
  // canon:2bsz3c — No answer names material the member may not see, and the bell counts the member's open items
  "whoever looked last is told of a fall whose cause they may not see, and not what it is": async (state, env) => {
    const w = world(state, env);
    const { of } = await begun(w);
    const hidden = await norm(w, "LP 202", ["2000-01-01", "2024-12-31"], null, DUES);
    const id = await determined(w, { ...of, norms: [{ ...hidden, outcome: "compliant" }] });
    assert.equal((await looked(w, id, null, "bo")).ok, true);
    await placed(w, of.event, day("2025-03-01"));
    await w.settle();
    const { standing, withheld } = await seenBy(w, id, "bo");
    assert.deepEqual([standing, withheld], [{ is: "undetermined", because: [] }, true]);
    assert.deepEqual(await items(w, "bo"), [[id, "cause_withheld", 0, to("bo")]]);
    assert.deepEqual(await items(w), [[id, "norm_moved", 1, to("bo")]]);
  },

  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  "one on a held finding comes back by itself, and is told of as its case is published": async (state, env) => {
    const w = world(state, env);
    const { its, found, edition, breach } = await begun(w);
    const checkedAt = at(w.clock.now());
    let now: HeldState = { is: "held" };
    const moved: { readonly preparation: never; readonly at: typeof checkedAt }[] = [];
    const one = {
      preparation: "PREP-1",
      as: edition,
      finding: found.question,
      version: "1",
      role: "finding",
      checkedAt,
    };
    preparedOf(w).held = {
      findings: () => ({ held: [one as unknown as HeldFinding], untold: false }),
      stands: () => now,
      movedAfter: (_project, after) => ({ moved: moved.slice(after ?? 0), next: moved.length || after }),
    };
    const held = { from: "held", preparation: "PREP-1", finding: found.question } as const;
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...breach, findings: [held] });
    const on = () =>
      determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]).map((is) => is.standing?.is);
    const part = await recorded(w, id, partOf(its));
    const heard = listening(w);
    await w.settle();
    heard();
    assert.deepEqual(on(), [undefined], "the held case may ask this in turn");
    assert.equal(outcomeStands(determinationsOf(w), part.consequence)?.stands, null);
    const [waits] = determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]);
    assert.equal(waits?.mark, null);

    now = { is: "undetermined", why: "facts_unread" } as unknown as HeldState;
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["unsettled"], [[id, "check_unread", 1, to("ann")]]]);
    now = { is: "held" };
    assert.deepEqual(await items(w), [], "it reads live at once, whether or not the consumer saw it");
    await w.pass(DAY);
    assert.deepEqual([heard(), await items(w)], [["settled"], []]);

    // Its case is published once another has its place: both are told of.
    const by = { ...breach, findings: [held] };
    const { determination: other } = await w.done("ann", supersede, { determination: id, by, reason: says("Anew.") });
    await w.settle();
    heard();
    now = { is: "published", as: edition } as unknown as HeldState;
    moved.push({ preparation: "PREP-1" as never, at: at(w.clock.now()) });
    await w.settle();
    assert.deepEqual([heard(), on()], [["republished", "republished"], ["live"]]);
    for (const each of [id, other]) assert.equal(listening(w)(each).at(-1), "republished");
    assert.equal(outcomeStands(determinationsOf(w), part.consequence)?.stands, false);
    await w.pass(DAY);
    assert.deepEqual(heard(), []);
  },

  // canon:pqeqn9 — A determination may rest on findings of a held case, and says so
  // canon:t1ys5v — A determination resting on held findings moves to the edition when the case is published
  // canon:h6t7f0 — Every change to a package's tables ships with its migration
  "each change tells whether it rests from then on on a finding not yet published, and one from before that it isn't known":
    async (state, env) => {
      changedBefore(state);
      const w = world(state, env);
      const { found, edition, breach, of } = await begun(w);
      const checkedAt = at(w.clock.now());
      const out = new Set<string>();
      const one = { as: edition, finding: found.question, version: "1", role: "finding", checkedAt };
      const held = ["PREP-1", "PREP-2"].map((preparation) => ({ ...one, preparation }) as unknown as HeldFinding);
      preparedOf(w).held = {
        findings: () => ({ held, untold: false }),
        stands: (_project, preparation) =>
          (out.has(preparation) ? { is: "published", as: edition } : { is: "held" }) as unknown as HeldState,
        movedAfter: (_project, after) => ({ moved: [], next: after }),
      };
      const [first, second] = (["PREP-1", "PREP-2"] as const).map((preparation) => [
        { from: "held", preparation, finding: found.question } as const,
      ]);
      assert.ok(first !== undefined && second !== undefined);
      let after: DeterminationsPosition | null = null;
      const told = () => {
        const { changes, next } = determinationsChangedAfter(determinationsOf(w), after, 500);
        after = next;
        return changes.map(({ determination, did, restsOnUnpublished }) => [determination, did, restsOnUnpublished]);
      };
      assert.deepEqual(told(), [["DET-before", "made", null]]);

      const { determination: id } = await w.done("ann", determine, { project: TIPS, ...breach, findings: first });
      assert.equal((await looked(w, id, of.findings)).ok, true);
      assert.equal((await looked(w, id, first)).ok, true);
      assert.deepEqual(told(), [
        [id, "made", true],
        [id, "settled", false],
        [id, "settled", true],
      ]);

      // Published and looked at before the consumer came by: that it was out in between is told first.
      out.add("PREP-1");
      assert.equal((await looked(w, id, second)).ok, true);
      assert.deepEqual(told(), [
        [id, "republished", false],
        [id, "settled", true],
      ]);

      // One that another took the place of is told as its case comes out too.
      const by = { ...breach, findings: of.findings };
      const { determination: newest } = await w.done("ann", supersede, {
        determination: id,
        by,
        reason: says("Anew."),
      });
      assert.deepEqual(told(), [
        [id, "superseded", true],
        [newest, "made", false],
      ]);
      out.add("PREP-2");
      await w.pass(DAY);
      assert.deepEqual(told(), [[id, "republished", false]]);
    },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "one that stands is marked anew by whatever it reads that changes, though put back, and by nothing else": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, found, edition, of } = await begun(w);
    const other = await norm(w, "LP 202");
    const harbor = await theirs(w);
    const norms = [
      { ...its, outcome: "compliant" as const },
      { ...other, outcome: "unclear" as const },
    ];
    const id = await determined(w, { ...of, findings: [...of.findings, harbor.finding], norms });
    let last: string | null = null;
    /** How it stands, and whether its mark is another than at the last asking. */
    const now = () => {
      const [one] = determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]);
      const isAnew = one?.mark !== last;
      last = one?.mark ?? null;
      return [one?.standing?.is, isAnew];
    };
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
    );

    // What it doesn't read: another record of the same day, a newer edition, a cure by it, and other things' own moves.
    const testimony = { basis: "The minutes say so.", date: day("2024-06-03") };
    await w.done("ann", attest, { event: of.event, attestation: { testimony } });
    await found.publish({ of: edition.case });
    await (await adopts(w, await norm(w, "LP 303"), office))();
    await w.pass(DAY);
    assert.deepEqual(now(), ["live", false]);

    await placed(w, of.event, day("2024-06-04"));
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
    );

    const [chair, clerk] = [await entity(w, "person", "Ada Quill"), await entity(w, "person", "Ben Marsh")];
    const [stated] = (await w.done("ann", readEvent, { event: of.event })).attestations;
    const took = { event: of.event, entity: chair, role: "decider", attestation: stated?.id ?? "", vote: null };
    let { id: participant } = await w.done("ann", addParticipant, took);
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
    );
    for (const to of [clerk, chair])
      ({ id: participant } = (
        await w.done("ann", correctParticipant, { participant, entity: to, reason: "The roll says so." })
      ).participant);
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "it was somebody else's act for a while",
    );

    const question = (await seenBy(w, id)).norms.flatMap(({ questions }) => questions)[0] ?? "";
    const { words: asked } = await w.done("ann", readQuestion, { question });
    for (const words of ["Was a quorum counted?", asked]) {
      const { seen } = await w.done("ann", readQuestion, { question });
      const rewording = { question, seen, words, reason: "It is plainer.", acknowledged: [], drafted: null };
      await w.done("ann", rewordQuestion, rewording);
    }
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "it left another question open for a while",
    );

    await (await adopts(w, other, office))();
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "the norm bound the office for a while",
    );

    const elsewhere = await entity(w, "office", "Port Quay Board");
    await (await adopts(w, other, elsewhere))();
    assert.deepEqual(now(), ["live", false], "that it bound another office for a while is nothing to this one");
    await w.done("ann", correctOffice, { office, to: elsewhere });
    await w.done("ann", confirmOffices, { offices: [office] });
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "it was read as another office's act for a while",
    );
    for (const stake of [{ says: "One of us rents there", since: at(w.clock.now()) }, "stake_none"] as const)
      await harbor.pageSays(stake);
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "the other team declared a stake for a while",
    );
    await harbor.pageLists(false);
    now();
    await harbor.pageLists(true);
    assert.deepEqual(now(), ["live", true], "the other team took what its finding rests on");
    await harbor.pageLists(false);
    await harbor.pageLists(true);
    assert.deepEqual(
      [now(), now()],
      [
        ["live", true],
        ["live", false],
      ],
      "and gave it back for a while",
    );
    // What is kept of all this by the consumer changes nothing.
    await w.pass(DAY);
    assert.deepEqual(now(), ["live", false]);
  },

  // canon:4v8k5m — A held check is void as soon as anything it covered changes
  "one is marked anew where the event by which its norm came to bind was moved or put off, though put back": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, found, of } = await begun(w);
    const its = await norm(w, "LP 404");
    const start = await event(w, day("2024-01-10"));
    await adopts(w, its, office, { event: start });
    const passed = await event(w, day("2024-01-10"));
    await imposes(w, its, office, passed);
    const elsewhere = await adopts(w, its, await entity(w, "office", "Port Quay Board"));
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
    const now = () => {
      const [one] = determinationsOnFindings(determinationsOf(w), TIPS, [found.question as never]);
      assert.deepEqual([one?.determination, one?.standing?.is], [id, "live"]);
      return one?.mark;
    };
    const first = now();
    await elsewhere();
    assert.equal(now(), first, "that another office adopted it no more is nothing to this one");
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, start, day(later));
    const second = now();
    assert.notEqual(second, first, "it began to bind only after the act for a while");
    for (const status of ["postponed", "scheduled"] as const) await stated(w, start, status);
    const third = now();
    assert.notEqual(third, second, "from when it binds was not known for a while");
    for (const later of ["2024-09-10", "2024-01-10"]) await placed(w, passed, day(later));
    const fourth = now();
    assert.notEqual(fourth, third, "the law that imposes it was not in force for a while");
    const same = await event(w, day("2024-01-10"));
    await w.done("ann", mergeEvents, { keep: same, absorb: start, reason: "They are one meeting." });
    assert.equal(now(), fourth, "what moved is told by the id the event had");
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:0tm14p — A and B are unaffected and raise no notice; C and not found are affected; undetermined is notified as undetermined
  "a piece that a newer copy no longer holds stirs a determination, and one it holds doesn't": async (state, env) => {
    const w = world(state, env);
    const { breach } = await begun(w);
    const ADDRESS = "https://port.example/minutes";
    const first = await capture(w, ADDRESS, "The lease was signed on 3 June 2024.\n\nIt was put to no vote.");
    const shownBy = [await passage(w, first.document, 0)];
    const shown = { ...breach, act: { ...breach.act, shownBy } };
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...shown });
    const stirred = async () => (await seenBy(w, id)).stirred;
    await w.pass(DAY);
    assert.deepEqual(await stirred(), []);
    await capture(w, ADDRESS, "The lease was signed on 3 June 2024.\n\nIt was put to a vote later.");
    await w.pass(DAY);
    assert.deepEqual(await stirred(), [], "the passage cited stands there");
    await capture(w, ADDRESS, "Nothing was signed that summer.\n\nThe page was moved.");
    await w.pass(DAY);
    assert.deepEqual(await stirred(), ["piece_moved"]);
    assert.equal((await looked(w, id)).ok, true);
    await w.pass(DAY);
    assert.deepEqual(await stirred(), [], "each pairing is told of once");
    // Nor is it in a copy put back, or of one made, or put in its place, once that copy was held.
    determinationsRebuild(determinationsOf(w)).rebuild(null);
    const { determination: other } = await w.done("ann", determine, { project: TIPS, ...shown });
    const by = { determination: other, by: shown, reason: says("Anew.") };
    const { determination: later } = await w.done("ann", supersede, by);
    await w.pass(DAY);
    const others = [(await seenBy(w, other)).stirred, (await seenBy(w, later)).stirred];
    assert.deepEqual([await stirred(), ...others], [[], [], []]);
    await capture(w, ADDRESS, "The page is gone.\n\nIt is kept nowhere.");
    await w.pass(DAY);
    assert.deepEqual([await stirred(), (await seenBy(w, later)).stirred], [["piece_moved"], ["piece_moved"]]);
    // A copy that bo doesn't see tells him nothing, and neither his look nor another in its place settles it for ann.
    for (const one of [id, later]) assert.equal((await looked(w, one)).ok, true);
    const { document: hers } = await capture(w, ADDRESS, "The clerk's own copy.\n\nNothing was signed.");
    await hidden(w, hers);
    await w.pass(DAY);
    const both = async (one: string) => [(await seenBy(w, one)).stirred, (await seenBy(w, one, "bo")).stirred];
    assert.deepEqual(await both(id), [["piece_moved"], []]);
    assert.equal((await looked(w, id, null, "bo")).ok, true);
    const anew = { determination: later, by: shown, reason: says("Anew.") };
    const { determination: his } = await w.done("bo", supersede, anew);
    for (const one of [id, his as string]) assert.deepEqual(await both(one), [["piece_moved"], []]);
    // Nor once he is told of an open one that came after it.
    await capture(w, ADDRESS, "The page moved.\n\nNothing is here.");
    await w.pass(DAY);
    for (const one of [id, his as string]) {
      assert.deepEqual(await both(one), [["piece_moved"], ["piece_moved"]]);
      assert.equal((await looked(w, one, null, "bo")).ok, true);
      assert.deepEqual(await both(one), [["piece_moved"], []]);
      assert.equal((await looked(w, one)).ok, true);
      assert.deepEqual(await both(one), [[], []]);
    }
  },

  // canon:07z04q — One notice goes to each holder for each pairing of a reference and a newer capture
  // canon:vxq35y — A capture from the publisher and a capture through an archive are versions of one document
  "a piece is judged by the copy that is the newest now, whichever came or was compared last": async (state, env) => {
    const w = world(state, env);
    const { breach } = await begun(w);
    const ADDRESS = "https://port.example/minutes";
    const [HOLDS, GONE] = ["The lease was signed on 3 June 2024.", "Nothing was signed."];
    const served = async (words: string) => {
      const { document } = await capture(w, ADDRESS, words);
      await w.pass(DAY);
      return document;
    };
    const { document } = await capture(w, ADDRESS, `${HOLDS}\n\nThe first.`);
    const early = new Date(w.clock.now() + MINUTE).toUTCString();
    const shownBy = [await passage(w, document, 0)];
    const shown = { ...breach, act: { ...breach.act, shownBy } };
    const { determination: id } = await w.done("ann", determine, { project: TIPS, ...shown });
    const stirred = async () => (await seenBy(w, id)).stirred;
    // The archive's copies were taken the minute after the first, and come late.
    const browser = browserOf(w) as { send: (asked: { readonly address: string }) => Promise<object> };
    const { send } = browser;
    browser.send = async (asked) => {
      const answer = (await send(asked)) as { readonly headers?: readonly object[] };
      if (!asked.address.startsWith("https://web.archive.org/") || answer.headers === undefined) return answer;
      const link = { name: "link", value: `<${ADDRESS}>; rel="original"` };
      return { ...answer, headers: [...answer.headers, { name: "memento-datetime", value: early }, link] };
    };
    let copies = 0;
    const archived = async (words: string) => {
      copies += 1;
      const at = `https://web.archive.org/web/2026122209310${copies}`;
      pagesOf(w).set(`${at}id_/${ADDRESS}`, { type: "text/plain", body: new TextEncoder().encode(words) });
      await capture(w, `${at}/${ADDRESS}`, words);
      await w.pass(DAY);
    };

    await w.pass(DAY);
    const without = `${GONE}\n\nThe second.`;
    await served(without);
    assert.deepEqual(await stirred(), ["piece_moved"]);
    await archived(`${HOLDS}\n\nThe archive's first.`);
    assert.deepEqual(await stirred(), ["piece_moved"], "the newest is still without it");
    const third = await served(`${HOLDS}\n\nThe third.`);
    assert.deepEqual(await stirred(), []);
    await archived(`${GONE}\n\nThe archive's second.`);
    assert.deepEqual(await stirred(), [], "the newest still holds it");
    assert.equal((await looked(w, id)).ok, true);
    const ground = { ground: "unlawful_to_hold" } as const;
    await w.done("ann", expungeDocument, { document: third, ground, reason: "It names a child." });
    await w.settle();
    assert.deepEqual(await stirred(), ["piece_moved"], "the one that held it is gone");
    await served(`${HOLDS}\n\nThe fourth.`);
    assert.deepEqual(await stirred(), []);
    await served(without);
    assert.deepEqual(await stirred(), ["piece_moved"], "the source went back");
    assert.equal((await looked(w, id)).ok, true);
    assert.deepEqual(await stirred(), []);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:c0y74n — A flag on another team's work names a specific issue, and is seen only by those who may see the work that cites it
  "a flag on another team's edition stirs what rests on a finding of ours that cites it, until one who is told looks":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, found } = await begun(w);
      const { at: edition, finding } = await theirs(w);
      assert.ok(finding.from === "accepted");
      const { from: _, ...ref } = finding;
      const target = { kind: "imported_finding", ...ref };
      await cited(w, found.question, { target } as never);
      const flags = async (issue: string) => {
        await w.done("ann", flagImported, { at: edition, finding: null, issue });
        await w.settle();
        await w.pass(MINUTE);
      };
      await flags("It misreads the minutes.");
      const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
      const both = async () => [(await seenBy(w, id)).stirred, (await seenBy(w, id, "bo")).stirred];
      assert.deepEqual(await both(), [[], []], "it stood as this was determined");
      await flags("It names another lease.");
      assert.deepEqual(await both(), [["finding_reopened"], ["finding_reopened"]]);
      assert.equal((await looked(w, id, null, "bo")).ok, true);
      assert.deepEqual(await both(), [[], []]);
    },

  // canon:1z5vwa — A stale mark moves nothing by itself; findings resting on that side get a re-evaluation notice
  // canon:pqp2ac — A conflict with a project the member may not see is told without anything about the other side
  "a side found wrong stirs what rests on it each time, for who sees one side too, and not where it stood already":
    async (state, env) => {
      const w = world(state, env);
      const { of, its, found } = await begun(w);
      const paper = async (words: string) => (await bring(w, words)).document;
      const wrong = await concluded(w, "When was the vote?", "It was in May", await paper("The vote was in May."));
      const given = { project: MINE };
      const other = await concluded(w, "When did it meet?", "It was in June", await paper("It met in June."), given);
      await cited(w, found.question, { target: { kind: "inquiry", inquiry: wrong.question } } as never);
      await draws(w, TIPS, wrong.question);
      const side = ({ question }: { readonly question: string }) => ({ claim: { question, version: "first" } });
      const candidate = await conflict(w, side(wrong) as never, side(other) as never);
      const { a } = await w.done("ann", readCandidate, { candidate });
      const says = { candidate, wrong: JSON.stringify(a.side).includes(wrong.question) ? "a" : "b" } as const;
      const findsWrong = async () => {
        await w.done("ann", sayOneIsWrong, { ...says, reason: "The minutes say June." });
        await w.settle();
        await w.pass(MINUTE);
      };
      await findsWrong();
      const id = await determined(w, { ...of, norms: [{ ...its, outcome: "compliant" }] });
      const both = async () => [(await seenBy(w, id)).stirred, (await seenBy(w, id, "bo")).stirred];
      assert.deepEqual(await both(), [[], []], "it stood as this was determined");
      for (const _ of ["again", "and again"]) {
        await w.done("ann", reopenCandidate, { candidate, reason: "It isn't so sure." });
        await w.settle();
        await w.pass(MINUTE);
        assert.deepEqual(await both(), [[], []]);
        await findsWrong();
        assert.deepEqual(await both(), [["finding_reopened"], ["finding_reopened"]]);
        assert.equal((await looked(w, id, null, "bo")).ok, true);
        assert.deepEqual(await both(), [["finding_reopened"], []]);
        assert.equal((await looked(w, id)).ok, true);
        assert.deepEqual(await both(), [[], []]);
      }
    },

  // canon:gvzb94 — An action uses five kinds of link, from a closed list
  "a breach is told that its cure stands no more once the curing determination falls": async (state, env) => {
    const w = world(state, env);
    const { office, its, withdraw, of } = await begun(w);
    const id = await determined(w, { ...of, norms: [{ ...its, outcome: "unclear" }] });
    const broken = await determined(w, { ...of, norms: [{ ...its, outcome: "noncompliant" }], inPlaceOf: id });
    const norms = [{ ...its, outcome: "compliant" as const }];
    const found = { ...of, event: await event(w, day("2024-09-10")), norms };
    const curing = await determined(w, found);
    const linking = { breach: broken, norm: its.norm, portion: null, by: curing, why: null };
    const { cure } = await w.done("ann", linkCure, linking);
    const heard = listening(w);
    await w.settle();
    assert.deepEqual(heard(broken), ["made", "cured"]);
    const { mark, ...stands } = outcomeStands(determinationsOf(w), cure.cure) ?? assert.fail("there is such a cure");
    assert.deepEqual([stands, mark === null], [{ of: [broken, curing], statement: null, stands: true }, false]);
    // The breach falls with whom the norm binds; that the act kept it doesn't, and the cure stands.
    await withdraw();
    await w.settle();
    assert.deepEqual([heard(broken), (await seenBy(w, curing)).standing.is], [["unsettled"], "live"]);
    assert.equal(outcomeStands(determinationsOf(w), cure.cure)?.stands, false);
    await adopts(w, its, office);
    await determined(w, { ...found, norms: [{ ...its, outcome: "unclear" }], inPlaceOf: curing });
    await w.settle();
    assert.deepEqual(heard(broken), ["cure_moved"]);
  },

  // canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "a copy put back notes anew what reads undetermined, and counts what moved since a look by when it did": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { office, its, withdraw, of } = await begun(w);
    const norms = [{ ...its, outcome: "noncompliant" as const }];
    const [fallen, settled] = [await determined(w, { ...of, norms }), await determined(w, { ...of, norms })];
    const again = await withdraw().then(() => adopts(w, its, office));
    assert.equal((await looked(w, settled)).ok, true);
    await w.settle();
    const heard = listening(w);
    const last = Math.max(
      ...determinationsChangedAfter(determinationsOf(w), null, 500).changes.map((one) => one.position),
    );

    // What never leaves is gone, the secret among it.
    w.clock.advance(MINUTE);
    const { sql: raw } = state.storage;
    for (const { name } of DETERMINATIONS_PACKAGE.tables.filter(({ exportClass }) => exportClass === "never")) {
      const [row] = raw
        .exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name LIKE ?", `%slice_determinations%${name}`)
        .toArray();
      raw.exec(`DELETE FROM "${row?.name}"`);
    }
    const rebuilding = determinationsRebuild(determinationsOf(w));
    assert.deepEqual([rebuilding.tables, rebuilding.rebuild(null), rebuilding.rebuild(null)], [[], null, null]);
    // The consumer goes first: it waits for no read to draw what never left.
    await w.settle();
    assert.deepEqual(
      [(await seenBy(w, fallen)).standing.is, (await seenBy(w, settled)).standing.is],
      ["undetermined", "live"],
    );
    const { changes } = determinationsChangedAfter(determinationsOf(w), null, 500);
    assert.deepEqual(
      changes.map(({ determination, did }) => [determination, did]),
      [[fallen, "unsettled"]],
    );
    assert.ok(changes.every(({ position }) => position > last));
    // Once moved and once put back since the look, both told in the copy, is a fall there too.
    await again();
    await adopts(w, its, office);
    await w.settle();
    assert.deepEqual([heard(settled), (await seenBy(w, settled)).standing.is], [["unsettled"], "undetermined"]);
  },
});
