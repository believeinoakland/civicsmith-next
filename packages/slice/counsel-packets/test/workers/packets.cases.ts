import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { readBundle } from "@civicsmith/kernel-record";
import { changeAction } from "@civicsmith/slice-action";
import { readAction } from "@civicsmith/slice-action-dates";
import { markRecordedPressure, recordPressure } from "@civicsmith/slice-litigation-holds";
import { casesObject } from "@civicsmith/workers-test/cases";
import { bytesOf, DUES, id, TIPS } from "@civicsmith/world";
import { published } from "@civicsmith/world/editions";
import { bring } from "@civicsmith/world/intake-capture";
import { cited, concluded, opened } from "@civicsmith/world/slice-inquiry";
import { aboveOf } from "@civicsmith/world-actions";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import {
  actionOfPacket,
  assemblePacket,
  exportPacket,
  expungeFromPackets,
  type PacketAsked,
  packets,
  packetsResting,
  readPacket,
} from "../../contract.ts";
import { acting, asking, assembled, holdsOf, LAWYER, next, theory, wrote } from "./saying.ts";
import { packetsOf, world } from "./world.ts";

const EVERY = { action: null, project: null, after: null, limit: 50 };
export const Cases = casesObject({
  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  // canon:g4s4a6 — A counsel packet holds the facts, chronology, exhibits, norms and candidate theories, and never asserts a claim
  // canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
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
          assert.equal(await w.refused(who, assemblePacket, asking({ packet, seen: 2 })), "packet_unknown");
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
    const packet = await assembled(w, { project: TIPS, about: [{ determination: one.determination }] });
    aboveOf(w).opened.set(TIPS, "team");
    assert.equal(await w.refused("dee", readPacket, { packet: packet.packet, version: 1 }), "packet_unknown");
    assert.deepEqual((await w.done("dee", packets, EVERY)).items, []);
    const tips = w.here.projects.get(TIPS);
    assert.ok(tips !== undefined);
    tips.counsel = true;
    const told = "what_leaves_cannot_be_revoked";
    const file = { packet: packet.packet, version: 1, credit: { level: "team" }, told } as const;
    const { text, stamp } = await w.done("bo", exportPacket, file);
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
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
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
      assert.deepEqual(await w.done("bo", readPacket, { packet: packet.packet, version: 1 }), { packet, versions: 1 });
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
      [{ about, theories: [theory(long)] }, "text_malformed", "theory"],
      [{ about: [{ question: "INQ-2026-aaaaaaaaaaaaaaaa" }] }, "question_unknown"],
      [{ about: [{ determination: "DETR-2026-aaaaaaaaaaaaaaaa" }] }, "determination_unknown"],
      [{ about, theories: [theory("A writ.", { norms: ["STD-2026-aaaaaaaaaaaaaaaa"] })] }, "norm_unknown"],
      [{ about, theories: [theory("A writ.", { proposal: "none" })] }, "proposal_unknown"],
      [{ about, action: "ACTN-2026-aaaaaaaaaaaaaaaa" }, "action_unknown"],
      [{ about, brief: { template: "none", version: 1 } }, "template_unknown"],
      [{ about, for: "defense", pressure: [{ pressure: "PRSR-2026-aaaaaaaaaaaaaaaa" }] }, "pressure_unknown"],
      [{ about, project: DUES }, "accepted"],
      [{ about, project: "PROJ-2026-dddddddddddddddd" }, "project_absent"],
      [{ about, packet: first.packet, seen: 1 }, "packet_malformed", "project"],
      [{ about, packet: first.packet, seen: 2, project: TIPS }, "packet_moved"],
      [{ about, packet: null, seen: 1 }, "arguments_malformed"],
    ];
    for (const [over, code, field] of refusals) {
      const answer = await w.ask("ann", assemblePacket, asking({ reason: wrote("Why."), ...over }));
      assert.equal(answer.ok ? "accepted" : answer.code, code, JSON.stringify(over).slice(0, 200));
      if (field !== undefined)
        assert.equal(!answer.ok && answer.facts?.find(({ name }) => name === "field")?.value, field);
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
      await w.purge(question);
      const { packet } = await w.done("dee", readPacket, { packet: open.packet, version: 1 });
      assert.deepEqual([packet.moved, packet.holds?.gone, packet.holds?.matters], [true, true, []]);
    },
});
