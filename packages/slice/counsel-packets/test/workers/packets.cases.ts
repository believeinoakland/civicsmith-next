import assert from "node:assert/strict";
import { recordGiver } from "@civicsmith/intake-sources";
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { newDraftId } from "@civicsmith/kernel-work";
import { changeAction, changeWithReason, createAction } from "@civicsmith/slice-action";
import { readAction, recordReceived, recordSent } from "@civicsmith/slice-action-dates";
import { type PieceAsked, recordObservation } from "@civicsmith/slice-content";
import { determinationOf, statementOf } from "@civicsmith/slice-determinations";
import { readTemplate, writeTemplate } from "@civicsmith/slice-filing-templates";
import { expungeFromFilings } from "@civicsmith/slice-filings";
import { markRecordedPressure, recordPressure } from "@civicsmith/slice-litigation-holds";
import { lay } from "@civicsmith/slice-norm-answers";
import { recordImposition } from "@civicsmith/substrate-norm-binding";
import { declareNorm, recordKnownThrough } from "@civicsmith/substrate-norms";
import { attest, chooseGoverning, recordDatedFacts } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, id, TIPS, type World } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { arrivedAt, bring, limit } from "@civicsmith/world/intake-capture";
import { passageGone } from "@civicsmith/world/letters";
import { paragraph, passage } from "@civicsmith/world/slice-content";
import { cited, concluded, opened } from "@civicsmith/world/slice-inquiry";
import { stateInCase } from "@civicsmith/world/stated-cases";
import { aboveOf, determinationsOf, preparedOf } from "@civicsmith/world-actions";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { judged } from "@civicsmith/world-determinations/cases";
import { renditionsOf } from "@civicsmith/world-drafts";
import {
  actionOfPacket,
  assemblePacket,
  COUNSEL_PACKETS_PACKAGE,
  exportPacket,
  expungeFromPackets,
  type PacketAsked,
  type PacketShown,
  packets,
  packetsResting,
  proposeTheory,
  readPacket,
} from "../../contract.ts";
import { acting, asking, assembled, holdsOf, LAWYER, next, theory, wrote } from "./saying.ts";
import { packetsOf, world } from "./world.ts";

const HELD = { preparation: "PREP-2026-aaaaaaaaaaaaaaaa" };
/** A finding held by a prepared case of TIPS whose question is limited to DUES, and a determination of TIPS that rests
 *  on it. */
async function hiddenFinding(w: World, one: OneOfEach) {
  const dues = w.here.projects.get(DUES);
  assert.ok(dues !== undefined);
  dues.ownMatter = true;
  const { question } = await concluded(w, "Who hid the lease?", "It did.", one.document, { project: DUES });
  const { held } = preparedOf(w);
  preparedOf(w).held = {
    ...held,
    findings: (ctx, project, asked) => {
      // The hidden question's finding stands as the one that is held does.
      const found = held.findings(ctx, project, asked === question ? one.question : asked);
      return { ...found, held: found.held.map((finding) => ({ ...finding, finding: asked as never })) };
    },
  };
  const did = await passage(w, one.document, 1);
  const findings = [{ from: "held", ...HELD, finding: question }] as const;
  const on = { event: one.event, office: one.office, rule: one.rule, shownBy: [did] };
  return { finding: question, determination: await judged(w, { ...on, findings }, "noncompliant") };
}
/** A determination of the same act by a norm whose own words are these. */
async function judgedBy(w: World, one: OneOfEach, words: string) {
  const { document } = await bring(w, words);
  const cites = { document, extent: paragraph(0) };
  const start = { stated: true, date: { value: "2020-01-01", precision: "day", zone: "America/Halifax" }, cites };
  const { id: norm } = await w.done("ann", declareNorm, {
    ...{ citation: "Harbour Ordinance 9", kind: "ordinance", issuer: { entity: one.office } },
    held: { state: "text", text: [cites] },
    copy: { declared: "official", saysOfItself: [], currentThrough: null },
    ...{ period: { start, end: { stated: false } }, basis: { enactment: cites }, supersedes: null },
    ...{ reason: "It binds the office.", inquiry: null, restrictedTo: null, detail: null },
  });
  const through = new Date(w.clock.now()).toISOString().slice(0, 10);
  await w.done("ann", recordKnownThrough, { norm, through, source: cites, reason: "It was read that day." });
  const by = { norm, path: null };
  await w.done("ann", recordImposition, {
    takes: { whole: true },
    norm,
    body: one.office,
    by,
    cites,
    reason: "It names the office.",
  });
  const findings = [{ from: "held", ...HELD, finding: one.question }] as const;
  return judged(w, { event: one.event, office: one.office, findings, rule: { norm, document } }, "noncompliant");
}
/** Says of every paper that Civicsmith's statement of a determination was worked out from that nobody gave it, without
 *  which it may not stand outside the team. */
