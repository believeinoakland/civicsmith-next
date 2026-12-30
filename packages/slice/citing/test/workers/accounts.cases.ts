// Accounts of the support: a version written, moved, hidden, listed and compared, one the assistant suggests, and one
// accepted for a package above, over the real packages beneath.
import assert from "node:assert/strict";
import { transact } from "@civicsmith/kernel-store";
import { setQuestionAside } from "@civicsmith/slice-inquiry";
import { actsHeld } from "@civicsmith/slice-question-keeping";
import { questionHistory } from "@civicsmith/slice-question-reading";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  acceptOwnVersion,
  acceptSuggestedForTeam,
  acceptSuggestedVersion,
  askForVersions,
  compareVersionsOf,
  expungeFromQuestion,
  groupLegs,
  hideVersion,
  moveVersion,
  narrowLeg,
  openSuggestedVersions,
  readVersion,
  sayWhetherAgainst,
  setAsideSuggestedVersion,
  suggestedAgainst,
  suggestionsAgainst,
  suggestVersion,
  undecidedAgainst,
  versionStanding,
  versionsOf,
  withdrawLeg,
  writeVersion,
} from "../../contract.ts";
import { SAID_AGAINST, SUGGESTED, TO_INTERPRET } from "../../src/tables.ts";
import { asked, cited, paragraph, proposed, REASON, type World, writing } from "./support.ts";
import { MINE, TIPS, value, world } from "./world.ts";

const LETTER = "The port paid Harbor Freight twice.\n\nHarbor Freight sent one invoice.\n\nNobody asked why.";
const SECRET = "Told in confidence.\n\nThe port was billed twice.";

const set = (label: string, legs: readonly string[]) => ({ label, legs, statement: null, drafted: null });
const held = async (w: World, question: string, name: string) => {
  const version = (await w.read(question)).versions.find((one) => one.name === name);
  return version ?? assert.fail(`the question has no version ${name}`);
};
const move = (question: string, version: string, to: "considering" | "accepted" | "rejected") => ({
  question,
  version,
  to,
  reason: to === "rejected" ? REASON : null,
});

