// The review copy: its evidence as the member who drew it sees it, what is missing as each reader is told it, what is
// done as the record moves under it, and its file.
import assert from "node:assert/strict";
import { sha256 } from "@civicsmith/kernel-grammar";
import { rewordQuestion } from "@civicsmith/slice-inquiry";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "./both.ts";
import { HOUR, LEAVES, leftOut, MINE, MINUTE, onFinding, SECOND, says, TIPS, type World, world } from "./support.ts";

const missing = (check: Exclude<C.MissingCheck, "not_publishable">, given: Partial<C.Missing> = {}) => ({
  check,
  finding: null,
  leg: null,
  material: null,
  calculation: null,
  determination: null,
  outcome: null,
  axis: null,
  exclusion: null,
  contradiction: null,
  part: null,
  sentence: null,
  hour: null,
  ...(given as object),
});

/** Has a question reworded, which its feed tells of. */
const reword = async (w: World, question: string, words: string) => {
  const { seen } = await w.readQuestion(question);
  await w.done("ann", rewordQuestion, { question, seen, words, reason: "Plainer.", acknowledged: [], drafted: null });
};

export const Cases = casesObject({
  // canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
  // canon:zds795 — The statement of what was left out leads the review copy
  "a copy is marked as what it is, and holds the words with the evidence composed for whoever saved them": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await w.question("Was it voted on?");
    const draft = await w.start({ title: "The harbor lease" });
    await w.write(draft, {
      findings: [{ role: "relied_on", question }],
      account: [says("It was not.", { as: "fact", cites: [onFinding(question), { to: "level", level: "internet" }] })],
      left_out: leftOut("We left out the minutes.", "The minutes"),
    });
    const { copy, author, lastChange } = await w.copy(draft, "dee");
    assert.deepEqual([copy.is, copy.published, copy.signed, copy.edition], ["review_copy", false, false, "first"]);
    assert.deepEqual(copy.words.account, [
      { text: "It was not.", as: "fact", framed: false, cites: [{ to: "finding", finding: "f0" }, null] },
    ]);
    assert.deepEqual(copy.statement?.exclusions, [{ what: "The minutes", why: "We could not check it." }]);
    assert.equal(copy.words.statements.scope, null);
    assert.deepEqual(copy.evidence?.facts.findings, [{ key: "f0", role: "relied_on" }]);
    assert.ok(copy.evidence?.undrawn.includes("searched"));
    assert.deepEqual(
      [copy.missing, copy.absent, copy.unshown],
      [{ judged: "whole", missing: [], more: false }, [], []],
    );
    assert.deepEqual([author, lastChange.what, copy.changed], ["bo", "words", lastChange.at]);
    const [asked] = w.composing.asked.slice(-1);
    assert.deepEqual([asked?.by, asked?.draft.parts.findings.words?.[0]?.question], ["bo", question]);
    for (const who of ["cy", "eve"] as const)
      assert.equal(await w.refused(who, C.readReviewCopy, { project: TIPS, draft }), "draft_unknown");
    const answer = await w.atDoor("run", "read_review_copy", { project: TIPS, draft });
    assert.equal(answer.ok ? "" : answer.code, "class_refused");
  },

  // canon:fef1ad — The outside reviewer
  "every reader is shown what the member who last wrote or drew it could see, a finding hidden from them by role alone":
    async (state, env) => {
      const w = await world(state, env);
      const [open, hidden] = [await w.question("Was it leased?"), await w.question("Who tipped us?", MINE)];
      const draft = await w.start({}, "ann");
      const findings = [
        { role: "relied_on", question: open },
        { role: "supporting", question: hidden },
      ];
      await w.write(draft, { findings }, "ann");
      const link = await w.link(draft);
      assert.equal((await w.copy(draft, "bo")).copy.evidence?.facts.findings?.length, 2);
      w.composing.hidden.add(hidden);
      await w.done("bo", C.drawCopy, { project: TIPS, draft });
      for (const copy of [(await w.copy(draft, "ann")).copy, (await w.done("stranger", C.openReviewCopy, link)).copy]) {
        assert.deepEqual([copy.evidence?.facts.findings?.length, copy.absent], [1, ["supporting"]]);
        assert.equal(JSON.stringify(copy).includes(hidden), false);
      }
      const { lastChange, author } = await w.copy(draft, "bo");
      assert.deepEqual([lastChange.what, lastChange.by, author], ["evidence", { member: "bo" }, "ann"]);
    },

  // canon:ghfdbc — A finding is against an office by what Civicsmith states in it from the evidence, and no member is asked
  "a reader is handed where what is stated against an office stands in the evidence, and nothing while it holds none":
    async (state, env) => {
      const w = await world(state, env);
      const question = await w.question("Was it leased?");
      const draft = await w.start();
      // The office is called by its published numbers too, so the act has what it is told by, as every kept copy's does.
      const named = {
        kind: "other",
        days: null,
        office: { name: "the Port", numbers: [] },
        concerned: [],
        parties: [],
      };
      const told = { ...named, within: null, rows: [], settles: false };
      const act = { what: "the lease", named: told, office: "the Port", when: null, actedBy: [] };
      const rule = (is: string) => ({ binding: { answer: "binds" }, worked: { states: { is, compares: null } } });
      const rests = [{ from: "this_case", finding: "f0" }];
      w.composing.evidence = {
        determinations: [{ act, rests, norms: [], rules: [rule("followed"), rule("not_followed")] }],
      };
      await w.write(draft, { findings: [{ role: "relied_on", question }] });
      const link = await w.link(draft);
      const against = async () => (await w.done("stranger", C.openReviewCopy, link)).againstOffice;
      assert.deepEqual(await against(), [{ finding: "f0", at: { determination: 0, norm: 1 }, as: "had_to_follow" }]);
      w.composing.evidence = {};
      await w.write(draft, { findings: [{ role: "relied_on", question }], title: "Leases" });
      assert.deepEqual(await against(), []);
    },

  // canon:g13t55 — A review copy is taken from a draft, and the checks' refusals become its list of what is missing
  // canon:t404bk — A missing basis refuses publication before it starts, naming the person to the publisher only
  // canon:j08amc — A draft may carry a non-factual passage only labeled, and a published case only its author's opinion, marked as one
  "what is missing is told to whoever may know it, and to others that there is more": async (state, env) => {
    const w = await world(state, env);
    const lens = await w.scrutiny(TIPS);
    const [readers, members, owners] = [
      missing("no_relied_on_finding"),
      missing("chain_incomplete", { finding: "f0" }),
      missing("person_without_basis"),
    ];
    const unpublishable = {
      ...missing("no_findings" as never),
      check: "not_publishable",
      why: "material_unlawful",
    } as const;
    w.composing.missing = [
      { ...readers, told: "readers" },
      { ...members, told: "members" },
      { ...owners, told: "owners" },
      { ...missing("framing_carried", { part: "account", sentence: 2 }), told: "readers" },
      // Why the published record would refuse it is told to owners, whatever the composer says of it.
      { ...unpublishable, told: "readers" },
    ];
    const draft = await w.start();
    const account = [
      says("They hid it.", { as: "narrative" }),
      says("It matters.", { as: "commentary" }),
      says("They always do.", { framedBy: lens }),
      says("It was leased.", { as: "fact" }),
    ];
    await w.write(draft, { account });
    const own = [
      missing("not_factual", { part: "account", sentence: 0 }),
      missing("not_factual", { part: "account", sentence: 1 }),
      missing("framing_carried", { part: "account", sentence: 2 }),
    ];
    const told = async (who: "ann" | "bo") => (await w.copy(draft, who)).copy.missing;
    assert.deepEqual(await told("ann"), {
      judged: "whole",
      missing: [...own, readers, members, owners, unpublishable],
      more: false,
    });
    assert.deepEqual(await told("bo"), { judged: "whole", missing: [...own, readers, members], more: true });
    const outside = (await w.done("stranger", C.openReviewCopy, await w.link(draft))).copy;
    assert.deepEqual(outside.missing, { judged: "whole", missing: [...own, readers], more: true });
    assert.deepEqual(
      outside.words.account?.map(({ as, framed }) => [as, framed]),
      [
        ["narrative", false],
        ["commentary", false],
        ["opinion", true],
        ["fact", false],
      ],
    );
    // The file says what a reader outside is told, whoever saves it.
    const saved = await w.done("ann", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
    assert.deepEqual(saved.file.copy.missing, outside.missing);
    // While nothing is drawn only what is judged here is known, and nothing says that that is all.
    w.composing.ends = "not_composed";
    await w.done("bo", C.drawCopy, { project: TIPS, draft });
    assert.deepEqual(await told("ann"), { judged: "undetermined", missing: own, more: false });
  },

  "words that stand only within the evidence are said to be unshown while that is not drawn": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start();
    const people = [{ key: null, name: "Ana Ruiz", basis: "act", told: { is: "by_name" }, beside: null, cites: [] }];
    const disclosures = [{ says: "It is open.", of: { calculation: "CALC-1" } }];
    await w.write(draft, { people, disclosures });
    assert.deepEqual((await w.copy(draft)).copy.unshown, []);
    w.composing.evidence = { calculations: null };
    await w.done("bo", C.drawCopy, { project: TIPS, draft });
    assert.deepEqual((await w.copy(draft)).copy.unshown, ["disclosures"]);
    w.composing.ends = "not_composed";
    await w.done("bo", C.drawCopy, { project: TIPS, draft });
    const { copy } = await w.copy(draft);
    assert.deepEqual(copy.unshown, ["disclosures", "people"]);
    assert.equal(JSON.stringify(copy).includes("Ana Ruiz"), false);
  },

  // canon:0wm9wa — A person materially involved in what a work product documents is told of in it, by name or by title as its owners choose
  "a name kept inside stands in no words that leave, by whichever name the record has, and a member still sees them":
    async (state, env) => {
      const w = await world(state, env);
      const draft = await w.start({ title: "What Tom Davis signed" });
      const told = { is: "by_title", title: "the head of the department" } as const;
      const people = [{ key: null, name: "Tom Davis", told, basis: "act", beside: null, cites: [] }];
      await w.write(draft, { people, area: "Work that THOMAS DAVIS approved" });
      const { copy } = await w.copy(draft);
      assert.deepEqual(
        [copy.words.title, copy.words.area],
        ["What Tom Davis signed", "Work that THOMAS DAVIS approved"],
      );
      assert.deepEqual(
        copy.covered.map(({ part, why }) => [part, why]),
        [
          ["title", "name_inside"],
          ["area", "name_inside"],
        ],
      );
      const saved = await w.done("ann", C.exportReviewCopy, { project: TIPS, draft, credit: null, told: LEAVES });
      const { title, area } = saved.file.copy.words;
      assert.deepEqual([title, area], [`What ${C.COVER_MARK} signed`, `Work that ${C.COVER_MARK} approved`]);
    },

  // canon:18rb1g — The marker that says a piece of work is complete is written last
  // canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
  "evidence is kept only if no other act came meanwhile, and one that fails leaves none": async (state, env) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    let free = (): void => undefined;
    w.composing.wait = new Promise((resolve) => {
      free = resolve;
    });
    const slow = w.done("dee", C.writeDraft, { project: TIPS, draft, parts: await w.puts(draft, { title: "Dee's" }) });
    while (w.composing.asked.at(-1)?.by !== "dee") await Promise.resolve();
    // Between the words and what is composed for them, nothing of the earlier evidence stands.
    assert.deepEqual((await w.copy(draft)).copy.drawn, { drawn: false, why: "not_drawn" });
    w.composing.wait = null;
    const fast = await w.write(draft, { title: "Bo's" });
    free();
    assert.deepEqual([fast.drawn, (await slow).drawn], [true, false]);
    const { copy, lastChange } = await w.copy(draft);
    assert.deepEqual([copy.words.title, copy.drawn.drawn, lastChange.by], ["Bo's", true, { member: "bo" }]);
    for (const ends of ["not_composed", "throws", "composed_too_large"] as const) {
      w.composing.ends = ends;
      const wrote = await w.write(draft, { area: `Port, ${ends}` });
      assert.equal(wrote.drawn, false, ends);
      const why = ends === "composed_too_large" ? "too_large" : "not_drawn";
      const { copy: bare } = await w.copy(draft);
      assert.deepEqual([bare.drawn, bare.evidence], [{ drawn: false, why }, null]);
      assert.equal(bare.words.area, `Port, ${ends}`);
    }
    delete w.composing.ends;
    // Nor is one kept that is larger than a case document may be, though the composer lets it by.
    w.composing.evidence = { area: "x".repeat(9 * 1024 * 1024) } as never;
    assert.equal((await w.done("bo", C.drawCopy, { project: TIPS, draft })).drawn, false);
    assert.deepEqual((await w.copy(draft)).copy.drawn, { drawn: false, why: "too_large" });
    // One of several megabytes is kept and read back whole, wherever it is cut.
    const large = "a😀".repeat(900_000);
    w.composing.evidence = { risk: large };
    assert.equal((await w.done("bo", C.drawCopy, { project: TIPS, draft })).drawn, true);
    assert.equal((await w.copy(draft)).copy.evidence?.facts.risk as unknown, large);
  },

  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  "evidence that may no longer be shown is shown to nobody at once, and is cleared as a document goes": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    const link = await w.link(draft);
    await w.settle();
    assert.equal(await w.settle(), false);
    const drawn = async () => (await w.done("stranger", C.openReviewCopy, link)).copy;
    for (const stands of ["throws", false] as const) {
      w.composing.stands = stands;
      const { drawn: standing, evidence, missing: left } = await drawn();
      assert.deepEqual(
        [standing, evidence, left.judged],
        [{ drawn: false, why: "no_longer_shown" }, null, "undetermined"],
      );
    }
    const [told] = await w.items();
    assert.deepEqual(
      [told?.summary.code, told?.addressed, told?.raised],
      [
        "evidence_no_longer_shown",
        [
          { to: "member", member: "bo" },
          { to: "owners", project: TIPS },
        ],
        { at: null, why: "evidence_no_longer_shown" },
      ],
    );
    assert.deepEqual(typeof told?.door === "object" && told.door?.map((one) => String(one.op.name)), [
      "draw_review_copy",
    ]);
    // A document that goes wakes the consumer, which keeps what can't be told and clears what is known not to stand.
    w.composing.stands = "throws";
    await w.expungeDocument("A letter nobody may hold.\n");
    assert.equal(await w.settle(), true);
    assert.equal(await w.settle(), false);
    w.composing.stands = true;
    assert.equal((await drawn()).drawn.drawn, true);
    assert.deepEqual(await w.items(), []);
    w.composing.stands = false;
    await w.expungeDocument("Another letter nobody may hold.\n");
    await w.settle();
    w.composing.stands = true;
    assert.deepEqual((await drawn()).drawn, { drawn: false, why: "no_longer_shown" });
    assert.ok((await w.items())[0]?.raised.at !== null);
    assert.equal((await w.done("bo", C.drawCopy, { project: TIPS, draft })).drawn, true);
    assert.equal((await drawn()).drawn.drawn, true);
    assert.deepEqual(await w.items(), []);
  },

  // canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
  // canon:6vd4ys — The instance recovers from the loss of any signal by state, never by signal
  "evidence that could not be judged as a document went is asked about again, and cleared once it can be": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    await w.start({ title: "The lease" });
    await w.settle();
    const kept = () =>
      state.storage.sql.exec("SELECT count(*) AS n FROM project__slice_review_copies__drawn_words").one().n;
    w.composing.stands = "throws";
    await w.expungeDocument("A letter nobody may hold.\n");
    assert.equal(await w.settle(), true);
    for (let hours = 0; hours < 2; hours += 1) {
      // Until the hour is over it asks nothing, and wants no wake before then.
      assert.equal(await w.settle(), false);
      assert.equal(kept(), 1);
      w.clock.advance(HOUR);
      assert.ok(Number(w.alarm()) <= w.clock.now());
      assert.equal(await w.settle(), true);
    }
    w.composing.stands = false;
    w.clock.advance(HOUR);
    assert.equal(await w.settle(), true);
    assert.equal(kept(), 0);
    w.clock.advance(HOUR);
    assert.equal(await w.settle(), false);
  },

  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  "a finding whose question changed since the evidence began to be composed is named, until it is drawn again": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const [lease, vote] = [await w.question("Was it leased?"), await w.question("Was it voted on?")];
    const other = await w.question("Who signed it?");
    const draft = await w.start();
    // Changed before the drawing: it is in what is drawn.
    await reword(w, lease, "Was the harbor leased?");
    const findings = [lease, vote].map((question) => ({ role: "relied_on", question }));
    let free = (): void => undefined;
    w.composing.wait = new Promise((resolve) => {
      free = resolve;
    });
    const drawing = w.write(draft, { findings });
    while (w.composing.asked.at(-1)?.draft.parts.findings.words?.length !== 2) await Promise.resolve();
    // Changed while it is composed: it may not be.
    await reword(w, vote, "Was the lease voted on?");
    free();
    await drawing;
    w.composing.wait = null;
    const link = await w.link(draft);
    await w.settle();
    const moved = async () => {
      const { drawn } = (await w.done("stranger", C.openReviewCopy, link)).copy;
      return drawn.drawn ? drawn.moved : drawn.why;
    };
    assert.deepEqual(await moved(), ["f1"]);
    await reword(w, other, "Who signed the lease?");
    await reword(w, lease, "Did they lease the harbor?");
    const { lastChange } = await w.copy(draft);
    assert.equal(await w.settle(), true);
    assert.equal(await w.settle(), false);
    assert.deepEqual(await moved(), ["f0", "f1"]);
    assert.deepEqual((await w.copy(draft)).lastChange, lastChange);
    const [told] = await w.items("bo");
    assert.deepEqual(
      [told?.summary, told?.kind.class],
      [{ code: "findings_changed", values: { findings: 2 } }, "to_do"],
    );
    assert.ok(told?.raised.at !== null);
    assert.deepEqual(await w.items("cy"), []);
    await w.done("bo", C.drawCopy, { project: TIPS, draft });
    assert.deepEqual([await moved(), await w.items()], [[], []]);
    // With no live link nobody is told, though the copy says so to its members.
    await reword(w, lease, "Did they lease it?");
    await w.settle();
    assert.equal((await w.items()).length, 1);
    await w.done("ann", C.revokeReview, { project: TIPS, grant: link.grant });
    assert.deepEqual(await w.items(), []);
    assert.deepEqual((await w.copy(draft)).copy.drawn.drawn && (await w.copy(draft)).copy.drawn, {
      drawn: true,
      at: (await w.copy(draft)).copy.changed,
      moved: ["f0"],
    });
  },

  // canon:5fbtte — Only a member may export a review copy to a file, stamped on every page, without the recipients or their comments
  // canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  "a member saves the copy as a file, stamped over exactly its text, with nobody's name but as they chose": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The harbor lease" });
    w.composing.evidence = { stakes: { team: null, matter: { says: "We sail there.", since: "2026-11-02" } } };
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const link = await w.link(draft);
    await w.record(await w.send(link, { is: "comment", on: null, text: "The date is wrong." }));
    const at = { project: TIPS, draft, credit: null, told: LEAVES };
    const { file, text, stamp } = await w.done("bo", C.exportReviewCopy, at);
    assert.deepEqual(JSON.parse(text), file);
    assert.deepEqual([file.format, file.leftOut], ["civicsmith-review-copy/2", "readers_and_what_was_said"]);
    assert.deepEqual(file.copy, (await w.done("stranger", C.openReviewCopy, link)).copy);
    for (const word of ["Rosa Lind", "The date is wrong", link.grant, '"bo"']) assert.equal(text.includes(word), false);
    assert.deepEqual([stamp.sha256, stamp.bytes], [sha256(text), new TextEncoder().encode(text).length]);
    assert.deepEqual([stamp.date, stamp.author], [file.copy.changed, { level: "team" }]);
    assert.deepEqual(stamp.bar, { capture: "B", connection: "C" });
    assert.deepEqual(stamp.matterStake, { says: "We sail there.", since: "2026-11-02T00:00:00Z" });

    const author = async (who: "bo" | "dee", credit: "name" | "cover" | "project") =>
      (await w.done(who, C.exportReviewCopy, { ...at, credit })).stamp.author;
    assert.deepEqual(await author("bo", "name"), { level: "name", name: "bo" });
    assert.deepEqual(await author("bo", "cover"), { level: "cover", name: "Heron" });
    assert.deepEqual(await author("bo", "project"), { level: "project" });
    delete w.here.covers.bo;
    assert.equal(await w.refused("bo", C.exportReviewCopy, { ...at, credit: "cover" }), "cover_absent");
    assert.equal(await w.refused("dee", C.exportReviewCopy, { ...at, credit: "name" }), "credit_not_yours");
    assert.equal(await w.refused("dee", C.exportReviewCopy, at), "accepted");
    assert.equal(await w.refused("cy", C.exportReviewCopy, at), "draft_unknown");
    // Nobody gets the file without stating that they were told what leaves can't be called back.
    const { told: _told, ...untold } = at;
    const door = await w.atDoor("bo", "export_review_copy", untold);
    assert.equal(door.ok ? "" : door.code, "arguments_malformed");
    // It says what an editor must see drawn first.
    const undrawn = (...facts: readonly object[]) => ({ ok: false, code: "copy_not_drawn", facts });
    for (const part of ["bar", "stakes"]) {
      w.composing.evidence = { [part]: null };
      await w.done("bo", C.drawCopy, { project: TIPS, draft });
      assert.deepEqual(await w.ask("bo", C.exportReviewCopy, at), undrawn({ name: "undrawn", code: part }));
    }
    w.composing.stands = false;
    assert.deepEqual(await w.ask("bo", C.exportReviewCopy, at), undrawn({ name: "why", code: "no_longer_shown" }));
  },

  // canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
  "a counsel matter's draft is neither shared nor saved, and a link made before it was one opens nothing": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    const link = await w.link(draft);
    w.here.counsel.add(TIPS);
    const granting = { project: TIPS, draft, recipient: "Rosa Lind", lastDay: null };
    assert.equal(await w.refused("ann", C.grantReview, granting), "counsel_matter");
    const saving = { project: TIPS, draft, credit: null, told: LEAVES };
    assert.equal(await w.refused("ann", C.exportReviewCopy, saving), "counsel_matter");
    assert.equal(await w.refused("stranger", C.openReviewCopy, link), "link_unknown");
    assert.equal((await w.copy(draft)).copy.words.title, "The lease");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  "a draft whose evidence states a document rests on it outside its own project, while that evidence stands": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const states = await w.start();
    await w.start();
    w.composing.evidence = { materials: [{ document: "INFO-1" }] };
    await w.done("bo", C.drawCopy, { project: TIPS, draft: states });
    const resting = C.copiesResting(w.reviewCopies);
    const outside = () => resting(["INFO-1" as never], [MINE], [MINE, TIPS]);
    assert.deepEqual(outside(), [states]);
    assert.deepEqual(resting(["INFO-1" as never], [TIPS], [MINE, TIPS]), []);
    assert.deepEqual(resting(["INFO-2" as never], [], [MINE, TIPS]), []);
    w.composing.evidence = { materials: [] };
    await w.done("bo", C.drawCopy, { project: TIPS, draft: states });
    assert.deepEqual(outside(), []);
  },

  "the copy's date is that of its last change of any kind, and its author is whoever last wrote": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const draft = await w.start({ title: "The lease" });
    await w.write(draft, { left_out: leftOut("We left out the minutes.") });
    const link = await w.link(draft);
    const last = async () => {
      w.clock.advance(MINUTE);
      const { lastChange, copy, author } = await w.copy(draft);
      assert.equal(copy.changed, lastChange.at);
      return [lastChange.what, lastChange.by, author];
    };
    const statement = (await w.shown(draft)).parts.left_out.stamp;
    await w.done("dee", C.commentOnDraft, { project: TIPS, draft, on: null, text: "The date is wrong." });
    assert.deepEqual(await last(), ["comment", { member: "dee" }, "bo"]);
    const sent = await w.send(link, { is: "acknowledgment", statement, words: "I read it." });
    // What waits in the inbox moves nothing.
    assert.deepEqual(await last(), ["comment", { member: "dee" }, "bo"]);
    await w.record(sent, "dee");
    assert.deepEqual(await last(), ["acknowledgment", { recipient: "Rosa Lind", recordedBy: "dee" }, "bo"]);
    await w.done("dee", C.drawCopy, { project: TIPS, draft });
    assert.deepEqual(await last(), ["evidence", { member: "dee" }, "bo"]);
    w.clock.advance(HOUR + SECOND);
    await w.write(draft, { area: "Port" }, "dee");
    assert.deepEqual(await last(), ["words", { member: "dee" }, "dee"]);
  },
});