async function papersOpened(w: World, { determination, norm }: Pick<OneOfEach, "determination" | "norm">) {
  const papers = new Set<Id<string>>();
  const of = { norm: id(norm) as never, portion: null };
  statementOf(determinationsOf(w), await w.as("ann"), determination, of, (paper) => papers.add(paper) !== null);
  for (const document of papers) {
    const arrived = arrivedAt(w, document);
    const given = { document, arrived, giver: "no_one", reason: "It lay on the counter." } as const;
    // Of one that was told already, or that the copy fetched itself, there is nothing to say.
    await w.refused("ann", recordGiver, given);
  }
  return [...papers];
}
/** The latest paper by which it was shown whether a vote came first. */
async function voteShown(w: World, determination: string) {
  const held = determinationOf(determinationsOf(w), await w.as("ann"), determination);
  const laid = held.ok ? held.value.norms.flatMap(({ answers }) => answers) : [];
  const voted = laid.find((asked) => asked.question === "approved_first")?.laid.findLast(({ is }) => is === "stands");
  return voted?.documents[0]?.document ?? assert.fail("nothing shows the vote");
}
/** Lays the price of an act's contract anew, with one more of its paragraphs marked or with none, and answers that one. */
async function priceMarked(w: World, { determination }: OneOfEach, more: number | null) {
  const held = determinationOf(determinationsOf(w), await w.as("ann"), determination);
  assert.ok(held.ok);
  const { act, norms } = held.value;
  const [its] = norms;
  const question = "over_limit";
  const laid = its?.answers.find((one) => one.question === question)?.laid.find(({ is }) => is === "stands");
  const lays = laid?.asLaid;
  assert.ok(its !== undefined && lays?.lays === "passage");
  const { document, marks } = lays.of;
  const marked = more === null ? null : await passage(w, document, more);
  const of = { ...lays.of, marks: marked === null ? marks.slice(0, 1) : [...marks, marked] };
  await w.done("ann", lay, {
    ...{ project: TIPS, event: act.event ?? "", office: act.office, norm: its.norm, portion: null, question },
    ...{ lays: { ...lays, of }, drafted: null },
  });
  return marked?.address ?? null;
}
/** Another determination of the same act and rule. */
const judgedAgain = (
  w: World,
  one: OneOfEach,
  outcome: "compliant" | "noncompliant",
  shownBy?: readonly PieceAsked[],
) => {
  const { event, office, rule, question } = one;
  const findings = [{ from: "held", ...HELD, finding: question }] as const;
  return judged(w, { event, office, rule, findings, ...(shownBy === undefined ? {} : { shownBy }) }, outcome);
};
/** Has an action carry the statement of a rule that was not followed, and answers what is asked of `createAction`. */
const carrying = ({ determination, office, norm }: OneOfEach, kind: string) => ({
  ...{ project: TIPS, kind, name: wrote("The lease"), asks: null, rests: [] },
  ...{ to: { is: "office" as const, office }, states: [{ determination, norm, portion: null }] },
  ...{ replyOwed: null, follows: null, forStep: null },
});
/** Why words are refused, and which, where they are; else that they were accepted. */
const refusedFor = async (w: World, over: Partial<PacketAsked>) => {
  const answer = await w.ask("ann", assemblePacket, asking(over));
  return answer.ok
    ? "accepted"
    : [answer.code, ...(answer.facts ?? []).map((fact) => ("value" in fact ? fact.value : fact.code))];
};

