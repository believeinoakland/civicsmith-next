// A determination made: what it states and how it reads, what refuses it, who may see it, and another made in its place.
import assert from "node:assert/strict";
import { questionOf } from "@civicsmith/slice-inquiry";
import { declareBenchmark } from "@civicsmith/substrate-norms";
import { casesObject } from "@civicsmith/workers-test/cases";
import * as C from "../../contract.ts";
import { breached, by, type CasesEnv, DUES, kept, LISTING, TIPS, value, world } from "./support.ts";

const reason = by("The minutes were read again.");

export const Cases = casesObject({
  // canon:c4nwjv — A determination names one act and one or more norms, with an outcome for each norm
  // canon:7qve85 — The determination judges the office's duty, and the people who acted are recorded as its actors
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:rq3rct — Measuring conduct against a norm
  "an act is judged by each norm apart, and read with its office, who acted, and what each norm answered that day":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { office, clerk, norm, requires, event, shown, at, finding, stated } = await w.scene();
      const other = await w.law(null, { paths: ["1.a"] });
      const determination = await w.determines({
        ...stated,
        norms: [
          ...stated.norms,
          {
            norm: other.norm,
            portion: "1.a",
            outcome: "compliant",
            rows: [
              { requires: other.requires, did: null, reading: "open", note: by("The minutes are silent on it.") },
              { requires: other.requires, did: { piece: shown }, reading: "diverges", note: null },
            ],
            questions: [],
          },
        ],
        cause: { says: by("Nobody was told of the ten days."), shownBy: [{ piece: shown }] },
      });
      const read = await w.shownOf(determination);
      assert.deepEqual(
        [read.act.event, read.act.office, read.act.shownBy, read.act.actors.map(({ entity, role }) => [entity, role])],
        [event, office, [shown], [[clerk, "decider"]]],
      );
      assert.deepEqual(read.rests, [{ from: "published", at, finding: finding.question, checkedAt: null }]);
      assert.deepEqual(
        read.norms.map((one) => [
          one.norm,
          one.portion,
          one.outcome,
          one.determined,
          one.inForce?.answer,
          one.binds?.answer,
          one.disagrees,
        ]),
        [
          [norm, null, "noncompliant", "noncompliant", "in_force", "binds", false],
          // A row that points the other way is said, and corrects nothing.
          [other.norm, "1.a", "compliant", "compliant", "in_force", "undetermined", true],
        ],
      );
      assert.deepEqual(read.norms[0]?.rows, [{ requires, did: { piece: shown }, reading: "diverges", note: null }]);
      assert.equal(read.norms[1]?.rows[0]?.note?.words, "The minutes are silent on it.");
      assert.equal(read.cause?.says.words, "Nobody was told of the ten days.");
      assert.deepEqual([read.standing, read.withheld, read.by], [{ is: "live", stirred: [] }, false, "bo"]);
      assert.deepEqual(C.breachStands(w.determinations, determination), {
        is: "live",
        norms: [{ norm, portion: null }],
      });
    },

  // canon:yh2xs7 — An unclear determination names its open questions and sends each back to an inquiry
  // canon:q7x94s — When an objective or question names a person in no public role, the member is warned at the act, and decides
  "an unclear outcome asks its questions in the same commit, and one that names a private person leaves nothing written until they are meant":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, norm } = await w.scene();
      const held = await w.open("Who opened the letter?");
      const unclear = (...questions: readonly C.OpenAsked[]) => ({
        ...stated,
        norms: [{ norm, portion: null, outcome: "unclear" as const, rows: [], questions }],
      });
      const ask = by("When did Rosa Vale read the letter?");
      assert.equal(await w.refused("bo", C.determine, unclear()), "questions_missing");
      const refused = await w.ask("bo", C.determine, unclear({ question: held }, { ask, acknowledged: [] }));
      assert.ok(!refused.ok);
      assert.equal(refused.code, "person_unacknowledged");
      assert.deepEqual((await w.done("bo", C.determinations, LISTING)).items, []);

      const acknowledged = refused.items ?? [];
      const determination = await w.determines(unclear({ question: held }, { ask, acknowledged }));
      const [first, second] = (await w.shownOf(determination)).norms[0]?.questions ?? [];
      assert.equal(first, held);
      const asked = value(questionOf(w.inquiries, await w.as("bo"), second));
      assert.deepEqual([asked.words, asked.state], [ask.words, "open"]);
      assert.deepEqual(C.breachStands(w.determinations, determination), { is: "no_breach" });
    },

  // canon:fn3v54 — A determination of noncompliance is refused against a benchmark, and against a norm whose binding is undetermined
  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:zx7qjw — A determination rests on published, held or accepted findings
  // canon:nh6ewp — The published form of an obligation-against-act finding
  "what a determination may not state is refused, each for its own reason, and an undetermined force is stated instead":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, norm, requires, shown, clerk, office, at, finding } = await w.scene();
      const refused = (over: Partial<typeof stated>) => w.refused("bo", C.determine, { ...stated, ...over });
      const [published] = stated.findings;
      assert.ok(published?.from === "published");
      const unbound = await w.law(null);
      const later = await w.law(office, { from: "2026-06-01" });
      const named = await w.law(office, { text: false });
      const against = (one: { norm: string; requires: typeof requires }) => ({
        norms: [breached(one.norm, one.requires, shown)],
      });
      const cause = { says: by("They forgot."), shownBy: [{ piece: shown }] };
      const open = await w.open("Did they forget?");
      for (const [over, code] of [
        [{ act: { ...stated.act, event: "EVT-none" } }, "event_unknown"],
        [{ act: { ...stated.act, office: clerk } }, "not_an_office"],
        [{ act: { ...stated.act, shownBy: [] } }, "act_unshown"],
        [{ findings: [] }, "findings_missing"],
        [{ findings: [{ ...published, edition: 2 }] }, "edition_unknown"],
        [{ findings: [{ ...published, finding: open }] }, "finding_unknown"],
        [{ findings: [{ from: "held", preparation: "PREP-1", finding: finding.question }] }, "not_held"],
        [{ findings: [{ from: "accepted", imported: at.case, edition: 1, finding: "INQ-1" }] }, "not_accepted"],
        [{ norms: [] }, "norms_malformed"],
        [{ norms: [...stated.norms, ...stated.norms] }, "norms_malformed"],
        [against({ norm: "STD-none", requires }), "norm_unknown"],
        [{ norms: [{ ...breached(norm, requires, shown), portion: "9" }] }, "portion_unknown"],
        [against(later), "norm_not_in_force"],
        [{ norms: [{ ...kept(named.norm, requires, shown), rows: [] }] }, "norm_not_a_measure"],
        [against(unbound), "norm_binding_undetermined"],
        [{ norms: [kept(norm, { ...requires, address: "0".repeat(64) }, shown)] }, "content_unknown"],
        [{ cause: { ...cause, shownBy: [{ question: open }] } }, "cause_unshown"],
        [{ norms: [kept(norm, requires, shown)], cause }, "cause_of_no_breach"],
        [{ cause: { ...cause, says: by(" ") } }, "text_malformed"],
        [{ comparison: `proposal-${"0".repeat(32)}` }, "comparison_unknown"],
        [{ project: DUES }, "project_absent"],
      ] as const)
        assert.equal(await refused(over as Partial<typeof stated>), code);
      w.here.untold = true;
      const held = [{ from: "held", preparation: "PREP-1", finding: finding.question }] as const;
      assert.equal(await refused({ findings: held }), "held_untold");
      // Nobody but a member who joined judges, and never the machine.
      assert.equal(await w.refused("run", C.determine, stated), "assistant_fenced");
      w.here.positions.set(`${TIPS} bo`, "invited");
      assert.equal(await refused({}), "not_joined");
      w.here.positions.clear();

      // A law nobody said who it binds is a benchmark once a member says so: the row reads below it, and no breach.
      await w.done("ann", declareBenchmark, { norm: unbound.norm, body: office, reason: "To compare by." });
      assert.equal(await refused(against(unbound)), "norm_not_binding");
      const row = { ...kept(unbound.norm, unbound.requires, shown), rows: breached("", unbound.requires, shown).rows };
      const read = await w.shownOf(await w.determines({ ...stated, norms: [row] }));
      assert.deepEqual(
        [read.norms[0]?.binds?.answer, read.norms[0]?.rows[0]?.reading],
        ["benchmark", "below_benchmark"],
      );
      // An act whose day is not known leaves each norm's force undetermined, with why.
      const undated = await w.event(office, "2026");
      const placed = await w.shownOf(
        await w.determines({
          ...stated,
          act: { ...stated.act, event: undated.event },
          norms: [kept(later.norm, later.requires, shown)],
        }),
      );
      assert.deepEqual(placed.norms[0]?.inForce, {
        answer: "undetermined",
        reason: { eventUndated: undated.event },
        version: null,
      });
    },

  // canon:k1g17w — A determination reads each norm it names as in force at the date of the act
  // canon:8ghvb1 — Undetermined is a first-class answer
  "a law amended within the month an act is dated to is not said to have been in force in either of its versions":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, shown, office } = await w.scene();
      const citation = "P.E.B.L. § 900";
      const before = await w.law(office, { citation, to: "2026-04-10" });
      await w.law(office, { citation, from: "2026-04-11" });
      const answers = async (on: string) => {
        const { event } = await w.event(office, on);
        const act = { ...stated.act, event };
        const norms = [kept(before.norm, before.requires, shown)];
        const [norm] = (await w.shownOf(await w.determines({ ...stated, act, norms }))).norms;
        return [norm?.inForce?.answer, norm?.inForce?.version];
      };
      assert.deepEqual(await answers("2026-03"), ["in_force", before.norm]);
      assert.deepEqual(await answers("2026-04"), ["undetermined", null]);
    },

  // canon:p61btm — Action's records live in a team-wide scope, each naming its project, and who sees the project sees them
  // canon:yw3b6b — A hidden project answers as an id that names nothing
  // canon:7kx8wp — A compliant determination is recorded with the same care as a noncompliant one, and may start a plan
  "a determination is listed by what it names to those who see its project, and to nobody else in any read": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { stated, norm, requires, shown, event, office, finding } = await w.scene();
    const breach = await w.determines(stated);
    const compliant = await w.determines({ ...stated, norms: [kept(norm, requires, shown)] });
    const listed = async (over: Partial<typeof LISTING> | object, who: "bo" | "cy" | "dee" | "run" = "bo") =>
      (await w.done(who, C.determinations, { ...LISTING, ...over })).items.map((one) => one.determination);
    for (const over of [{}, { project: TIPS }, { event }, { office }, { norm }, { finding: finding.question }])
      assert.deepEqual(await listed(over), [compliant, breach]);
    assert.deepEqual(await listed({ outcome: "compliant" }), [compliant]);
    assert.deepEqual(await listed({}, "run"), [compliant, breach]);
    const first = await w.done("bo", C.determinations, { ...LISTING, limit: 1 });
    const { items, next } = await w.done("bo", C.determinations, { ...LISTING, after: first.next, limit: 1 });
    assert.deepEqual([items.map((one) => one.determination), next], [[breach], null]);
    // Dee is invited to the project and Cy takes no part in it.
    for (const who of ["cy", "dee"] as const) {
      assert.deepEqual(await listed({}, who), []);
      for (const determination of [breach, `DETR-2026-${"a".repeat(16)}`])
        assert.equal(await w.refused(who, C.readDetermination, { determination }), "determination_unknown");
      assert.equal(await w.refused(who, C.consequencesOf, { determination: breach }), "determination_unknown");
      const by = { determination: breach, by: stated, reason } as const;
      const { project: _project, ...rest } = by.by;
      assert.equal(await w.refused(who, C.supersede, { ...by, by: rest }), "determination_unknown");
    }
  },

  // canon:m3nb22 — A count is a disclosure
  "a member who may not see a passage or a question it names is told that something is withheld, and not what": async (
    state,
    env: CasesEnv,
  ) => {
    const w = await world(state, env);
    const { stated, shown, norm, requires } = await w.scene();
    const secret = await w.read("The clerk told us so in confidence.\n");
    await w.limit(secret, [DUES]);
    const hidden = (await w.passage(secret, null, "ann")).passage;
    const determination = await w.determines(
      {
        ...stated,
        norms: [
          {
            ...breached(norm, requires, shown),
            rows: [...breached(norm, requires, shown).rows, ...breached(norm, requires, hidden).rows],
          },
        ],
        cause: { says: by("They were told to wait."), shownBy: [{ piece: hidden }] },
      },
      "ann",
    );
    const whole = await w.shownOf(determination, "ann");
    assert.deepEqual([whole.withheld, whole.norms[0]?.rows.length, whole.cause?.shownBy.length], [false, 2, 1]);
    const read = await w.shownOf(determination, "bo");
    assert.deepEqual([read.withheld, read.norms[0]?.rows.length, read.cause?.shownBy], [true, 1, []]);
    assert.ok(!JSON.stringify(read).includes(secret));
  },

  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "a determination that takes another's place takes on the harm and the cures of the same breach, and the earlier stays readable":
    async (state, env: CasesEnv) => {
      const w = await world(state, env);
      const { stated, norm, requires, shown, office } = await w.scene();
      const second = await w.law(office);
      const norms = [...stated.norms, breached(second.norm, second.requires, shown)];
      const before = await w.determines({ ...stated, norms });
      const harm = async (of: string) =>
        (
          await w.done("bo", C.recordConsequence, {
            determination: before,
            states: {
              norm: of,
              portion: null,
              affected: { is: "class", says: by("The tenants"), entity: null },
              measure: { in: "people" },
              extent: { state: "undetermined", why: by("Nobody counted.") },
              period: { from: null, to: null },
              followsBy: null,
            },
          })
        ).consequence.consequence;
      const [goesOn, stays] = [await harm(norm), await harm(second.norm)];
      const later = await w.event(office, "2026-05-05");
      const act = { event: later.event, office, shownBy: [shown] };
      const cure = await w.determines({ ...stated, act, norms: [kept(norm, requires, shown)] });
      await w.done("bo", C.linkCure, { breach: before, norm, portion: null, by: cure, why: null });
      assert.equal(C.breachEnded(w.determinations, before as never)?.cured, false);

      const { project: _project, ...by_ } = stated;
      const elsewhere = { ...by_, act: { ...by_.act, event: later.event } };
      assert.equal(await w.refused("bo", C.supersede, { determination: before, by: elsewhere, reason }), "act_differs");
      const { determination: now } = await w.done("bo", C.supersede, { determination: before, by: by_, reason });
      const parts = async (of: string) =>
        (await w.done("bo", C.consequencesOf, { determination: of })).parts.map((one) => one.consequence);
      assert.deepEqual([await parts(now), await parts(before)], [[goesOn], [stays]]);
      assert.deepEqual(C.breachEnded(w.determinations, now as never), { cured: true, addressed: "undetermined" });
      const read = await w.shownOf(now);
      assert.deepEqual(
        [read.supersedes?.determination, read.supersedes?.why.words, read.curedBy.map((one) => one.stands)],
        [before, reason.words, [true]],
      );
      const old = await w.shownOf(before);
      assert.deepEqual([old.standing, old.norms.length], [{ is: "superseded", by: now }, 2]);
      assert.deepEqual(C.breachStands(w.determinations, before as never), { is: "superseded" });
      const again = await w.ask("bo", C.supersede, { determination: before, by: by_, reason });
      assert.deepEqual(again, { ok: false, code: "determination_superseded", items: [now] });
      const listed = async (superseded: boolean) =>
        (await w.done("bo", C.determinations, { ...LISTING, norm: second.norm, superseded })).items.length;
      assert.deepEqual([await listed(false), await listed(true)], [0, 1]);
      assert.deepEqual(w.fed().slice(-2), [
        [now, "made"],
        [before, "superseded"],
      ]);
    },
});
