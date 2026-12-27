// What the record gives for a text: how each blank is filled and why one isn't, the points of an account, the exhibits,
// what is disclosed, the stamp, what moved, and a briefing for counsel.
import assert from "node:assert/strict";
import type { Id } from "@civicsmith/kernel-grammar";
import type { ActionId } from "@civicsmith/slice-action";
import { settleClock, stateClock } from "@civicsmith/slice-action-dates";
import { type ActionField, type ActionSays, actionOf } from "@civicsmith/slice-action-keeping";
import { cite, recordObservation } from "@civicsmith/slice-content";
import { seedOffices } from "@civicsmith/substrate-organisations";
import { casesObject } from "@civicsmith/workers-test/cases";
import { at, DAY, DUES, id, START, TIPS, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { contentsOf, passage } from "@civicsmith/world/slice-content";
import { entity } from "@civicsmith/world/substrate-entities";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import {
  type BlankFilled,
  beforePreparing,
  briefingOf,
  disclosuresFor,
  exhibitsFor,
  stampFor,
  type TextPurpose,
} from "../../contract.ts";
import { basisMoved, basisNow, basisSeen } from "../../src/basis.ts";
import { blanksGiven } from "../../src/blanks.ts";
import type { RestsUpon } from "../../src/given.ts";
import { Eyes } from "../../src/sight.ts";
import { stateOf } from "./kept.ts";
import { OWN, prepare, readAs } from "./saying.ts";
import { actionsOf, filingsOf, givenOf, opened, words, world, wrote } from "./world.ts";

const ACCOUNT: TextPurpose = { for: "account", audience: "the_office" };
const resting = (...determinations: readonly string[]): Partial<ActionSays> => ({
  rests: determinations.map((one) => ({ on: { determination: one }, as: "rests_on" })) as never,
});
const OVERRIDE = {
  ground: { ground: "legal_deadline", cites: words("P.E.B.L. § 9"), day: "2026-06-30" },
  reason: words("The meeting comes first."),
} as unknown as ActionSays["override"];
const before = async (w: World, action: ActionId, who: Who = "ann", purpose: TextPurpose = ACCOUNT) =>
  value(await w.ask(who, beforePreparing, { action, purpose }));
/** Each blank by its name: its value, or why it has none. */
const read = (blanks: readonly BlankFilled[]) =>
  Object.fromEntries(blanks.map((one) => [one.name, one.value ?? `(${"why" in one ? one.why : ""})`]));
const eyesOf = async (w: World, action: ActionId, who: Who = "ann") => {
  const eyes = Eyes.on(stateOf(w), await w.as(who), action);
  if (eyes === null) return assert.fail(`${who} may not see the action`);
  return eyes;
};
/** Has a member state a date of an action, one the team set itself unless a test says what else it is. */
const dated = async (w: World, action: ActionId, says: string, on: string) => {
  const basis = { basis: "window", date: { value: on, precision: "day", zone: "America/Halifax" } };
  const states = { says: words(says), basis, owedBy: "them", law: null, proposed: null } as const;
  return (await w.done("ann", stateClock, { action, entry: null, states })).clock;
};
const settled = (w: World, clock: string, as: Settled) =>
  w.done("ann", settleClock, { clock, as, why: words("So it is.") });
type Settled = { readonly met: string } | { readonly waived: true } | { readonly open: true };
/** Has a member change what an action says. */
async function changed(w: World, action: ActionId, set: ActionField, says: Partial<ActionSays>) {
  const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
  value(await wrote(w, action, { write: "says", set, says, seen, why: words("It changed.") }));
}
const upon = (action: ActionId, cites: RestsUpon["cites"] = []): RestsUpon => ({ action, cites, answerBy: null });

export const Cases = casesObject({
  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  "a blank is filled from the record and names what it was read from, and words of a member's that aren't published fill none":
    async (state, env) => {
      const w = world(state, env);
      const { office, document, determination, event, norm } = await oneOfEach(w);
      const law = { law: null, level: "local", citation: words("P.E.B.L. § 4"), norm: null };
      const action = await opened(w, office, { ...resting(determination), laws: [law] as never });
      const answer = await dated(w, action, "An answer", "2027-01-15");
      await settled(w, (await dated(w, action, "A receipt", "2027-01-04")).clock, { met: at(START).slice(0, 10) });
      const { blanks, withheld } = await before(w, action);
      const told = read(blanks);
      assert.equal(withheld, false);
      assert.deepEqual(
        ["addressee_role", "act_day", "norms", "laws", "dates", "venue", "today"].map((name) => told[name]),
        [
          ...["City of Port Ellery", "2026-05-01", "P.E.B.L. § 21"],
          ...["P.E.B.L. § 4", "An answer: 2027-01-15", "(undetermined)", at(START).slice(0, 10)],
        ],
      );
      assert.deepEqual(
        ["act", "findings", "addressee_body", "team", "remedy"].map((name) => told[name]),
        ["No lease was published in May.", "(yours_to_fill)", "(not_recorded)", "(not_recorded)", "(yours_to_fill)"],
      );
      const sources = Object.fromEntries(blanks.flatMap((one) => ("from" in one ? [[one.name, one.from]] : [])));
      assert.deepEqual(
        [sources.act, sources.act_day, sources.norms, sources.dates],
        [[document], [event], [norm], [action]],
      );
      // What holds the action's own words is kept with the acts that wrote them, so that it goes with them.
      const given = blanksGiven(await eyesOf(w, action), new Map());
      const acts = (name: string) => given.flatMap((one) => (one.name === name && "acts" in one ? one.acts : []));
      const { laws } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      assert.deepEqual(
        [acts("laws"), acts("dates"), acts("norms")],
        [laws.map((one) => one.citation.act), [answer.says.act], []],
      );
    },

  // canon:3c0nw4 — An action's kinds, venues, templates, offices, deadlines, holidays and legal stages come from a jurisdiction profile
  // canon:extqfz — Filing
  "a request to a County office has no venue of the City's, and is a communication": async (state, env) => {
    const w = world(state, env);
    const { created } = await w.done("ann", seedOffices, {});
    const ask = async (role: string) => {
      const office =
        created.find(({ rule }) => rule.entry.startsWith(`counterparties/${role}/`))?.office ??
        assert.fail(`no ${role}`);
      const action = await opened(w, office, { claimsBreach: true, override: OVERRIDE });
      const { blanks, refusedFor } = await before(w, action, "ann", OWN);
      const venue = blanks.filter((one) => one.name === "venue").map(({ value: name, ...one }) => [name, one]);
      await changed(w, action, "tier", { tier: "file_with_caution" });
      const { is, lines } = await prepare(w, action, "Please send every lease.");
      return [venue, refusedFor, is, lines.map(({ line }) => line)];
    };
    assert.deepEqual(await ask("Town Clerk"), [
      [["the Town Clerk's office", { name: "venue", from: "profile" }]],
      ["risk_unstated"],
      "filing",
      ["advice", "discloses"],
    ]);
    assert.deepEqual(await ask("Examiner of Accounts"), [
      [[null, { name: "venue", why: "not_recorded" }]],
      [],
      "communication",
      ["discloses"],
    ]);
  },
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a request to a federal office goes to a venue that no profile can name, and none is printed": async (state, env) => {
    const w = world(state, env, { jurisdiction: "oakland-alameda" });
    const office = await entity(w, "office", "Records Officer");
    const action = await opened(
      w,
      office,
      { claimsBreach: true, override: OVERRIDE },
      { kind: "federal_records_request" },
    );
    const { blanks, refusedFor } = await before(w, action, "ann", OWN);
    const { venue, venue_how } = read(blanks);
    assert.deepEqual([venue, venue_how, refusedFor], ["(undetermined)", "(undetermined)", ["risk_unstated"]]);
  },
  // canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "no standard is shown but that of the venue a letter goes to, and nothing of a request the call can't see is told by either":
    async (state, env) => {
      const w = world(state, env, { jurisdiction: "oakland-alameda" });
      const { created } = await w.done("ann", seedOffices, {});
      const officeOf = (role: string) =>
        created.find(({ rule }) => rule.entry.startsWith(`counterparties/${role}/`))?.office ??
        assert.fail(`no ${role}`);
      const standard = async (action: ActionId, who: Who = "ann") => {
        const seen = exhibitsFor(filingsOf(w), await w.as(who), action, []);
        return [seen.standard !== null, seen.withheld];
      };
      const court = await entity(w, "office", "Alameda County Superior Court");
      const told: unknown[] = [];
      for (const role of ["City Auditor", "State Controller"]) {
        const request = await opened(w, officeOf(role), {}, { project: DUES, who: "cy" });
        told.push(await standard(request, "cy"));
        const petition = await opened(
          w,
          court,
          {},
          { kind: "records_petition", follows: request, project: null, who: "cy" },
        );
        const { text } = await prepare(w, petition, "Please order every lease sent.", { who: "cy" });
        for (const who of ["cy", "bo"] as const) {
          const { is, withheld } = await readAs(w, text, who);
          told.push([is, withheld, await standard(petition, who)]);
        }
      }
      const hidden = ["filing", true, [false, true]];
      assert.deepEqual(told, [
        ...[[true, false], ["filing", false, [true, false]], hidden],
        ...[[false, false], ["communication", false, [false, false]], hidden],
      ]);
    },

  // canon:0c0fxw — Preparing and sending: choose the act, fill from the record, check, approve, send, record
  "nothing is filled that some reader of the text may not see, and who can't see it is told that something is withheld":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const action = await opened(w, theirs.office, resting(theirs.determination), { project: null });
      const judged = ["act", "act_day", "norms", "findings"];
      const ann = await before(w, action);
      assert.deepEqual(
        judged.map((name) => read(ann.blanks)[name]),
        judged.map(() => "(not_for_all)"),
      );
      // Who prepares may read the points, and write in what they judge may be told.
      assert.ok(ann.points.length > 0 && ann.exhibits.length > 0 && !ann.withheld);
      const dee = await before(w, action, "dee");
      assert.deepEqual(
        judged.map((name) => read(dee.blanks)[name]),
        judged.map(() => "(withheld)"),
      );
      assert.deepEqual([dee.points, dee.exhibits, dee.withheld], [[], [], true]);
      assert.ok(!JSON.stringify(dee).includes(theirs.determination));
      // The one that is documented is so whoever asks.
      assert.ok(!dee.refusedFor.includes("nothing_to_document"));
    },

  // canon:ppqfx5 — For a possible infraction, the first option the plan offers is to describe and document it
  // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
  "before a text is prepared a member sees the points of an account, the templates offered and what would refuse it":
    async (state, env) => {
      const w = world(state, env);
      const mine = await oneOfEach(w);
      const claims = { ...resting(mine.determination), claimsBreach: true };
      const action = await opened(w, mine.office, claims);
      const first = await before(w, action);
      assert.deepEqual(
        first.points.map(({ point, says, grade }) => [point, says, grade?.letter ?? null]),
        [
          ["act", "City of Port Ellery: No lease was published in May.", "B"],
          [
            "norm",
            "P.E.B.L. § 21: No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved.",
            "B",
          ],
          ["finding", "It was not.", null],
          // What the rule asks beside what was done is a comparison that nobody settles, and no finding of ours.
          [
            "uncertain",
            "No officer shall sign a contract for more than £50,000 unless the Selectboard has first approved it by a vote at a public sitting. This section does not apply to a contract that an emergency order of the Selectboard named before it was signed. The Town Clerk shall keep a copy of every contract so approved.",
            null,
          ],
        ],
      );
      assert.deepEqual(first.points[0]?.cites, [{ determination: mine.determination }]);
      assert.deepEqual([first.templates, first.refusedFor], [[], ["risk_unstated"]]);
      const own = async (who: Who = "ann") => before(w, action, who, { for: "action" });
      assert.deepEqual(
        (await own()).templates.map((one) => [one.template, one.versions]),
        [["TPL-test-records-request", [{ version: 1, needsReview: false }]]],
      );
      assert.deepEqual((await own("dee").catch(() => null)) ?? "refused", "refused");
      await changed(w, action, "tier", { tier: "file_freely" });
      // The kind is of the second tier, which is the stricter.
      const second = await own();
      assert.deepEqual(
        [second.refusedFor, second.notices.map((one) => one.notice)],
        [[], ["packet_offered", "stake_asked"]],
      );
      await changed(w, action, "tier", { tier: "not_without_counsel" });
      const third = await own();
      assert.deepEqual([third.templates, third.refusedFor], [[], ["counsel_drafts"]]);
      // One that rests on nothing has nothing to document, and asking for something is never held back.
      const bare = await opened(w, mine.office);
      assert.deepEqual((await before(w, bare)).refusedFor, ["nothing_to_document"]);
      assert.deepEqual((await before(w, bare, "ann", { for: "action" })).refusedFor, []);
    },

  // canon:bwetvc — Every filing and counsel packet shows each exhibit's grade beside the venue's standard, and says where a grade could be contested
  "an exhibit shows its grade beside what its venue accepts, and one the reader may not see is withheld": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const { document } = await bring(w, "The office publishes each lease.\n\nNo lease was published in May.");
    const piece = (await passage(w, document, 0)) as never;
    const { observation } = await w.done("bo", recordObservation, {
      ...{ words: "The office was shut.", observedAt: "2026-05-02", where: null, basis: "I stood there" },
      ...{ relays: null, project: null, draft: null },
    });
    const copied = await bring(w, "A copy that a neighbor kept.", { letter: "C" });
    const contested = (await passage(w, copied.document, 0)) as never;
    const filings = filingsOf(w);
    const ctx = await w.as("ann");
    const cited = value(await cite(contentsOf(w), await w.as("bo"), id(observation), null));
    const account = { document: cited.document, address: cited.address } as never;
    const office = await entity(w, "office", "Harbour Master");
    const against = (action: ActionId | null, pieces = [piece, piece, contested, account]) =>
      exhibitsFor(filings, ctx, action, pieces);
    const court = against(await opened(w, office, {}, { kind: "commitment_claim" }));
    assert.deepEqual(
      court.exhibits.map((one) => [one.grade?.letter ?? null, one.borneOut, one.atVenue]),
      [
        ["B", false, "accepted"],
        ["C", false, "contestable"],
        ["D", false, "short"],
      ],
    );
    assert.deepEqual(court.standard?.accepts, ["A", "B"]);
    const unstated = against(await opened(w, office));
    assert.deepEqual(
      [unstated.standard, unstated.exhibits.map((one) => one.atVenue)],
      [null, ["undetermined", "undetermined", "undetermined"]],
    );
    const missing = against(null, [
      piece,
      { document: id("INFO-2026-zzzzzzzzzzzzzzzz"), address: "1".repeat(64) } as never,
    ]);
    assert.deepEqual([missing.exhibits.length, missing.withheld, court.withheld], [1, true, false]);
  },

  // canon:tytt9b — Everything prepared from an action resting on held findings says so
  // canon:mdja54 — The ground and the reason are disclosed on the action and on everything prepared from it
  "all that an action and the findings cited rest on is disclosed once, and no list is told as whole that isn't":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const claims = { ...resting(theirs.determination), claimsBreach: true, override: OVERRIDE };
      const action = await opened(w, theirs.office, claims, { project: null });
      const held = { from: "held", ...heldIn(theirs) } as never;
      const imported = {
        kind: "imported_finding",
        imported: "IMPE-2026-aaaaaaaaaaaaaaaa",
        edition: 1,
        finding: "INQ-1",
      };
      const other = { from: "accepted", finding: imported } as never;
      const asked = async (who: Who, of: ActionId | null = action, rests = [held, other, other]) =>
        disclosuresFor(filingsOf(w), await w.as(who), of, rests);
      const ann = await asked("ann");
      assert.deepEqual(
        [ann.discloses.map((one) => one.discloses).sort(), ann.withheld],
        [["another_team", "checked_not_published", "override"], false],
      );
      // Of an edition that isn't held any more whose it was can't be told, and it is said to be another team's.
      assert.deepEqual(ann.discloses.at(-1), { discloses: "another_team", finding: imported, work: null });
      const dee = await asked("dee", action, [other]);
      assert.deepEqual(
        [dee.discloses.map((one) => one.discloses).sort(), dee.withheld],
        [["another_team", "override"], true],
      );
      assert.equal((await asked("ann", null)).discloses.length, 2);
      const hidden = await opened(w, theirs.office, {}, { project: DUES });
      assert.deepEqual(await asked("dee", hidden), { discloses: [], withheld: true });
    },

  // canon:s51j82 — Anything leaving the copy addressed to someone carries the in-band stamp
  // canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
  "a stamp has the project's stake as it stands and a credit that is the sender's own": async (state, env) => {
    const w = world(state, env);
    const ann = await w.as("ann");
    const bytes = new TextEncoder().encode("Send every lease.");
    const stamp = (project: Id<string> | null, credit: Parameters<typeof stampFor>[4] = { level: "team" }) =>
      stampFor(filingsOf(w), ann, project, bytes, credit);
    const none = value(stamp(TIPS));
    assert.deepEqual([none.bytes, none.bar, none.matterStake], [bytes.length, null, null]);
    givenOf(w).stake = "Two of us rent a berth.";
    assert.equal(value(stamp(TIPS)).matterStake?.says, "Two of us rent a berth.");
    assert.equal(value(stamp(null)).matterStake, null);
    assert.equal(value(stamp(TIPS, { level: "name", name: String(ann.caller) })).author.level, "name");
    const codes = [
      stamp(id("PROJ-2026-zzzzzzzzzzzzzzzz")),
      stamp(TIPS, { level: "name", name: "bo" }),
      stamp(TIPS, { level: "cover", name: "A neighbor" }),
    ].map((one) => (one.ok ? "accepted" : one.code));
    assert.deepEqual(codes, ["stake_unread", "credit_not_yours", "credit_not_yours"]);
  },

  // canon:e2accy — A determination reads "undetermined" until re-evaluated when its held or accepted findings are voided or changed, or a norm it names didn't apply
  "what a text rests on is told to have moved, and of what a member may not see only that something is withheld":
    async (state, env) => {
      const w = world(state, env);
      const theirs = await oneOfEach(w, { project: DUES });
      const action = await opened(w, theirs.office, resting(theirs.determination), { project: null });
      const { clock: date } = await dated(w, action, "An answer", "2027-01-15");
      const of = upon(action);
      let basis = basisNow(stateOf(w), of);
      const told = async (who: Who) => {
        const eyes = await eyesOf(w, action, who);
        return [basisMoved(eyes, of, basis), eyes.withheld];
      };
      const seen = async (who: Who) => basisSeen(await eyesOf(w, action, who), of);
      const [annSaw, deeSaw] = [await seen("ann"), await seen("dee")];
      assert.deepEqual(
        [await told("ann"), await told("dee")],
        [
          [false, false],
          [false, false],
        ],
      );
      // That a day passed moves nothing; that it is waived does.
      w.clock.advance(60 * DAY);
      assert.deepEqual(await told("dee"), [false, false]);
      await settled(w, date, { waived: true });
      assert.deepEqual(await told("dee"), [true, false]);
      basis = basisNow(stateOf(w), of);
      await changed(w, action, "laws", {
        laws: [{ law: null, level: "local", citation: words("§ 4"), norm: null }] as never,
      });
      assert.deepEqual(await told("dee"), [true, false]);
      await settled(w, date, { open: true });
      await changed(w, action, "laws", { laws: [] });
      assert.deepEqual([(await seen("ann")) === annSaw, (await seen("dee")) === deeSaw], [true, true]);
      // The determination that the action rests on is of a project dee may not see.
      basis = basisNow(stateOf(w), of);
      await changed(w, action, "rests", { rests: [] });
      assert.deepEqual(
        [await told("ann"), await told("dee")],
        [
          [true, false],
          [false, true],
        ],
      );
      assert.deepEqual([(await seen("ann")) === annSaw, (await seen("dee")) === deeSaw], [false, true]);
      assert.ok(!basis.includes("An answer"));
    },

  // canon:g65vv8 — Counsel may be briefed at any tier and stage without a determination, and named counsel is required at tier 3
  "a briefing reads its template with the blanks as each reader sees them, and says when it is offered no more": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const theirs = await oneOfEach(w, { project: DUES });
    const action = await opened(w, theirs.office, resting(theirs.determination), { project: null });
    const brief = async (who: Who, of: ActionId | null, template: unknown = "TPL-test-commitment-brief") =>
      briefingOf(filingsOf(w), await w.as(who), template, 1, of);
    // It is read anew by each, so whoever sees a thing is shown it, whoever else may not.
    const ann = value(await brief("ann", action));
    const dee = value(await brief("dee", action));
    assert.deepEqual([read(ann.blanks).act_day, read(dee.blanks).act_day], ["2026-05-01", "(withheld)"]);
    assert.equal(ann.refusedFor, "template_not_offered");
    const alone = value(await brief("dee", null));
    assert.deepEqual(
      [alone.refusedFor, read(alone.blanks).act_day, read(alone.blanks).remedy],
      [null, "(not_recorded)", "(yours_to_fill)"],
    );
    assert.match(alone.words ?? "", /\{\{act\}\}/);
    assert.equal(value(await brief("ann", null, "TPL-test-records-request")).refusedFor, "template_not_offered");
    for (const none of [await brief("ann", null, "TMPL-none"), await brief("ann", null, 7)])
      assert.equal(none.ok ? "accepted" : none.code, "template_unknown");
  },
});
/** The held finding of a project, as its determination rests on it. */
const heldIn = ({ question, checkedAt }: OneOfEach) => ({
  ...{ preparation: id("PREP-2026-aaaaaaaaaaaaaaaa"), as: { case: id("CASE-2026-aaaaaaaaaaaaaaaa"), edition: 1 } },
  ...{ finding: id(question), version: "first", role: "finding", checkedAt },
});