export const Cases = casesObject({
  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  // canon:tkrc1g — A version is frozen once written, and editing makes a new version
  // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
  "a version is written from the legs a member takes, and one that groups them otherwise says why": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const [one, two, three] = [
      await cited(w, question, { document, place: paragraph(0) }, { note: "It says twice." }),
      await cited(w, question, { document, place: paragraph(1) }, {}, "bo"),
      await cited(w, question, { document, place: paragraph(2) }),
    ];
    const { seen } = await w.read(question);
    await w.done("ann", groupLegs, { question, seen, grounds: [set("a", [one, two])], reason: null });
    const plain = await writing(w, question, "Plain", [one, two, three], { grounds: [set("a", [one, two])] });
    for (const [given, code] of [
      [{ name: "a/b" }, "version_name_refused, version a/b"],
      [{ description: " " }, "text_malformed, field description"],
      [{ legs: [] }, "version_legless"],
      [{ legs: ["nothing"], grounds: [] }, "leg_unknown, leg nothing"],
      [{ derivedFrom: "Other" }, "version_unknown"],
      [{ grounds: [] }, "regrouping_unexplained"],
    ] as const)
      assert.equal(await w.refused("bo", writeVersion, { ...plain, ...given }), code);
    const { version } = await w.done("bo", writeVersion, plain);
    const { regrouped, state: stands, by, legLeftBehind, digest } = version;
    assert.deepEqual(
      [regrouped, stands, by, legLeftBehind],
      [null, "considering", { by: "member", member: "bo" }, false],
    );
    assert.equal(await w.refused("bo", writeVersion, plain), "question_moved");
    const again = await writing(w, question, "Plain", [one]);
    assert.equal(await w.refused("bo", writeVersion, again), "version_name_refused, version Plain");

    const first = await held(w, question, "Plain");
    assert.equal(first.digest, digest);
    assert.deepEqual(
      first.legs.map((leg) => [leg.leg, leg.ground, leg.note, leg.by]),
      [
        [one, "a", "It says twice.", { by: "member", member: "ann" }],
        [two, "a", null, { by: "member", member: "bo" }],
        [three, null, null, { by: "member", member: "ann" }],
      ],
      "each comes as it stands there",
    );
    assert.equal(first.grounds[0]?.assertedBy, "ann", "a set taken whole stays whoever's it is");

    const smaller = await writing(w, question, "Smaller", [one, three], {
      derivedFrom: "Plain",
      grounds: [set("a", [one])],
    });
    await w.done("bo", writeVersion, smaller);
    assert.equal((await held(w, question, "Smaller")).grounds[0]?.assertedBy, "bo", "the smaller set is their word");
    const apart = { derivedFrom: "Plain", grounds: [], regroupedWhy: "Neither is enough." };
    await w.done("bo", writeVersion, await writing(w, question, "Apart", [one, two], apart));
    assert.deepEqual(((r) => [r?.by, r?.why])((await held(w, question, "Apart")).regrouped), [
      "bo",
      "Neither is enough.",
    ]);

    await w.done("ann", withdrawLeg, { question, leg: three, reason: REASON });
    assert.equal((await held(w, question, "Plain")).digest, digest, "it stands as it was written");

    // canon:e0bzrd — A bias statement applied to a leg or conclusion is recorded with it
    const { live, at } = await w.read(question);
    const statement = { set: "BIAS-2026-aaaaaaaaaaaaaaaa", statement: "s-1" } as never;
    const under = { project: null, fingerprint: "f".repeat(64) as never, by: "ann" as never, at };
    const applied = [{ statement, effect: { did: "excluded" } as const, ...under }];
    const legs = live.legs.map((leg) => ({ ...leg, applied }));
    await w.write(question, { live: { ...live, legs } }, "statement_applied");
    await w.done("ann", writeVersion, await writing(w, question, "Weighed", [one], { grounds: [set("a", [one])] }));
    assert.deepEqual((await held(w, question, "Weighed")).legs[0]?.applied, applied, "a statement goes along");
  },

  // canon:crekvg — Clearing a hunch means the case still holds without it
  // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
  "a version older than a hunch is accepted by nobody, and one written from it has it as a hunch": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const rests = { document, place: paragraph(0) };
    const leg = await cited(w, question, rests);
    await w.done("ann", writeVersion, await writing(w, question, "Older", [leg]));
    await w.done("ann", withdrawLeg, { question, leg, reason: REASON });
    await cited(w, question, rests, { hunch: true });

    const accept = move(question, "Older", "accepted");
    assert.equal(await w.refused("bo", moveVersion, accept), `hunch_uncleared, leg ${leg}`);
    const ann = await w.as("ann");
    const own = acceptOwnVersion(w.citing, null, ann, question as never, "Older", false);
    assert.equal(own.ok ? "accepted" : own.code, "hunch_uncleared");
    assert.equal(value(versionStanding(w.citing, ann, question as never, "Older")).unmarkedHunch, true);
    await w.done("bo", moveVersion, move(question, "Older", "rejected"));
    await w.done("bo", moveVersion, move(question, "Older", "considering"));

    const { version } = await w.done(
      "bo",
      writeVersion,
      await writing(w, question, "Newer", [leg], { derivedFrom: "Older" }),
    );
    assert.equal(version.legLeftBehind, false);
    assert.equal((await held(w, question, "Newer")).legs[0]?.hunch, true);
    assert.equal(await w.refused("bo", moveVersion, move(question, "Newer", "accepted")), "accepted");
  },

  // canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
  // canon:1zq178 — A retired object is not citable by any path
  "a version is moved as often as members judge, and one that comes back is judged as cited now": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const question = await asked(w, "Was the port billed once?");
    const beneath = await asked(w, "Who sent the invoice?");
    const leg = await cited(w, question, { target: { kind: "inquiry", inquiry: beneath } });
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    assert.equal(await w.refused("bo", moveVersion, move(question, "One", "considering")), "version_unmoved");
    const unsaid = { ...move(question, "One", "rejected"), reason: null };
    assert.equal(await w.refused("bo", moveVersion, unsaid), "text_malformed, field reason");
    assert.equal(await w.refused("ai", moveVersion, move(question, "One", "accepted")), "assistant_fenced");
    await w.done("bo", moveVersion, move(question, "One", "accepted"));
    const { version } = await w.done("ann", moveVersion, move(question, "One", "rejected"));
    assert.deepEqual([version.state, version.moved?.by, version.moved?.reason], ["rejected", "ann", REASON]);

    await w.done("ann", withdrawLeg, { question, leg, reason: REASON });
    await w.done("ann", setQuestionAside, {
      question: beneath,
      seen: (await w.read(beneath)).seen,
      to: "dismissed",
      reason: REASON,
    });
    assert.equal(
      await w.refused("bo", moveVersion, move(question, "One", "considering")),
      `target_retired, leg ${leg}`,
    );
  },

  // canon:0rkcjg — A basis may hold several versions, each a complete alternative account
  // canon:m3nb22 — A count is a disclosure
  "versions are listed newest first, page by page, and hiding one changes nothing it says": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(0) });
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    const rests = { document, place: paragraph(1) };
    const legs = [{ rests, role: "supports", note: null, limited: false } as const];
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, legs));
    await w.done("ann", writeVersion, await writing(w, question, "Two", [leg]));
    await w.done("bo", hideVersion, { question, version: "Two", hidden: true });
    assert.equal(await w.refused("bo", hideVersion, { question, version: "Two", hidden: true }), "version_unmoved");

    const first = await w.done("bo", versionsOf, { question, after: null, limit: 2 });
    assert.deepEqual(
      first.items.map(({ name, state: stands, hidden, suggested }) => [name, stands, hidden, suggested?.proposal]),
      [
        ["Two", "considering", true, undefined],
        ["One invoice", "suggested", false, proposal],
      ],
    );
    const rest = await w.done("bo", versionsOf, { question, after: first.next, limit: 2 });
    assert.deepEqual([rest.items.map(({ name }) => name), rest.next], [["One"], null]);
    assert.equal(await w.refused("bo", versionsOf, { question, after: "nothing", limit: 2 }), "position_malformed");
  },

  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "what a member may not see of a version is told as withheld, and by nothing else": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const secret = await w.document(SECRET, { limitedTo: [MINE] });
    const question = await asked(w, "Was the port billed once?");
    const one = await cited(w, question, { document, place: paragraph(0) });
    const hidden = await cited(w, question, { document: secret, place: paragraph(1) }, { limited: true });
    const all = await writing(w, question, "All", [one, hidden], { grounds: [set("a", [one]), set("b", [hidden])] });
    assert.equal(await w.refused("ann", writeVersion, all), `target_limited, leg ${hidden}`);
    await w.done("ann", writeVersion, { ...all, limited: true });
    const two = await cited(w, question, { document, place: paragraph(1) });

    // Bob takes all he sees; that something was left behind is told to everybody.
    const sees = await writing(w, question, "Seen", [one], { derivedFrom: "All", grounds: [set("a", [one])] }, "bo");
    const { version } = await w.done("bo", writeVersion, sees);
    assert.equal(version.legLeftBehind, true);
    const compared = { question, first: "All", second: null };
    const forBo = await w.done("bo", compareVersionsOf, compared);
    const forAnn = await w.done("ann", compareVersionsOf, compared);
    assert.deepEqual(
      [forBo, forAnn].map(({ fields, onlyFirst, onlySecond, moved, withheld }) => ({
        ...{ fields, onlyFirst, onlySecond, moved, withheld },
      })),
      [
        { fields: ["grounds"], onlyFirst: [], onlySecond: [two], moved: [one], withheld: true },
        { fields: ["grounds"], onlyFirst: [], onlySecond: [two], moved: [one, hidden], withheld: false },
      ],
    );
    const { basis } = await w.done("bo", readVersion, { question, version: "All" });
    assert.deepEqual(
      [basis.legs.map(({ leg }) => leg), basis.grounds.map(({ label }) => label), basis.withheld],
      [[one], ["a"], true],
    );
    const standing = value(versionStanding(w.citing, await w.as("bo"), question as never, "All"));
    assert.deepEqual([standing.legs, standing.withheld, standing.legLeftBehind], [1, true, false]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:w82k0g — A machine-proposed row is part of a finding only when a member cites it
  // canon:g2e3qw — A machine authors no division, no grouping and no leg role
  "an account suggested is no part of the question until a member takes it up, as it is or as their own": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const { request } = await w.done("bo", askForVersions, { question });
    assert.deepEqual(
      w.requests.map((one) => [one.id, one.subject]),
      [[request, question]],
    );
    const at = (para: number, note: string | null = null) =>
      ({ rests: { document, place: paragraph(para) }, role: "supports", note, limited: false }) as const;
    await cited(w, question, { document, place: paragraph(0) }, { hunch: true });
    const { seen } = await w.read(question);
    const twice = proposed(question, [at(1), at(1)]);
    assert.equal(await w.refused("ai", suggestVersion, twice), "leg_held, place 1");
    assert.equal(await w.refused("ai", suggestVersion, proposed(question, [])), "version_legless");
    const suggested = { ...proposed(question, [at(0, "It says twice."), at(1)]), request: request as never };
    const { proposal } = await w.done("ai", suggestVersion, suggested);
    assert.ok(proposal !== null);
    const { proposal: other } = await w.done("ai", suggestVersion, proposed(question, [at(1, "One was sent.")]));
    assert.ok(other !== null);
    assert.equal((await w.read(question)).seen, seen, "nothing of the question changed");
    const open = async (of: string | null) => {
      const found = await w.done("bo", openSuggestedVersions, { question: null, request: of, after: null, limit: 10 });
      return found.map(({ id, by, machine }) => [id, by, machine]);
    };
    assert.deepEqual(await open(request), [[proposal, "ai-1", true]]);
    const [earlier, later] = [proposal, other].sort();
    assert.deepEqual(await open(null), [
      [earlier, "ai-1", true],
      [later, "ai-1", true],
    ]);
    const after = async () =>
      (
        await w.done("bo", openSuggestedVersions, { question: null, request: null, after: earlier ?? null, limit: 10 })
      ).map(({ id }) => id);
    assert.deepEqual(await after(), [later]);
    const { basis, by } = await w.done("bo", readVersion, { question, version: proposal });
    assert.deepEqual([by, basis.legs.map((leg) => leg.hunch)], [{ by: "machine" }, [true, false]]);
    assert.equal(await w.refused("bo", moveVersion, move(question, proposal, "accepted")), "version_undecided");

    const rows = w.rows(TO_INTERPRET).length;
    const asIs = { proposal, taken: { uptake: "as_proposed" } } as const;
    assert.equal(await w.refused("ai", acceptSuggestedVersion, asIs), "assistant_fenced");
    assert.equal(await w.refused("bo", acceptSuggestedForTeam, { ...asIs, reason: REASON }), "not_limited");
    const taken = await w.done("bo", acceptSuggestedVersion, asIs);
    const { state: stands, moved, suggested: from, drafted } = taken.version;
    assert.deepEqual(
      [stands, moved?.by, from?.proposal, from?.run, from?.uptake, drafted?.edited],
      ["accepted", "bo", proposal, "RUN-1", "as_proposed", false],
    );
    assert.deepEqual(taken.version.by, { by: "machine" });
    const { legs, grounds } = await held(w, question, "One invoice");
    assert.deepEqual(
      legs.map((leg) => [leg.by, leg.hunch, leg.ground, leg.note, leg.drafted?.edited]),
      [
        [{ by: "machine" }, true, null, "It says twice.", false],
        [{ by: "machine" }, false, null, null, undefined],
      ],
    );
    assert.deepEqual(grounds, []);
    assert.equal(w.rows(TO_INTERPRET).length, rows + 1, "what is cited is owed to be interpreted");
    assert.equal(await w.refused("bo", acceptSuggestedVersion, asIs), "suggestion_unknown");

    // The same name can't be had twice, so it is taken up edited, and is the member's.
    assert.equal(
      await w.refused("bo", acceptSuggestedVersion, { ...asIs, proposal: other }),
      "version_name_refused, version One invoice",
    );
    const content = {
      ...proposed(question, [at(1, "Only one was sent."), at(2, "Nobody did.")], { name: "Edited" }).proposal,
      derivedFrom: "One invoice",
    };
    const edited = await w.done("bo", acceptSuggestedVersion, {
      proposal: other,
      taken: { uptake: "edited", content },
    });
    assert.deepEqual(
      [edited.version.by, edited.version.suggested?.uptake, edited.version.drafted?.edited],
      [{ by: "member", member: "bo" }, "edited", false],
    );
    assert.deepEqual(
      (await held(w, question, "Edited")).legs.map((leg) => [leg.by, leg.drafted?.edited]),
      [
        [{ by: "member", member: "bo" }, true],
        [{ by: "member", member: "bo" }, undefined],
      ],
      "the machine's note, as edited, stays marked",
    );

    // canon:trfjmv — A hunch carries no grade and counts for nothing in any strength reading
    const { version } = await w.done(
      "cy",
      writeVersion,
      await writing(w, question, "Carried", [legs[0]?.leg ?? ""], { derivedFrom: "One invoice" }),
    );
    assert.equal(version.legLeftBehind, false);
    const [carried] = (await held(w, question, "Carried")).legs;
    assert.deepEqual(
      [carried?.by, carried?.hunch, carried?.drafted?.edited],
      [{ by: "member", member: "cy" }, true, false],
      "a leg of the machine's is the member's who carries it, and its note still a draft",
    );
  },

  // canon:0xnnfv — Machine work is labeled as machine work wherever it is shown
  "what the machine drafted of an account stays marked, whichever way a member carries it on": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const at = (place: ReturnType<typeof paragraph> | null, note: string) =>
      ({ rests: { document, place }, role: "supports", note, limited: false }) as const;
    const suggest = async (name: string) => {
      const { proposal } = await w.done("ai", suggestVersion, proposed(question, [at(null, "It says so.")], { name }));
      return proposal ?? assert.fail("no proposal");
    };
    const first = await suggest("Moved");
    const marks = async (name: string) => {
      const { drafted, legs } = await held(w, question, name);
      return [drafted?.edited, ...legs.map((leg) => leg.drafted?.edited)];
    };
    const legs = [at(paragraph(1), "It says so."), at(paragraph(2), "It says so, I think.")];
    const { proposal: content } = proposed(question, legs, { name: "Moved" });
    await w.done("bo", acceptSuggestedVersion, { proposal: first, taken: { uptake: "edited", content } });
    assert.deepEqual(await marks("Moved"), [false, false, true], "a note goes with the leg to a narrower place");

    await w.done("bo", acceptSuggestedVersion, { proposal: await suggest("One"), taken: { uptake: "as_proposed" } });
    const [leg] = (await held(w, question, "One")).legs;
    assert.ok(leg);
    const where = { in: "version", version: "One", name: "Two", description: "The words alone." } as const;
    await w.done("ann", narrowLeg, { question, leg: leg.leg, where, place: paragraph(1) });
    assert.deepEqual(await marks("Two"), [true, false], "its claim is still the machine's");
    const { description, claim } = await held(w, question, "One");
    const carrying = async (name: string, given: object) =>
      w.done("ann", writeVersion, await writing(w, question, name, [leg.leg], { derivedFrom: "One", ...given }));
    await carrying("Three", { description, claim });
    assert.deepEqual(await marks("Three"), [false, false]);
    await carrying("Four", { description: "In my words.", claim: "It was billed once, I say." });
    assert.deepEqual(await marks("Four"), [undefined, false]);
  },

  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  // canon:72p2gr — Work a package asks for goes to a member first; the assistant takes it only in a run a member started
  "an account a member proposes is theirs, and never told as machine work": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const legs = [
      { rests: { document, place: paragraph(1) }, role: "supports", note: "It says so.", limited: false } as const,
    ];
    const { proposal } = await w.done("ann", suggestVersion, proposed(question, legs));
    assert.ok(proposal !== null);
    const { items } = await w.done("bo", versionsOf, { question, after: null, limit: 10 });
    const ann = { by: "member", member: "ann" };
    assert.deepEqual(
      items.map(({ state: stands, by, drafted }) => [stands, by, drafted]),
      [["suggested", ann, null]],
    );
    const { version } = await w.done("bo", acceptSuggestedVersion, { proposal, taken: { uptake: "as_proposed" } });
    assert.deepEqual([version.by, version.moved?.by, version.drafted], [ann, "bo", null]);
    const [leg] = (await held(w, question, "One invoice")).legs;
    assert.deepEqual([leg?.by, leg?.note, leg?.drafted], [ann, "It says so.", null]);
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a page of suggestions goes on from where it ended, whatever was decided on since": async (state, env) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const legs = [{ rests: { document, place: null }, role: "supports", note: null, limited: false } as const];
    for (const name of ["A", "B", "C"]) {
      // All in one second, as an assistant may send them.
      const sent = await w.ask("ai", suggestVersion, proposed(question, legs, { name }), 0);
      assert.ok(sent.ok);
    }
    const open = (after: string | null, limit: number) =>
      w.done("bo", openSuggestedVersions, { question, request: null, after, limit });
    const all = (await open(null, 3)).map(({ id }) => id);
    // Of one question alone, those of another take none of the page.
    const other = await asked(w, "Who signed for it?");
    const sent = await w.done("ai", suggestVersion, proposed(other, legs, { name: "D" }));
    const of = async (question: string) =>
      (await w.done("bo", openSuggestedVersions, { question, request: null, after: null, limit: 3 })).map(
        ({ id }) => id,
      );
    assert.deepEqual([await of(question), await of(other)], [all, [sent.proposal]]);
    const none = { question: "INQ-none", request: null, after: null, limit: 3 };
    assert.equal(await w.refused("bo", openSuggestedVersions, none), "question_unknown");
    const listed = async (after: string | null, limit: number) => {
      const { items, next } = await w.done("bo", versionsOf, { question, after, limit });
      return { names: items.map(({ name }) => name), next };
    };
    const { names: before } = await listed(null, 3);
    const { next } = await listed(null, 2);
    // The one that the first page of the suggestions ended with is decided on. In the question's list it is the newest
    // from then on, wherever it stood.
    const [, second] = all;
    assert.ok(second !== undefined);
    const { version } = await w.done("bo", acceptSuggestedVersion, {
      proposal: second,
      taken: { uptake: "as_proposed" },
    });
    assert.deepEqual(
      (await open(second, 3)).map(({ id }) => id),
      all.slice(2),
    );
    const rest = before.slice(2).filter((name) => name !== version.name);
    assert.deepEqual((await listed(next, 3)).names, rest, "and none is given twice");
  },

  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  "a suggestion set aside is listed as rejected and apart, and may be taken up, with both acts kept": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const note = "It says one.";
    const legs = [{ rests: { document, place: paragraph(1) }, role: "supports", note, limited: false } as const];
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, legs));
    assert.ok(proposal !== null);
    const aside = await w.done("bo", setAsideSuggestedVersion, { proposal, reason: REASON });
    assert.deepEqual([aside.by, aside.reason], ["bo", REASON]);
    assert.equal(await w.refused("bo", setAsideSuggestedVersion, { proposal, reason: null }), "suggestion_unknown");
    assert.equal(await w.refused("bo", moveVersion, move(question, proposal, "considering")), "suggestion_set_aside");
    const { items } = await w.done("cy", versionsOf, { question, after: null, limit: 10 });
    assert.deepEqual(
      items.map((one) => [one.state, one.moved?.by, one.moved?.reason]),
      [["rejected", "bo", REASON]],
    );
    assert.equal(actsHeld(w.held, question as never, null, 1)[0]?.did, "suggestion_set_aside");
    const apart = async (about: readonly string[] | null = null) =>
      (
        await w.done("cy", openSuggestedVersions, {
          ...{ question: null, request: null, after: null, limit: 10 },
          ...{ aside: true, about },
        })
      ).map((one) => [one.id, one.aside?.by, one.aside?.reason, one.taken?.by]);
    assert.deepEqual(await apart(), [[proposal, "bo", REASON, undefined]]);
    const asIs = { proposal, taken: { uptake: "as_proposed" } } as const;
    await w.done("ann", acceptSuggestedVersion, asIs);
    assert.equal(await w.refused("bo", acceptSuggestedVersion, asIs), "suggestion_unknown");
    assert.deepEqual([await apart([question]), await apart([MINE])], [[[proposal, "bo", REASON, "ann"]], []]);
    const versions = (await w.done("cy", versionsOf, { question, after: null, limit: 10 })).items;
    assert.deepEqual(
      versions.map((one) => [one.name, one.state]),
      [["One invoice", "accepted"]],
    );
    const history = async () =>
      (await w.done("cy", questionHistory, { question, after: null, limit: 10 })).items.map(({ did }) => did);
    assert.deepEqual(await history(), ["suggestion_taken_up", "suggestion_set_aside", "asked"]);
    const { seen } = await w.read(question);
    const place = { at: "version", version: "One invoice" } as const;
    const why = { ground: { ground: "confidential" }, reason: REASON } as const;
    await w.done("ann", expungeFromQuestion, { question, seen, places: [place], ...why });
    assert.deepEqual([await apart(), (await history()).length], [[], 4]);
    assert.ok(!JSON.stringify(w.rows(SUGGESTED)).includes(note), "what it said went with the version");

    // canon:7t05mf — Every leg is needed by default; independent sufficiency is claimed set by set
    const leg = await cited(w, question, { document, place: paragraph(1) });
    const grouped = await writing(w, question, "Grouped", [leg], { grounds: [set("a", [leg])] });
    await w.done("ann", writeVersion, grouped);
    const again = await w.done("ai", suggestVersion, proposed(question, legs, { derivedFrom: "Grouped" }));
    assert.ok(again.proposal !== null);
    const own = { derivedFrom: "Grouped", description: "In my words.", claim: "It was billed once, I say." };
    const { version } = await w.done("bo", acceptSuggestedVersion, {
      proposal: again.proposal,
      taken: { uptake: "own_words", content: proposed(question, legs, own).proposal },
    });
    assert.deepEqual([version.regrouped?.why, version.drafted], ["In my words.", null], "it groups none of them");
  },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:m3nb22 — A count is a disclosure
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  "what is suggested against a claim is told open and set aside, until it is connected, to whoever may see all it rests on":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const other = await w.document("The ledger has two payments.");
      const secret = await w.document(SECRET, { limitedTo: [MINE] });
      const question = await asked(w, "Was the port billed once?");
      const leg = (of: string, para: number, role: "supports" | "cuts_against", limited = false) =>
        ({ rests: { document: of, place: paragraph(para) }, role, note: `Of ${para}.`, limited }) as const;
      const suggest = async (who: "ai" | "ai in mine" | "ann", name: string, ...legs: ReturnType<typeof leg>[]) =>
        // A member's that claims nothing is told by its legs, since nobody is asked about it.
        (await w.done(who, suggestVersion, proposed(question, legs, who === "ann" ? { name, claim: null } : { name })))
          .proposal ?? assert.fail("none");
      const ours = await cited(w, question, { document, place: paragraph(1) });
      await w.done("ann", writeVersion, await writing(w, question, "Ours", [ours]));
      const [finding, findings] = [{ question, version: "Ours" }, [{ question, version: "Ours" }]];
      const both = await suggest("ai", "Both", leg(document, 0, "cuts_against"), leg(document, 1, "supports"));
      w.hadRead.set(both, [other]);
      await suggest("ai", "For it", leg(document, 1, "supports"));
      const own = await suggest("ann", "Own", leg(document, 2, "cuts_against"));
      const limited = await suggest(
        "ai",
        "Limited",
        leg(secret, 1, "cuts_against", true),
        leg(document, 1, "supports"),
      );
      const mine = await suggest("ai in mine", "Mine", leg(document, 2, "cuts_against"));
      const quoting = await suggest("ai", "Quoting", leg(document, 2, "cuts_against"));
      w.hadRead.set(quoting, [secret]);
      const at = (await w.read(question)).at;
      const find = { find: "AFIND-1", question: question as never, how: "It has two.", at, cut: false, aside: null };
      w.found.push({ ...find, found: other, read: [document] });

      const told = async (who: "ann" | "bo") => {
        const [one] = await w.done(who, suggestedAgainst, { project: TIPS, findings });
        return [one?.open.map(({ id }) => id).toSorted(), one?.setAside, one?.more];
      };
      const none = { suggested_version: 0, exploring: 0 };
      assert.deepEqual(await told("bo"), [["AFIND-1", both].toSorted(), none, false]);
      assert.deepEqual(await told("ann"), [["AFIND-1", both, limited, mine, quoting].toSorted(), none, false]);
      const [first] =
        (await w.done("bo", suggestedAgainst, { project: TIPS, findings }))[0]?.open.filter(({ id }) => id === both) ??
        [];
      const address = (await w.done("bo", readVersion, { question, version: both })).basis.legs.map(
        ({ target }) => (target as { readonly address?: string }).address,
      );
      const claim = "The port was billed once.";
      assert.deepEqual(first && { ...first, at: null }, {
        ...{ from: "suggested_version", id: both, opens: document, place: address[0] },
        ...{ claim, note: "Of 0.", at: null, cut: false },
      });
      const { others } = (await w.done("bo", suggestedAgainst, { project: TIPS, findings }))[0] ?? {};
      assert.deepEqual(others, { items: [], more: false }, "one that claims the same is no other answer");
      for (const wrong of [[], Array.from({ length: 21 }, () => finding)])
        assert.equal(
          await w.refused("bo", suggestedAgainst, { project: TIPS, findings: wrong }),
          "arguments_malformed",
        );

      const whole = async (who: "ann" | "bo" = "bo") => {
        const [one] = suggestionsAgainst(w.citing, await w.as(who), TIPS, findings);
        return one ?? assert.fail("the question isn't seen");
      };
      const undecided = async () => [
        undecidedAgainst(w.citing, await w.as("ann"), TIPS, findings),
        undecidedAgainst(w.citing, await w.as("bo"), TIPS, findings),
      ];
      const before = await whole();
      assert.deepEqual(before.suggestions.map(({ id }) => id).toSorted(), ["AFIND-1", both].toSorted());
      assert.deepEqual(await undecided(), [true, true]);
      // Held against another claim, neither is decided on for this one, not even once it is taken up without that leg.
      const elsewhere = [leg(document, 0, "cuts_against"), leg(other, 0, "cuts_against")];
      const content = proposed(question, elsewhere, { name: "Otherwise", claim: "The port was billed thrice." });
      const { proposal: otherwise } = await w.done("ann", suggestVersion, content);
      assert.ok(otherwise !== null);
      await w.done("ann", acceptSuggestedVersion, { proposal: otherwise, taken: { uptake: "as_proposed" } });
      assert.deepEqual(await told("bo"), [["AFIND-1", both].toSorted(), none, false]);
      const without = async (proposal: typeof both, name: string) =>
        w.done("ann", acceptSuggestedVersion, {
          proposal,
          taken: { uptake: "edited", content: proposed(question, [leg(document, 1, "supports")], { name }).proposal },
        });
      await without(both, "Without it");
      assert.deepEqual(await told("bo"), [["AFIND-1", both].toSorted(), none, false], "nobody decided on that leg");
      await w.done("bo", setAsideSuggestedVersion, { proposal: both, reason: REASON });
      await w.done("bo", setAsideSuggestedVersion, { proposal: own, reason: null });
      const aside = await whole();
      const it = aside.suggestions.find(({ id }) => id === both);
      assert.deepEqual([it?.aside?.reason, it?.machine, it?.names, it?.cut], [REASON, true, [document, other], false]);
      assert.deepEqual(
        it?.legs.map(({ role, place, note, connected }) => [role, place, note, connected]),
        [
          ["cuts_against", address[0], "Of 0.", false],
          ["supports", address[1], "Of 1.", true],
        ],
        "it is told whole, with what it said on both sides",
      );
      assert.ok(!JSON.stringify(aside).includes('"bo"'), "nor who set it aside");
      await cited(w, question, { document: other, place: null });
      assert.deepEqual(await whole(), aside, "cited in support alone, it isn't answered that it speaks against");
      await cited(w, question, { document: other, place: null }, { role: "cuts_against" });
      const connected = await whole();
      assert.deepEqual(connected.suggestions.map(({ id }) => id).toSorted(), [both, own].toSorted());
      assert.deepEqual(await undecided(), [true, false], "what ann alone may see keeps nobody else waiting");
      assert.deepEqual(await told("bo"), [[], { suggested_version: 2, exploring: 0 }, false]);
      await w.done("ann", acceptSuggestedVersion, { proposal: both, taken: { uptake: "as_proposed" } });
      const taken = await whole();
      assert.deepEqual(
        taken.suggestions.map(({ id }) => id),
        [own],
      );
      const marks = [before, aside, connected, taken].map(({ mark }) => mark);
      assert.equal(new Set(marks).size, 4);
      assert.equal((await whole()).mark, taken.mark);

      // What such a one says goes with the version that was made of it.
      const late = await suggest("ai", "Late", leg(document, 1, "cuts_against"));
      await without(late, "Late without it");
      assert.deepEqual(await told("bo"), [[late], { suggested_version: 1, exploring: 0 }, false]);
      // Once that leg is connected too, it is decided on: it is taken up, and none of the others.
      await cited(w, question, { document, place: paragraph(1) }, { role: "cuts_against" });
      const [ended] = await w.done("bo", suggestedAgainst, { project: TIPS, findings });
      assert.deepEqual([ended?.open, ended?.others.items], [[], []]);
      const asIs = { proposal: late, taken: { uptake: "as_proposed" } } as const;
      assert.equal(await w.refused("bo", acceptSuggestedVersion, asIs), "suggestion_unknown");
      const places = [{ at: "version", version: "Late without it" }] as const;
      const ground = { ground: "confidential" } as const;
      const { seen } = await w.read(question);
      await w.done("ann", expungeFromQuestion, { question, seen, places, ground, reason: REASON });
      assert.ok(!JSON.stringify(w.rows(SUGGESTED)).includes(late));

      const hidden = await asked(w, "Who told ann?", { project: MINE });
      const unseen = [hidden, "INQ-none"].map((one) => ({ question: one, version: "Ours" }));
      assert.deepEqual(await w.done("bo", suggestedAgainst, { project: TIPS, findings: unseen }), []);
      assert.deepEqual(suggestionsAgainst(w.citing, await w.as("bo"), TIPS, unseen), []);
    },

  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  // canon:9vkpjy — Every act on a project checks the actor's own position
  // canon:2x4bv8 — Why the evidence is shared and the thinking is not
  "an owner says whether an AI's other answer speaks against the claim, for their project and that claim, and may say the opposite":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.document(LETTER);
      const secret = await w.document(SECRET, { limitedTo: [MINE] });
      const question = await asked(w, "Was the port billed once?");
      const ours = await cited(w, question, { document, place: paragraph(1) });
      const version = async (name: string, claim: string) =>
        w.done("ann", writeVersion, await writing(w, question, name, [ours], { claim }));
      await version("Ours", "The port was billed once.");
      await version("Ours again", "The port was billed once.");
      await version("Worded otherwise", "The port was billed one time.");
      const leg = (of: string, para: number, role: "supports" | "cuts_against" = "supports", limited = false) =>
        ({ rests: { document: of, place: paragraph(para) }, role, note: null, limited }) as const;
      const suggest = async (name: string, claim: string | null, ...legs: ReturnType<typeof leg>[]) =>
        (await w.done("ai", suggestVersion, proposed(question, legs, { name, claim }))).proposal ?? assert.fail("none");
      const [twice, never] = ["The port was billed twice.", "Nobody was billed."];
      // What it marked against itself says nothing of the finding's claim, so it is asked about as any other.
      const first = await suggest("Twice", twice, leg(document, 0), leg(document, 2), leg(document, 1, "cuts_against"));

      /** What one finding is told as: the undecided others, how many are set aside, and by the project's read those told,
       *  each with whether it is against and set aside, those taken up, the mark, and whether each owner has to wait. */
      const told = async (who: "ann" | "bo" = "bo", on = "Ours", project = TIPS) => {
        const findings = [{ question, version: on }];
        const [one] = await w.done(who, suggestedAgainst, { project, findings });
        const [whole] = suggestionsAgainst(w.citing, await w.as(who), project, findings);
        const flags = (against: boolean, isAside: boolean) =>
          `${against ? "against" : "unsaid"}${isAside ? ", aside" : ""}`;
        return {
          open: one?.open.length,
          others: one?.others.items.map(({ id, against, aside }) => [id, flags(against, aside)]),
          aside: one?.setAside.suggested_version,
          whole: whole?.suggestions.map(({ id, against, aside }) => [id, flags(against, aside !== null)]),
          takenUp: whole?.takenUp.map(({ id, legs }) => [id, legs.length]),
          mark: whole?.mark,
          waits: undecidedAgainst(w.citing, await w.as(who), project, findings),
        };
      };
      const nothing = { open: 0, others: [], aside: 0, whole: [], takenUp: [], waits: false };
      const waiting = (id: string, as: string) => ({ ...nothing, others: [[id, as]], whole: [[id, as]], waits: true });
      const say = (proposal: string, against: boolean, more: { version?: string; instead?: boolean } = {}) => ({
        ...{ project: TIPS, version: "Ours", proposal, against },
        ...more,
      });
      const marks: (string | undefined)[] = [];
      const stands = async (expected: object, message: string) => {
        const { mark, ...rest } = await told();
        assert.deepEqual(rest, expected, message);
        marks.push(mark);
      };

      await stands(waiting(first, "unsaid"), "open, and nobody has said");
      assert.equal(await w.refused("cy", sayWhetherAgainst, say(first, false)), "project_absent");
      assert.equal(await w.refused("ann", sayWhetherAgainst, say(first, false)), "not_an_owner");
      w.here.owning.add("ann");
      assert.equal(await w.refused("bo", sayWhetherAgainst, say(first, false, { version: "None" })), "version_unknown");
      const no = await w.done("bo", sayWhetherAgainst, say(first, false));
      assert.deepEqual({ ...no, at: null }, { project: TIPS, version: "Ours", against: false, by: "bo", at: null });
      await stands(nothing, "said not to");
      assert.deepEqual(await w.done("ann", sayWhetherAgainst, say(first, false)), no, "the first word stays");
      const { mark: _, ...again } = await told("bo", "Ours again");
      assert.deepEqual(again, nothing, "the same claim in another version");
      for (const other of [await told("bo", "Worded otherwise"), await told("ann", "Ours", MINE)])
        assert.deepEqual(other.others, [[first, "unsaid"]], "another claim, or another project, is asked anew");
      assert.equal(await w.refused("ann", sayWhetherAgainst, say(first, true)), "said_otherwise");
      await w.done("ann", sayWhetherAgainst, say(first, true, { instead: true }));
      await stands(waiting(first, "against"), "said to, it has to be connected or set aside");
      await w.done("bo", setAsideSuggestedVersion, { proposal: first, reason: REASON });
      const named = { ...nothing, aside: 1, whole: [[first, "against, aside"]] };
      await stands(named, "the case names it");
      await w.done("bo", sayWhetherAgainst, say(first, false, { instead: true }));
      await stands(nothing, "set aside, and said not to");
      await w.done("bo", sayWhetherAgainst, say(first, true, { instead: true }));
      await stands(named, "and said to again");
      assert.deepEqual(marks[0], marks[1], "a first no ends no owner's agreement");
      assert.deepEqual([marks[4], marks[5]], [marks[1], marks[3]]);
      assert.equal(new Set(marks.slice(1, 4)).size, 3);
      // Once what supports it is all held as cutting against that very claim, it is connected.
      for (const para of [0, 2]) await cited(w, question, leg(document, para).rests, { role: "cuts_against" });
      await stands(nothing, "connected");
      assert.equal(await w.refused("bo", sayWhetherAgainst, say(first, true)), "not_another_answer");

      const said = async (who: "ann" | "bo" | "cy") =>
        (await w.done(who, versionsOf, { question, after: null, limit: 10 })).items.flatMap(
          ({ suggested }) => suggested?.said.map(({ against, by }) => [against, by]) ?? [],
        );
      assert.deepEqual(await said("ann"), [
        [false, "bo"],
        [true, "ann"],
        [false, "bo"],
        [true, "bo"],
      ]);
      assert.deepEqual(await said("cy"), [], "a project's word is for whoever may read its work");
      w.hadRead.set(first, [secret]);
      assert.deepEqual(await said("bo"), [], "and may see all that the answer rests on");
      w.hadRead.set(first, []);

      // One set aside before anybody was asked is asked about too; and one said to speak against it can't leave the case by
      // being taken up in other words.
      const second = await suggest("Never", never, leg(document, 1), leg(document, 2));
      await w.done("bo", setAsideSuggestedVersion, { proposal: second, reason: null });
      await stands(waiting(second, "unsaid, aside"), "set aside, and nobody has said");
      await w.done("bo", sayWhetherAgainst, say(second, true));
      const third = await suggest("Neither", null, leg(document, 1), leg(document, 2));
      await w.done("bo", sayWhetherAgainst, say(third, true));
      const same = await suggest("The same", "The port was billed once.", leg(document, 1, "cuts_against"));
      assert.equal(await w.refused("bo", sayWhetherAgainst, say(same, false)), "not_another_answer");
      await w.done("bo", setAsideSuggestedVersion, { proposal: same, reason: null });
      const hidden = await suggest("Hidden", twice, leg(secret, 1, "supports", true));
      assert.equal(await w.refused("bo", sayWhetherAgainst, say(hidden, true)), "suggestion_unknown");
      assert.ok(
        (await told("ann")).others?.some(([id]) => id === hidden),
        "whoever may see it is asked",
      );
      const { proposal: content } = proposed(question, [leg(document, 1)], { name: "Taken", claim: "It was billed." });
      for (const [proposal, name] of [
        [second, "Second"],
        [third, "Third"],
      ] as const)
        await w.done("ann", acceptSuggestedVersion, {
          proposal,
          taken: { uptake: "edited", content: { ...content, name } },
        });
      const taken = [
        [second, 2],
        [third, 2],
      ];
      await stands({ ...nothing, aside: 1, whole: [[same, "against, aside"]], takenUp: taken }, "taken up since");
      await w.done("bo", sayWhetherAgainst, say(third, false, { instead: true }));
      assert.deepEqual((await told()).takenUp, [[second, 2]]);
      const place = async (name: string) => ({
        ...{ question, seen: (await w.read(question)).seen, places: [{ at: "version", version: name }] as const },
        ...({ ground: { ground: "confidential" }, reason: REASON } as const),
      });
      await w.done("ann", expungeFromQuestion, await place("Second"));
      assert.deepEqual((await told()).takenUp, [], "it goes with the version made of it");
      await w.done("ann", expungeFromQuestion, await place("Ours"));
      assert.deepEqual(w.rows(SAID_AGAINST), [], "and every word goes with the version whose claim it was said of");
    },

  // canon:3b8zze — A question the assistant surfaced in a run over a hidden project is seen only there until a member's act opens it to the team
  // canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
  "an account suggested over a hidden project is seen there alone, until an act of its own opens it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const legs = [{ rests: { document, place: paragraph(1) }, role: "supports", note: null, limited: false } as const];
    const { proposal } = await w.done("ai in mine", suggestVersion, proposed(question, legs));
    assert.ok(proposal !== null);
    const listedTo = async (who: "ann" | "bo") =>
      (await w.done(who, versionsOf, { question, after: null, limit: 10 })).items.map((one) => one.suggested?.run);
    assert.deepEqual([await listedTo("ann"), await listedTo("bo")], [["RUN-1"], []]);
    assert.equal(await w.refused("bo", readVersion, { question, version: proposal }), "version_unknown");
    assert.deepEqual(
      await w.done("bo", openSuggestedVersions, { question: null, request: null, after: null, limit: 10 }),
      [],
    );
    const asIs = { proposal, taken: { uptake: "as_proposed" } } as const;
    assert.equal(await w.refused("bo", acceptSuggestedVersion, asIs), "suggestion_unknown");
    assert.equal(await w.refused("bo", acceptSuggestedForTeam, { ...asIs, reason: REASON }), "suggestion_unknown");
    assert.equal(await w.refused("ann", acceptSuggestedVersion, asIs), "opens_to_team");
    assert.equal(
      await w.refused("ann", acceptSuggestedForTeam, { ...asIs, reason: " " }),
      "text_malformed, field reason",
    );
    await w.done("ann", acceptSuggestedForTeam, { ...asIs, reason: REASON });
    assert.deepEqual([await listedTo("ann"), await listedTo("bo")], [["RUN-1"], [null]]);
    assert.equal(actsHeld(w.held, question as never, null, 1)[0]?.reason, REASON);

    // Where the question is the project's as well, nobody new sees the account.
    const mine = await asked(w, "Who told ann?", { project: MINE });
    const { proposal: there } = await w.done("ai in mine", suggestVersion, proposed(mine, legs));
    assert.ok(there !== null);
    await w.done("ann", acceptSuggestedVersion, { ...asIs, proposal: there });
  },

  // canon:0rkcjg — A basis may hold several versions, each a complete alternative account
  "what a document's limit makes of a suggestion is asked again as it is taken up": async (state, env) => {
    const w = await world(state, env);
    const secret = await w.document(SECRET, { limitedTo: [MINE] });
    const question = await asked(w, "Was the port billed once?");
    const leg = { rests: { document: secret, place: paragraph(1) }, role: "supports", note: null } as const;
    const unsaid = proposed(question, [{ ...leg, limited: false }]);
    assert.equal(await w.refused("ai", suggestVersion, unsaid), "target_limited, place 0");
    const { proposal } = await w.done("ai", suggestVersion, proposed(question, [{ ...leg, limited: true }]));
    assert.ok(proposal !== null);
    assert.equal(
      await w.refused("bo", setAsideSuggestedVersion, { proposal, reason: null }),
      "suggestion_unknown",
      "it names what bo may not see",
    );
    const taken = { uptake: "edited", content: unsaid.proposal } as const;
    assert.equal(await w.refused("ann", acceptSuggestedVersion, { proposal, taken }), "target_limited, place 0");
    await w.done("ann", acceptSuggestedVersion, { proposal, taken: { uptake: "as_proposed" } });
    assert.equal((await w.done("bo", versionsOf, { question, after: null, limit: 10 })).items.length, 1);
  },

  // canon:vtsr1n — A member may write a version themselves and conclude on it, marked as theirs
  "a member's own version is accepted within another package's act, and lands or is undone with it": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.document(LETTER);
    const question = await asked(w, "Was the port billed once?");
    const leg = await cited(w, question, { document, place: paragraph(0) });
    await w.done("ann", writeVersion, await writing(w, question, "One", [leg]));
    const accepting = async (who: "ann" | "bo", isUndone: boolean) => {
      const ctx = await w.as(who);
      const by = { producedBy: { component: w.own.name, version: "1.0.0" }, actor: ctx.caller };
      const outcome = transact<string, string>(w.own.store, by, (tx) => {
        const accepted = acceptOwnVersion(w.citing, tx, ctx, question as never, "One", false);
        if (!accepted.ok) return { ok: false, code: accepted.code };
        const { state: stands } = accepted.value;
        return isUndone ? { ok: false, code: `undone at ${stands}` } : { ok: true, value: stands };
      });
      return outcome.ok ? outcome.value : outcome.code;
    };
    assert.equal(await accepting("bo", false), "version_not_accepted");
    assert.equal(await accepting("ann", true), "undone at accepted");
    assert.equal((await held(w, question, "One")).state, "considering");
    assert.equal(await accepting("ann", false), "accepted");
    assert.equal(await accepting("bo", false), "accepted", "one accepted already stays so");
    assert.equal((await held(w, question, "One")).moved?.by, "ann");
  },
});