const EVERY = { action: null, project: null, after: null, limit: 50 };
export const Cases = casesObject({
  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  // canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
  // canon:tytt9b — Everything prepared from an action resting on held findings says so
  // canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
  "a packet for a claim holds each matter as it stands, what these rest on, the deadlines and what it must disclose":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const one = await oneOfEach(w);
      const still = await opened(w, "Who signed the lease?", { project: TIPS });
      const packet = await assembled(w, {
        project: TIPS,
        about: [{ determination: one.determination }, { question: one.question }, { question: still }],
        theories: [
          theory("A writ to compel publication.", { remedy: wrote("An order to publish."), norms: [one.norm] }),
        ],
        ...{ counsel: LAWYER, brief: wrote("Please weigh whether a writ is open.") },
      });
      assert.deepEqual(packet.marked, ["for_counsels_review", "no_legal_advice", "not_for_filing"]);
      assert.deepEqual([packet.counsel, packet.tier, packet.moved], [LAWYER, "undetermined", false]);
      const holds = holdsOf(packet);
      const [determined, answered, asked] = holds.matters;
      assert.ok(determined !== undefined && "determination" in determined);
      assert.deepEqual(
        [determined.standing, determined.norms, determined.rests[0]?.from],
        [{ is: "live" }, [one.norm], "held"],
      );
      assert.ok(answered !== undefined && "question" in answered && asked !== undefined && "question" in asked);
      assert.deepEqual([answered.open, asked.open], [false, true]);
      assert.deepEqual(Object.keys(answered.strength).sort(), ["capture", "connection", "testimony"]);
      // The words by which the act is shown, what the question rests on, and the law's own words apart.
      assert.equal(holds.exhibits.length, 2);
      assert.ok(holds.exhibits.every(({ grade }) => grade !== null));
      // Its rows hold no address of a piece, which whoever has the document could make again.
      for (const { piece } of holds.exhibits) assert.deepEqual(w.keeps(COUNSEL_PACKETS_PACKAGE, piece.address), []);
      assert.deepEqual(
        holds.norms.map(({ norm, pieces }) => [norm, pieces.length]),
        [[one.norm, 1]],
      );
      assert.deepEqual(
        holds.chronology.whatTheyDid.map((item) => item.id),
        [one.event],
      );
      // It has no action, and says all the same that a finding under the determination isn't published yet.
      assert.deepEqual(
        holds.discloses.map(({ discloses }) => discloses),
        ["checked_not_published"],
      );
      const [weighed] = holds.theories;
      assert.deepEqual(
        [weighed?.says.words, weighed?.remedy?.words, weighed?.norms, weighed?.by, weighed?.machine],
        ["A writ to compel publication.", "An order to publish.", [one.norm], "ann", false],
      );
      assert.ok(holds.brief !== null && "act" in holds.brief && holds.brief.act === packet.why.act);
      // A time that runs from the act is counted; one that runs from service, or is another's to keep, is said undated.
      const dueOf = new Map(holds.deadlines.map((due) => [due.rule, due]));
      assert.equal(dueOf.get("claim_presentation_injury")?.of, one.determination);
      const counted = dueOf.get("claim_presentation_injury")?.due;
      assert.ok(counted != null && "due" in counted, JSON.stringify(counted));
      assert.deepEqual(
        [dueOf.get("claim_suit_after_rejection")?.of, dueOf.get("claim_suit_after_rejection")?.due],
        [null, null],
      );
      assert.equal(dueOf.has("anti_slapp_motion"), false);
      assert.deepEqual(await w.done("bo", readPacket, { packet: packet.packet, version: null }), {
        packet,
        versions: 1,
        otherwise: [],
      });
    },

  // canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
  "a packet for the defense holds each statement challenged with the finding as published, and the pressure received":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const paper = await bring(w, "The office publishes each lease.\n\nNo lease was published in May.");
      const { question } = await concluded(w, "Was the lease published?", "It was not.", paper.document);
      const edition = await published(w, { project: TIPS, question, papers: [paper] });
      const { pressure } = await w.done("ann", recordPressure, {
        ...{ project: TIPS, on: "2026-12-20", pressure: { kind: "legal", note: wrote("A letter before suit.") } },
        held: { account: wrote("It came by post.") },
      });
      const challenged = [
        {
          statement: wrote("The office hid the lease."),
          findings: [{ from: "published", ...edition, finding: question }],
        },
      ] as const;
      const packet = await assembled(w, { project: TIPS, for: "defense", challenged, pressure: [{ pressure }] });
      const holds = holdsOf(packet);
      const [statement] = holds.challenged;
      assert.deepEqual(
        [statement?.statement.words, statement?.findings.map((one) => [one.from, one.finding])],
        ["The office hid the lease.", [["published", question]]],
      );
      assert.equal(holds.exhibits[0]?.piece.document, paper.document, "the finding's own source is an exhibit");
      assert.ok(holds.pressure[0] !== undefined && "pressure" in holds.pressure[0]);
      assert.deepEqual(
        holds.deadlines.map(({ rule }) => rule),
        ["anti_slapp_motion"],
      );
      assert.deepEqual(
        holds.organizations.map(({ name, reread }) => [name, reread]),
        [["First Amendment Coalition", false]],
      );
      // Nobody calls it pressure any more: it is left out, and said to be.
      await w.done("ann", markRecordedPressure, { recorded: pressure, pressure: null });
      const { packet: later } = await w.done("bo", readPacket, { packet: packet.packet, version: 1 });
      assert.deepEqual([later.moved, holdsOf(later).gone, holdsOf(later).pressure], [true, true, []]);
    },

  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  // canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
  "a packet for an action follows its risk, its stake and its venue, and a briefing by a template is read anew": async (
    state,
    env,
  ) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const one = await oneOfEach(w);
    const action = await acting(w, { kind: "taxpayer_action", office: one.office });
    const about = [{ determination: one.determination }];
    const brief = { template: "TPL-oakland-brief-taxpayer-action", version: 1 };
    assert.equal(await w.refused("ann", assemblePacket, asking({ action, about })), "counsel_missing");
    const packet = await assembled(w, { action, about, counsel: LAWYER, brief });
    assert.deepEqual([packet.action, packet.project, packet.tier], [action, TIPS, "not_without_counsel"]);
    const { packet: unmoved } = await w.done("bo", readPacket, { packet: packet.packet, version: 1 });
    assert.deepEqual([packet.moved, unmoved.moved], [false, false]);
    const holds = holdsOf(packet);
    assert.ok(holds.brief !== null && "template" in holds.brief && holds.brief.words !== null);
    assert.ok(holds.brief.blanks.length > 0);
    assert.deepEqual(
      holds.organizations.map(({ name }) => name),
      ["Howard Jarvis Taxpayers Association"],
    );
    assert.equal(actionOfPacket(packetsOf(w), id(packet.packet)), action);
    assert.equal(actionOfPacket(packetsOf(w), id(action)), null);
    const { packet: other } = await w.done(
      "ann",
      assemblePacket,
      asking({ project: TIPS, about: [{ question: one.question }] }),
    );
    assert.deepEqual(
      (await w.done("bo", packets, { ...EVERY, action })).items.map((listed) => listed.packet),
      [packet.packet],
    );
    assert.equal(other.action, null);
    // The stake declared since is said, and the packet that draws on the action says that it moved.
    const { seen } = (await w.done("ann", readAction, { action })).action;
    await w.done("ann", changeAction, {
      action,
      seen,
      change: { set: "stake", stake: wrote("Two members rent there.") },
    });
    const { packet: later } = await w.done("ann", readPacket, { packet: packet.packet, version: null });
    assert.deepEqual([later.moved, holdsOf(later).stake?.words], [true, "Two members rent there."]);
    // One that accuses is read on the page, and leaves in no file and enters no other packet.
    const accusing = wrote("The council violated the charter.");
    const now = (await w.done("ann", readAction, { action })).action;
    await w.done("ann", changeAction, { action, seen: now.seen, change: { set: "stake", stake: accusing } });
    const told = "what_leaves_cannot_be_revoked";
    const file = { packet: packet.packet, version: 1, credit: { level: "team" }, told } as const;
    assert.equal(await w.refused("ann", exportPacket, file), "words_accuse");
    assert.deepEqual(await refusedFor(w, { action, about, counsel: LAWYER }), ["words_accuse", "action", "violated"]);
  },

  // canon:c02xkd — A member's own words never say whether an office or an official followed a rule
  // canon:84v8v9 — A defense packet holds each challenged statement with its findings, the pressure received and the defense deadlines
  "a member's own words that say whether a rule was followed are refused wherever they stand, but for what is quoted":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const one = await oneOfEach(w);
      const quoted = "An officer who violates this ordinance is suspended.";
      const determination = await judgedBy(w, one, quoted);
      const about = [{ determination }];
      const accusing = "The council violated the charter.";
      const refused = (field: string, words = "violated") => ["words_accuse", field, words];
      const named = { project: TIPS, about };
      assert.deepEqual(await refusedFor(w, { ...named, reason: wrote(accusing) }), refused("reason"));
      assert.deepEqual(await refusedFor(w, { ...named, brief: wrote(accusing) }), refused("brief"));
      assert.deepEqual(await refusedFor(w, { ...named, theories: [theory(accusing)] }), refused("says"));
      const remedy = {
        ...named,
        theories: [theory("A writ.", { remedy: wrote("The council complied with the law.") })],
      };
      assert.deepEqual(await refusedFor(w, remedy), refused("remedy", "complied with the law"));
      const proposal = { ...named, says: "A writ.", remedy: null, norms: [], why: "It fits." };
      for (const over of [{ says: accusing }, { remedy: accusing }, { why: accusing }])
        assert.equal(
          await w.refused("ann", proposeTheory, { request: null, proposal: { ...proposal, ...over } }),
          "words_accuse",
        );
      // A briefing by a template of the team's own is a member's words too.
      const { template, version } = await w.done("ann", writeTemplate, {
        of: { title: "For a lawyer", kind: "taxpayer_action", use: "brief", purpose: null, profiles: null },
        ...{ words: wrote(accusing), notes: null, from: null, inUse: true },
      });
      const action = await acting(w, { kind: "taxpayer_action", office: one.office });
      const byTemplate = { action, about, counsel: LAWYER, brief: { template, version } };
      assert.deepEqual(await refusedFor(w, byTemplate), refused("brief"));
      // What a norm that is relied on says may be quoted, and by a packet that relies on it alone.
      const quoting = { project: TIPS, brief: wrote(`Section 9 says: "${quoted}"`) };
      assert.deepEqual(
        await refusedFor(w, { ...quoting, about: [{ question: one.question }] }),
        refused("brief", "violates"),
      );
      const packet = await assembled(w, {
        ...{ ...quoting, about, for: "defense", challenged: [{ statement: wrote(accusing), findings: [] }] },
        theories: [theory("Whether the council violated the charter.")],
      });
      assert.equal(holdsOf(packet).challenged[0]?.statement.words, accusing);
      // Nor do they give themselves out as Civicsmith's.
      const forged = { ...named, brief: wrote("Civicsmith states that the lease is void.") };
      assert.deepEqual(await refusedFor(w, forged), refused("brief", "Civicsmith states"));
      // So may the words of a paper that the determination was made on, and never those of a member's own account.
      const audited = "The office violated section 4 of the bylaw.";
      const saying = async (shownBy: PieceAsked, words = audited, of: Partial<PacketAsked> = { project: TIPS }) =>
        refusedFor(w, {
          ...{ ...of, brief: wrote(`The auditor wrote: "${words}"`) },
          about: [{ determination: await judgedAgain(w, one, "noncompliant", [shownBy]) }],
        });
      const { document } = await bring(w, audited);
      assert.equal(await saying(await passage(w, document, 0)), "accepted");
      const { observation, address } = await w.done("ann", recordObservation, {
        ...{ words: audited, draft: null, observedAt: "2026-12-01", where: null, basis: "I stood there." },
        ...{ relays: null, project: null },
      });
      assert.deepEqual(await saying({ document: observation, address }), refused("brief"));
      // Nor those of a letter of the team's in a copy of it with other bytes, or in the reply that holds it.
      const letter = `Dear auditor,\n\n${audited}\n\nPlease answer us.`;
      const [mine, copy] = [await bring(w, letter), await bring(w, `${letter}\n\nPage 1`)];
      const theirs = "We breached the bylaw, and are sorry.";
      const reply = await bring(w, `${theirs}\n\n${letter}`);
      const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
      await w.done("ann", recordSent, {
        ...{ action, at: on("2026-12-01"), by: "post", held: { document: mine.document }, stage: null },
        ...{ spokenBy: null, answers: null, receipt: null, next: null },
      });
      await w.done("ann", recordReceived, {
        ...{ action, at: on("2026-12-02"), saidBy: "addressee", came: "to_us", answers: null, stage: null },
        ...{ held: { document: reply.document }, decided: null, fee: null, pressure: null, next: null },
      });
      const its = { action, counsel: LAWYER };
      assert.deepEqual(await saying(await passage(w, copy.document, 1), audited, its), refused("brief"));
      assert.deepEqual(await saying(await passage(w, reply.document, 2)), refused("brief"));
      assert.equal(await saying(await passage(w, reply.document, 0), theirs), "accepted");
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:m3nb22 — A count is a disclosure
  "a packet is known only to whoever sees what every version is about, and answers anybody else as one never made":
    async (state, env) => {
      const w = world(state, env);
      const tips = await oneOfEach(w);
      const dues = await oneOfEach(w, { project: DUES });
      const first = await assembled(w, { about: [{ determination: tips.determination }] });
      await w.done("bo", readPacket, { packet: first.packet, version: null });
      const { packet: second } = await w.done(
        "ann",
        assemblePacket,
        next(first, { about: [{ determination: dues.determination }] }),
      );
      const { packet: open } = await w.done(
        "dee",
        assemblePacket,
        asking({ about: [{ question: await opened(w, "Who?") }] }),
      );
      // Bo saw the first; the next is about another project's judgment, and the packet is gone for him with it.
      for (const who of ["bo", "cy", "dee"]) {
        for (const packet of [first.packet, "BRIEF-2026-aaaaaaaaaaaaaaaa"]) {
          assert.equal(await w.refused(who, readPacket, { packet, version: 1 }), "packet_unknown");
          const credit = { level: "team" } as const;
          const told = "what_leaves_cannot_be_revoked";
          assert.equal(await w.refused(who, exportPacket, { packet, version: 1, credit, told }), "packet_unknown");
          assert.equal(await w.refused(who, assemblePacket, asking({ packet, seen: second.seen })), "packet_unknown");
        }
        const what = [{ act: first.why.act }];
        const ground = { ground: "confidential" } as const;
        assert.equal(await w.refused(who, expungeFromPackets, { what, ground, reason: "Private." }), "nothing_there");
        const { items, next: more } = await w.done(who, packets, { ...EVERY, limit: 1 });
        assert.deepEqual([items.map((listed) => listed.packet), more], [[open.packet], null]);
      }
      const page = await w.done("ann", packets, { ...EVERY, limit: 1 });
      const rest = await w.done("ann", packets, { ...EVERY, after: page.next });
      assert.deepEqual(
        [...page.items, ...rest.items].map(({ packet, version }) => [packet, version]),
        [
          [open.packet, 1],
          [first.packet, 2],
        ],
      );
      assert.equal(second.version, 2);
      // Nor does the record, which tells of an edge to whoever sees the bundle that has it.
      const bundle = readBundle(w.reader, await w.as("dee"), id(first.packet));
      assert.deepEqual(bundle.ok && bundle.value.edges, []);
    },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a published case opens no packet, a counsel matter's packets are marked so, and a file is for who joined": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const packet = await assembled(w, {
      ...{ project: TIPS, about: [{ determination: one.determination }], theories: [theory("A writ.")] },
    });
    aboveOf(w).opened.set(TIPS, "team");
    assert.equal(await w.refused("dee", readPacket, { packet: packet.packet, version: 1 }), "packet_unknown");
    assert.deepEqual((await w.done("dee", packets, EVERY)).items, []);
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips !== undefined);
    tips.counsel = true;
    const told = "what_leaves_cannot_be_revoked";
    const file = { packet: packet.packet, version: 1, credit: { level: "team" }, told } as const;
    const { text, stamp } = await w.done("bo", exportPacket, file);
    assert.doesNotMatch(text, /"(ann|bo)"/, "nobody but who takes it out says how they are credited");
    assert.deepEqual(JSON.parse(text).marked, [
      "for_counsels_review",
      "no_legal_advice",
      "not_for_filing",
      "privileged",
    ]);
    assert.deepEqual([stamp.sha256, stamp.bytes], [sha256(text), bytesOf(text).length]);
    assert.equal(
      await w.refused("bo", exportPacket, { ...file, credit: { level: "name", name: "ann" } }),
      "credit_not_yours",
    );
    assert.equal(await w.refused("bo", exportPacket, { ...file, version: 2 }), "packet_unknown");
  },

  // canon:7616x2 — A plan is never published, and a counsel packet is never published or fileable as it stands
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "whoever may not see all a version draws on has its head, and no file; and it rests on the documents it shows":
    async (state, env) => {
      const w = world(state, env);
      const { document } = await bring(w, "The office publishes each lease.");
      const letter = await bring(w, "Counsel was told of it in May.", { limitedTo: [TIPS] });
      const question = await opened(w, "Is each lease published?");
      await cited(w, question, { document, place: null });
      await cited(w, question, { document: letter.document, place: null }, { limited: true });
      const packet = await assembled(w, { about: [{ question }] });
      assert.equal(holdsOf(packet).exhibits.length, 2);
      const { packet: head } = await w.done("dee", readPacket, { packet: packet.packet, version: 1 });
      assert.deepEqual([head.holds, head.why.words], [null, "The team asks its lawyer."]);
      const told = "what_leaves_cannot_be_revoked";
      const file = { packet: packet.packet, version: 1, credit: { level: "team" }, told } as const;
      assert.equal(await w.refused("dee", exportPacket, file), "packet_withheld");
      assert.deepEqual(await w.done("bo", readPacket, { packet: packet.packet, version: 1 }), {
        packet,
        versions: 1,
        otherwise: [],
      });
      const within = await assembled(w, { project: TIPS, about: [{ question }] });
      const every = [...w.here.projects.keys()] as never;
      assert.deepEqual(packetsResting(packetsOf(w))([document], [TIPS], every), [packet.packet]);
      assert.deepEqual(
        new Set(packetsResting(packetsOf(w))([document], [DUES], every)),
        new Set([packet.packet, within.packet]),
      );
    },

  // canon:343836 — A write over a stale base is never silently applied
  "what a packet states is judged part by part, and of two versions made over one the second is refused": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await oneOfEach(w);
    const about = [{ question: one.question }];
    const first = await assembled(w, { project: TIPS, about });
    const long = "x".repeat(2001);
    const refusals: readonly (readonly [Partial<PacketAsked>, string, string?])[] = [
      [{ about: [] }, "packet_malformed", "about"],
      [{ about, challenged: [{ statement: wrote("It hid it."), findings: [] }] }, "packet_malformed", "challenged"],
      [{ about: [...about, ...about] }, "too_many", "about"],
      [{ about, reason: wrote(" ") }, "text_malformed", "reason"],
      [{ about, theories: [theory(long)] }, "text_malformed", "says"],
      [{ about: [{ question: "INQ-2026-aaaaaaaaaaaaaaaa" }] }, "question_unknown"],
      [{ about: [{ determination: "DETR-2026-aaaaaaaaaaaaaaaa" }] }, "determination_unknown"],
      [{ about, theories: [theory("A writ.", { norms: ["STD-2026-aaaaaaaaaaaaaaaa"] })] }, "norm_unknown"],
      [{ about, theories: [theory("A writ.", { proposal: "none" })] }, "proposal_unknown"],
      [{ about, action: "ACTN-2026-aaaaaaaaaaaaaaaa" }, "action_unknown"],
      [{ about, brief: { template: "none", version: 1 } }, "template_unknown"],
      [{ about, for: "defense", pressure: [{ pressure: "PRSR-2026-aaaaaaaaaaaaaaaa" }] }, "pressure_unknown"],
      [{ about, project: DUES }, "accepted"],
      [{ about, project: "PROJ-2026-dddddddddddddddd" }, "project_absent"],
      [{ about, packet: first.packet, seen: first.seen }, "packet_malformed", "project"],
      [{ about, packet: first.packet, seen: "2", project: TIPS }, "packet_moved"],
      [{ about, packet: null, seen: first.seen }, "arguments_malformed"],
    ];
    for (const [over, code, field] of refusals) {
      const answer = await w.ask("ann", assemblePacket, asking({ reason: wrote("Why."), ...over }));
      assert.equal(answer.ok ? "accepted" : answer.code, code, JSON.stringify(over).slice(0, 200));
      if (code.endsWith("_unknown")) assert.equal(!answer.ok && answer.items?.length, 1, `${code} names what it is of`);
      if (field !== undefined)
        assert.equal(!answer.ok && answer.facts?.find(({ name }) => name === "field")?.code, field);
    }
    assert.equal(await w.refused("bo", assemblePacket, asking({ project: DUES, about })), "not_a_participant");
    const both = await Promise.all(
      ["ann", "bo"].map((who) => w.refused(who, assemblePacket, next(first, { about, reason: wrote(`By ${who}.`) }))),
    );
    assert.deepEqual(both.sort(), ["accepted", "packet_moved"]);
    assert.equal((await w.done("ann", readPacket, { packet: first.packet, version: null })).versions, 2);
  },

  "what a version pins that was purged is left out and said to be, and whoever could see it still knows of the packet":
    async (state, env) => {
      const w = world(state, env);
      const question = await opened(w, "Who signed the lease?");
      const open = await assembled(w, { about: [{ question }] });
      const twice = await assembled(w, { about: [{ question }] });
      await w.done("ann", assemblePacket, next(twice, { about: [{ question }] }));
      await w.purge(question);
      const { packet } = await w.done("dee", readPacket, { packet: open.packet, version: 1 });
      assert.deepEqual([packet.moved, packet.holds?.gone, packet.holds?.matters], [true, true, []]);
      // Each version is asked by whose the thing was when that one was made: no act limits a question later, so the row
      // is written here.
      const { sql } = state.storage;
      const [pins] = w.keeps(COUNSEL_PACKETS_PACKAGE, twice.packet).filter((name) => name.endsWith("pin"));
      const was = JSON.stringify([DUES]);
      sql.exec(`UPDATE "${pins}" SET was = ? WHERE packet = ? AND version = 2`, was, twice.packet);
      for (const [who, code] of [
        ["dee", "packet_unknown"],
        ["cy", "accepted"],
      ] as const)
        assert.equal(await w.refused(who, readPacket, { packet: twice.packet, version: 1 }), code);
    },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:tytt9b — Everything prepared from an action resting on held findings says so
  "a finding held is known by its question: hidden it hides the packet that challenges it, and purged it is gone":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const about = [{ determination: one.determination }];
      const { finding: hidden, determination } = await hiddenFinding(w, one);
      const defense = (finding: string) => ({
        ...{ project: TIPS, for: "defense" as const, about },
        challenged: [
          { statement: wrote("The office hid it."), findings: [{ from: "held" as const, ...HELD, finding }] },
        ],
      });
      const kept = await assembled(w, defense(hidden));
      assert.equal(holdsOf(kept).challenged[0]?.findings.length, 1);
      assert.equal(await w.refused("bo", readPacket, { packet: kept.packet, version: 1 }), "packet_unknown");

      // Whoever sees all that a version pins reads it whole, and is told that something it must disclose is withheld.
      const told = "what_leaves_cannot_be_revoked";
      const file = { version: 1, credit: { level: "team" }, told } as const;
      const made = await assembled(w, { project: TIPS, about: [{ determination }] }, "bo");
      assert.equal(holdsOf(made).withheld, true);
      assert.equal(await w.refused("bo", exportPacket, { ...file, packet: made.packet }), "packet_withheld");
      const { packet: whole } = await w.done("ann", readPacket, { packet: made.packet, version: 1 });
      assert.equal(holdsOf(whole).withheld, false);
      assert.equal(await w.refused("ann", exportPacket, { ...file, packet: made.packet }), "accepted");

      const shown = await assembled(w, { ...defense(one.question), about: [] });
      const under = await assembled(w, { project: TIPS, about });
      await w.purge(one.question);
      for (const who of ["ann", "bo"]) {
        const { packet } = await w.done(who, readPacket, { packet: shown.packet, version: 1 });
        const { gone, withheld, challenged } = holdsOf(packet);
        assert.deepEqual([packet.moved, gone, withheld, challenged[0]?.findings], [true, true, false, []], who);
        const { packet: judged } = await w.done(who, readPacket, { packet: under.packet, version: 1 });
        assert.deepEqual([holdsOf(judged).gone, holdsOf(judged).discloses], [true, []]);
      }
    },

  // canon:m3nb22 — A count is a disclosure
  // canon:tnxf4b — The removal of cited material is never silent
  "a day moved by a document that is hidden from a member moves no packet for them": async (state, env) => {
    const w = world(state, env);
    renditionsOf(w);
    const one = await oneOfEach(w);
    const { packet } = await assembled(w, { project: TIPS, about: [{ determination: one.determination }] });
    const governed = async (says: string, day: string, limitedTo?: readonly [typeof DUES]) => {
      const { document } = await bring(w, says, limitedTo === undefined ? {} : { limitedTo });
      const asked = await opened(w, says);
      await cited(w, asked, { document, place: null }, { limited: limitedTo !== undefined });
      const [fact] = await w.done("ann", recordDatedFacts, {
        ...{ document, requestedBy: asked },
        facts: [
          {
            ...{ passage: { document, extent: paragraph(0) }, kind: "issued", method: "as printed", grade: "B" },
            value: { value: day, precision: "day", zone: "America/Halifax" },
          },
        ],
      });
      assert.ok(fact !== undefined);
      const attestation = { datedFact: fact.id, passage: null };
      const { attestations } = await w.done("ann", attest, { event: one.event, attestation });
      const last = attestations.at(-1)?.id ?? "";
      await w.done("ann", chooseGoverning, { event: one.event, attestation: last, reason: "It says so." });
      return document;
    };
    const movedFor = async (who: string, version = 1) =>
      (await w.done(who, readPacket, { packet, version })).packet.moved;
    await governed("It was done on 2 May 2026.", "2026-05-02", [DUES]);
    assert.deepEqual([await movedFor("bo"), await movedFor("ann")], [false, true]);
    // A version made while the hidden day governs is not said to have moved either, and one that all may see moves both.
    const { packet: first } = await w.done("ann", readPacket, { packet, version: 1 });
    const about = [{ determination: one.determination }];
    await w.done("ann", assemblePacket, next(first, { about }));
    assert.deepEqual([await movedFor("bo", 2), await movedFor("ann", 2)], [false, false]);
    const letter = await governed("It was done on 3 May 2026.", "2026-05-03");
    assert.deepEqual([await movedFor("bo"), await movedFor("ann", 2)], [true, true]);
    // That passage goes from the letter that gave the day: the page says so, and the file nothing.
    const note = await passageGone(w, letter);
    const { packet: older } = await w.done("bo", readPacket, { packet, version: 1 });
    assert.deepEqual(holdsOf(older).removed, [note]);
    const told = "what_leaves_cannot_be_revoked";
    const { text } = await w.done("bo", exportPacket, { packet, version: 1, credit: { level: "team" }, told });
    assert.doesNotMatch(text, /"removed"/);
  },

  // canon:m3nb22 — A count is a disclosure
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  "an outcome that comes to be another moves a packet, by its determination or a statement, for whoever may see it alone":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const { determination, question } = one;
      stateInCase(w, one);
      await papersOpened(w, one);
      const { action } = await w.done("ann", createAction, carrying(one, "records_request"));
      const matters = [
        { project: TIPS, about: [{ determination }] },
        { action: action.action, about: [{ question }] },
      ];
      const made = await Promise.all(matters.map((over) => assembled(w, over)));
      const movedFor = async (who: "ann" | "bo") => {
        const read = ({ packet }: { readonly packet: string }) => w.done(who, readPacket, { packet, version: 1 });
        return (await Promise.all(made.map(read))).map(({ packet }) => packet.moved);
      };
      assert.deepEqual(
        [await movedFor("ann"), await movedFor("bo")],
        [
          [false, false],
          [false, false],
        ],
      );
      await judgedAgain(w, one, "compliant");
      assert.deepEqual(
        [await movedFor("ann"), await movedFor("bo")],
        [
          [true, true],
          [true, true],
        ],
      );
      // Limited to a project that is not bo's, a paper counts here no more: how the norm reads is then kept from him.
      await limit(w, await voteShown(w, determination), [DUES]);
      assert.deepEqual(
        [await movedFor("ann"), await movedFor("bo")],
        [
          [true, true],
          [false, false],
        ],
      );
    },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
  "Civicsmith's own statement stands in a packet whole, on its page and in its file, and moves it when its words do":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w);
      const papers = await papersOpened(w, one);
      // A passage marked by a slip is an exhibit until the same is laid anew without it: then the exhibits are others
      // beneath the same words, which moves the packet, and one made since doesn't have it.
      const matters = [{ determination: one.determination }];
      const slip = await priceMarked(w, one, 3);
      const slipped = await assembled(w, { project: TIPS, about: matters });
      await priceMarked(w, one, null);
      const { packet: mended } = await w.done("bo", readPacket, { packet: slipped.packet, version: 1 });
      const made = await assembled(w, { project: TIPS, about: matters });
      const { packet } = made;
      const told = (shown: PacketShown) => {
        const [matter] = holdsOf(shown).matters;
        const says = matter !== undefined && "states" in matter ? matter.states[0]?.says : null;
        return [says, holdsOf(shown).exhibits.some(({ piece }) => piece.address === slip), shown.moved];
      };
      const [words] = told(made);
      assert.deepEqual([slipped, mended, made].map(told), [
        [words, true, false],
        [words, false, true],
        [words, false, false],
      ]);
      const read = async () => {
        const { packet: shown } = await w.done("bo", readPacket, { packet, version: 1 });
        const [matter] = holdsOf(shown).matters;
        assert.ok(matter !== undefined && "states" in matter);
        const exhibits = holdsOf(shown).exhibits.map(({ piece }) => piece.document);
        return { moved: shown.moved, states: matter.states, exhibits };
      };
      const { moved, states, exhibits } = await read();
      const says = states[0]?.says ?? "";
      // It waits for no case, says that it is Civicsmith's, and names the papers it was worked out from.
      assert.match(says, /^Civicsmith states what the evidence shows: .*was not followed\./s);
      const [stated] = states;
      assert.deepEqual([moved, stated?.norm, stated?.portion, stated?.why], [false, one.norm, null, null]);
      assert.ok(stated !== undefined && stated.from.length > 0 && stated.from.every((paper) => papers.includes(paper)));
      const credit = { level: "team" } as const;
      const file = { packet, version: 1, credit, told: "what_leaves_cannot_be_revoked" } as const;
      const { why: _why, ...outside } = stated;
      const [matter] = JSON.parse((await w.done("bo", exportPacket, file)).text).holds.matters;
      assert.deepEqual(matter.states, [outside]);
      // A paper laid for an answer alone is an exhibit with the rest, and the packet rests on it.
      const vote = await voteShown(w, one.determination);
      assert.ok(exhibits.includes(vote as never));
      const every = [...w.here.projects.keys()] as never;
      assert.ok(packetsResting(packetsOf(w))([vote], [DUES], every)?.includes(packet));
      // A blank of a briefing that it fills holds none of a member's words.
      stateInCase(w, one);
      const { action } = await w.done("ann", createAction, carrying(one, "records_request"));
      const { template, version } = await w.done("ann", writeTemplate, {
        of: { title: "For a lawyer", kind: "records_request", use: "brief", purpose: null, profiles: null },
        ...{ words: wrote("Please read this. {{statement}}"), notes: null, from: null, inUse: true },
      });
      const about = [{ question: one.question }];
      const briefed = await assembled(w, {
        ...{ action: action.action, about, counsel: LAWYER, brief: { template, version } },
      });
      const { brief } = holdsOf(briefed);
      assert.deepEqual(brief !== null && "blanks" in brief && brief.blanks.map(({ value }) => value), [says]);

      // It is worked out from other papers now, and gives the same outcome in other words. Until it is said who gave them
      // there is none, and what was an exhibit for it alone is none either.
      for (const outcome of ["compliant", "noncompliant"] as const) await judgedAgain(w, one, outcome);
      const without = await read();
      assert.deepEqual([without.states[0]?.says, without.exhibits.includes(vote as never)], [null, false]);
      await papersOpened(w, one);
      const later = await read();
      assert.match(later.states[0]?.says ?? "", /was not followed\./);
      assert.deepEqual([later.moved, later.states[0]?.says === says], [true, false]);
    },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:m3nb22 — A count is a disclosure
  "where there is no statement to give, the page says why and the file only that there is none, and one withheld keeps the file back":
    async (state, env) => {
      const w = world(state, env);
      const one = await oneOfEach(w, { outcome: "compliant" });
      const { packet } = await assembled(w, { project: TIPS, about: [{ determination: one.determination }] });
      const read = async (who: "ann" | "bo") => {
        const { packet: shown } = await w.done(who, readPacket, { packet, version: 1 });
        const [matter] = holdsOf(shown).matters;
        assert.ok(matter !== undefined && "states" in matter);
        return [matter.states.map(({ says, why }) => [says, why]), holdsOf(shown).withheld, shown.moved];
      };
      // Nobody has said yet who gave the papers.
      assert.deepEqual(await read("bo"), [[[null, "not_publishable"]], false, false]);
      const told = "what_leaves_cannot_be_revoked";
      const file = { packet, version: 1, credit: { level: "team" }, told } as const;
      const { text } = await w.done("bo", exportPacket, file);
      const none = { norm: one.norm, portion: null, says: null, from: [] };
      assert.deepEqual(JSON.parse(text).holds.matters[0].states, [none]);
      assert.doesNotMatch(text, /not_publishable/);
      await papersOpened(w, one);
      await limit(w, await voteShown(w, one.determination), [DUES]);
      assert.deepEqual(await read("bo"), [[[null, "withheld"]], true, false]);
      assert.equal(await w.refused("bo", exportPacket, file), "packet_withheld");
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  "a briefing is looked through with its blanks, its file says of none why it is empty, and one removed is gone":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const { office, question } = await oneOfEach(w);
      const action = await acting(w, { kind: "taxpayer_action", office });
      const { template, version } = await w.done("ann", writeTemplate, {
        of: { title: "For a lawyer", kind: "taxpayer_action", use: "brief", purpose: null, profiles: null },
        ...{
          words: wrote("Please read this, by {{laws}}. We ask for {{remedy}}."),
          notes: null,
          from: null,
          inUse: true,
        },
      });
      const made = { action, about: [{ question }], counsel: LAWYER, brief: { template, version } };
      const under = async (citation: string) => {
        const { seen } = (await w.done("ann", readAction, { action })).action;
        const laws = [{ level: "city", citation: wrote(citation), norm: null }] as const;
        await w.done("ann", changeWithReason, {
          ...{ action, seen, change: { set: "laws", laws } },
          reason: wrote("It binds the office."),
        });
      };
      await under("The charter the council violated");
      assert.deepEqual(await refusedFor(w, made), ["words_accuse", "action", "violated"]);
      await under("The charter, section 3");
      const { packet } = await assembled(w, made);
      const told = "what_leaves_cannot_be_revoked";
      const file = { packet, version: 1, credit: { level: "team" }, told } as const;
      assert.deepEqual(JSON.parse((await w.done("ann", exportPacket, file)).text).holds.brief.blanks, [
        { name: "laws", value: "The charter, section 3", from: [action] },
        { name: "remedy", value: null },
      ]);
      await under("The charter the council violated");
      assert.equal(await w.refused("ann", exportPacket, file), "words_accuse");
      const { versions } = await w.done("ann", readTemplate, { template });
      const words = versions[0]?.words;
      const act = words !== undefined && "act" in words ? words.act : "";
      w.here.hold = false;
      const ground = { ground: "unlawful_to_hold" } as const;
      await w.done("ann", expungeFromFilings, { what: [{ act }], ground, reason: "It may not be held." });
      const { packet: later } = await w.done("bo", readPacket, { packet, version: 1 });
      const { brief, gone } = holdsOf(later);
      assert.deepEqual([later.moved, gone, brief !== null && "template" in brief && brief.words], [true, true, null]);
    },

  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "the reason a packet is made for takes no mark of a machine's draft, and its briefing does": async (state, env) => {
    const w = world(state, env);
    const question = await opened(w, "Who signed the lease?", { project: TIPS });
    const marked = { words: "Please weigh this.", drafted: { draft: newDraftId(w.randomness), edited: true } };
    const about = [{ question }];
    assert.deepEqual(await refusedFor(w, { about, reason: marked as never }), ["arguments_malformed"]);
    assert.equal(await refusedFor(w, { about, brief: marked }), "accepted");
  },
});
