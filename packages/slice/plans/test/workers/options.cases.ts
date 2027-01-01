// Options: written, and again by a member who sees less; decided; the reminders asked for of their dates; started; and
// taken up from a proposal.
import assert from "node:assert/strict";
import { transact } from "@civicsmith/kernel-store";
import type { WorkProposalId } from "@civicsmith/kernel-work";
import { ACTION_PACKAGE, actionOf, changeWithReason } from "@civicsmith/slice-action";
import { settleClock, stateClock } from "@civicsmith/slice-action-dates";
import { casesObject } from "@civicsmith/workers-test/cases";
import { type ArgsOf, at, DAY, DUES, id, TIPS, value, type Who } from "@civicsmith/world";
import { paragraph } from "@civicsmith/world/slice-content";
import { opened as asked } from "@civicsmith/world/slice-inquiry";
import { entity } from "@civicsmith/world/substrate-entities";
import { aboveOf } from "@civicsmith/world-actions";
import {
  type AdoptedFrom,
  adoptedProposal,
  adoptInto,
  beforeStartingOption,
  decideOptions,
  expungeFromPlan,
  judgeOption,
  type OptionAsked,
  type OptionProposal,
  type OptionShown,
  optionSeen,
  PLANS_PACKAGE,
  type PlanId,
  plansResting,
  remindMeOfOption,
  startOption,
  writeOption,
} from "../../contract.ts";
import * as deeds from "./deeds.ts";
import { actionsOf } from "./family.ts";
import {
  decides,
  deciding,
  opens,
  option,
  plansOf,
  read,
  reads,
  starting,
  words,
  world,
  writes,
  writing,
} from "./world.ts";

const on = (value: string) => ({ value, precision: "day", zone: "America/Los_Angeles" }) as const;
const window_ = (day: string) => ({ basis: "window", date: on(day) }) as const;
const date = (says: string, basis: unknown, key: string | null = null) => ({ date: key, says: words(says), basis });
const breachOf = (one: deeds.Breach) => ({ determination: one.determination, norm: one.norm, portion: null });
/** An option as a member gives it back who read it: every part as it was shown, what is withheld as `null`. */
const givenBack = (one: OptionShown): OptionAsked => ({
  summary: words(one.summary.words ?? ""),
  detail: one.detail === null ? null : words(one.detail.words ?? ""),
  ...{ category: one.category, serves: one.serves, takesUp: one.takesUp, lobbies: one.lobbies },
  to: one.to?.is === "office" ? { is: "office", office: one.to.office } : null,
  dates: one.dates.map(({ date: key, says, basis }) => date(says.words ?? "", basis, key)),
  tier: one.tier,
});
const daysOf = ({ dates }: OptionShown) =>
  dates.map(({ due }) => (due !== null && "due" in due && "value" in due.due ? due.due.value : null));

export const Cases = casesObject({
  // canon:d5dve9 — Option
  // canon:xhkyqk — What political accountability means, and lobbying only for legislation restoring an existing requirement
  // canon:01a54q — An action is addressed to a role, never to a private individual
  "an option says what it serves, whom it speaks to and what it hangs on, and what it may not say is refused": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { about: [breachOf(one), { question, infraction: false }] });
    const [broken = "", suspected = ""] = plan.about.map(({ matter }) => matter);
    const cites = { document: one.document, extent: paragraph(0) };
    const states = option([suspected, broken], {
      ...{ detail: words("By the end of the month."), category: "legal", to: { is: "office", office: one.office } },
      dates: [
        date("The council meets", { basis: "dependency", precedes: one.event, lead: 7, why: "It votes there." }),
        date("They promised it", { basis: "commitment", date: on("2027-02-01"), cites }),
      ],
      ...{ lobbies: { restores: one.norm }, takesUp: "chance_to_fix" },
    });
    const made = await writes(w, plan.plan, states);
    assert.deepEqual(
      {
        ...{ serves: made.serves, support: made.support, tier: made.tier, disposition: made.disposition },
        ...{ to: made.to, lobbies: made.lobbies, takesUp: made.takesUp, origin: made.origin, withheld: made.withheld },
        ...{ action: made.action, decided: made.decided, days: daysOf(made) },
      },
      {
        ...{ serves: [broken, suspected], support: "hypothetical", tier: "undetermined", disposition: "open" },
        ...{ to: { is: "office", office: one.office, heldBy: null }, lobbies: { restores: one.norm } },
        ...{ takesUp: "chance_to_fix", origin: { from: "member", adopted: null }, withheld: false },
        ...{ action: null, decided: null, days: ["2026-04-24", "2027-02-01"] },
      },
    );
    assert.equal(made.dates[0]?.basis?.basis === "dependency" && made.dates[0].basis.why, "It votes there.");
    assert.equal((await writes(w, plan.plan, option([broken]))).support, "established");

    const person = await entity(w, "person", "A Tenant");
    const refusal = async (given: Partial<OptionAsked>, serves: readonly string[] = [broken]) => {
      const answer = await w.ask("ann", writeOption, await writing(w, plan.plan, option(serves, given)));
      return answer.ok ? "written" : answer.code;
    };
    const unknown = id("STD-2026-zzzzzzzzzzzzzzzz");
    assert.deepEqual(
      [
        await refusal({}, []),
        await refusal({}, [broken, broken]),
        await refusal({}, ["MATTER-2026-zzzzzzzzzzzzzzzz"]),
        await refusal({ summary: words(" ") }),
        await refusal({ to: { is: "office", office: person } }),
        await refusal({ tier: "file_freely" }),
        await refusal({ lobbies: { restores: null } }),
        await refusal({ lobbies: { restores: unknown } }),
        await refusal({ takesUp: "recognition" }),
        await refusal({ takesUp: "document" }, [suspected]),
        await refusal({ dates: [date("Soon", null)] }),
        await refusal({ dates: [date("Soon", { basis: "someday" })] }),
        await refusal({ dates: [date("Soon", window_("2027-02-01"), "none of its keys")] }),
        await refusal({ dates: Array.from({ length: 21 }, () => date("Soon", window_("2027-02-01"))) }),
      ],
      [
        ...["matters_malformed", "matters_malformed", "matter_unknown", "text_malformed", "addressee_refused"],
        ...["tier_not_for_this", "requirement_missing", "norm_unknown", "offer_unknown", "offer_unknown"],
        ...["basis_malformed", "basis_malformed", "option_date_unknown", "too_many"],
      ],
    );
  },

  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:m3nb22 — A count is a disclosure
  // canon:mqv3vn — What the team chose changes only by a member's act
  "an option written again by a member who sees less of it keeps what they weren't shown": async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const about = [breachOf(one), { question, infraction: false }];
    const { plan } = await opens(w, { project: null, about });
    const [hidden = "", open = ""] = plan.about.map(({ matter }) => matter);
    const action = await deeds.started(w, one);
    const said = await deeds.recorded(w, action, "received", "2026-12-01");
    const theirs = { basis: "other_side", date: on("2027-02-01"), said };
    const states = option([hidden, open], { takesUp: "document", dates: [date("They wait until", theirs)] });
    const made = await writes(w, plan.plan, states);
    const less = await read(w, plan.plan, made.option, "cy");
    assert.deepEqual(
      [less.serves, less.dates[0]?.basis, daysOf(less), less.withheld],
      [[open], null, ["2027-02-01"], true],
    );
    const again = { ...givenBack(less), summary: words("Ask the office again") };
    const after = await writes(w, plan.plan, again, made.option, "cy");
    assert.deepEqual([after.serves, after.by], [[open], "cy"]);
    const whole = await read(w, plan.plan, made.option);
    assert.deepEqual(
      [whole.serves, whole.dates.map(({ date: key, basis }) => [key, basis]), whole.takesUp, whole.withheld],
      [[hidden, open], [[made.dates[0]?.date, theirs]], "document", false],
    );
    // The texts sent back as they were read stay with whoever wrote them.
    assert.deepEqual(
      [whole.dates[0]?.says.act, whole.summary.words],
      [made.dates[0]?.says.act, "Ask the office again"],
    );
    const own = await writes(w, plan.plan, option([hidden]));
    const nothing = givenBack(await read(w, plan.plan, own.option, "cy"));
    await writes(w, plan.plan, nothing, own.option, "cy");
    assert.deepEqual((await read(w, plan.plan, own.option)).serves, [hidden]);
    assert.equal(
      await w.refused("cy", writeOption, await writing(w, plan.plan, option([open, hidden]), own.option, "cy")),
      "matter_unknown",
    );
  },

  // canon:m3nb22 — A count is a disclosure
  "an offer that a cure withheld from a member made stand stays as they give the option back": async (state, env) => {
    const w = world(state, env);
    const one = await deeds.breach(w, DUES);
    const { plan } = await opens(w, { project: DUES, about: [breachOf(one)] });
    const [{ matter } = { matter: "" }] = plan.about;
    await deeds.cured(w, one.determination, one.norm, await deeds.laterAct(w, one, TIPS));
    const made = await writes(w, plan.plan, option([matter], { takesUp: "recognition" }));
    const again = { ...givenBack(await read(w, plan.plan, made.option, "cy")), summary: words("Thank the office") };
    const after = await writes(w, plan.plan, again, made.option, "cy");
    assert.deepEqual([after.takesUp, after.summary.words], ["recognition", "Thank the office"]);
    const anew = await writing(w, plan.plan, option([matter], { takesUp: "recognition" }), null, "cy");
    assert.equal(await w.refused("cy", writeOption, anew), "offer_unknown");
  },

  // canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
  "what of an option's date would tell of a source is kept from who a published case let in, and it is said": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const { plan } = await opens(w, { about: [breachOf(one)] });
    const [{ matter } = { matter: "" }] = plan.about;
    const to = { is: "office", office: one.office } as const;
    const why = { basis: "dependency", precedes: one.event, lead: 7, why: "Their clerk said so." };
    const dates = [date("We end it", window_("2027-03-01")), date("The council meets", why)];
    const made = await writes(w, plan.plan, option([matter], { dates, to }));
    await decides(w, plan.plan, [made.option], "chosen");
    const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
    const answer = { says: words("It is over"), owedBy: "us", law: null, proposed: null } as const;
    const states = { ...answer, basis: window_("2027-03-01") };
    const { clock } = (await w.done("ann", stateClock, { action, entry: null, states })).clock;
    const { opened, tells } = aboveOf(w);
    opened.set(TIPS, "team");
    const isRead = async () => {
      const its = await read(w, plan.plan, made.option, "cy");
      return [its.dates[0]?.onClock, its.dates[1]?.basis?.basis ?? null, its.withheld];
    };
    assert.deepEqual(await isRead(), [clock, "dependency", false]);
    tells.add(clock);
    assert.deepEqual(await isRead(), [null, "dependency", true]);
    tells.clear();
    tells.add(made.summary.act);
    assert.deepEqual(await isRead(), [clock, null, true]);
  },

  // canon:wksh9p — An option left unticked is undecided, and declining one is an act with a reason
  // canon:343836 — A write over a stale base is never silently applied
  "options are decided all or none, and declining gives why": async (state, env) => {
    const w = world(state, env);
    const question = await asked(w, "Was the pier leased twice?");
    const { plan } = await opens(w, { project: null, about: [{ question, infraction: false }] });
    const [{ matter } = { matter: "" }] = plan.about;
    const [first, second] = [
      await writes(w, plan.plan, option([matter])),
      await writes(w, plan.plan, option([matter])),
    ];
    const both = [first.option, second.option];
    const decline = await deciding(w, plan.plan, both, "declined");
    assert.equal(await w.refused("ann", decideOptions, { ...decline, why: null }), "reason_missing");
    const none = [...both, "OPTION-2026-zzzzzzzzzzzzzzzz"];
    assert.equal(await w.refused("ann", decideOptions, { ...decline, options: none }), "option_unknown");
    assert.equal((await read(w, plan.plan, first.option)).decided, null);
    const declined = await w.done("ann", decideOptions, decline);
    assert.deepEqual(
      declined.options.map(({ disposition, decided }) => [disposition, decided?.by, decided?.why?.words]),
      both.map(() => ["declined", "ann", "So we decided."]),
    );
    // One reason, held once.
    assert.equal(new Set(declined.options.map(({ decided }) => decided?.why?.act)).size, 1);
    assert.equal(await w.refused("bo", decideOptions, decline), "plan_moved");
  },

  // canon:dt26kx — A deadline reminder is the member's own request, set when the option is chosen, and fires as asked
  // canon:n6t54g — A reminder is a record of a member's request, never part of the action's document
  // canon:xenz0n — One date gives one reminder
  "a member asks to be reminded of a chosen option's date, keeps that as the option is written again, and takes it off":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const to = { is: "office", office: one.office } as const;
      const dates = [date("We look at it", window_("2027-02-01")), date("We end it", window_("2027-03-01"))];
      const made = await writes(w, plan.plan, option([matter], { dates, to }));
      const [look = "", end = ""] = made.dates.map((its) => its.date);
      const remind = (day: string) => [{ option: made.option, date: look, on: day }];
      const ask = (key: string, day: string | null) => ({ plan: plan.plan, option: made.option, date: key, on: day });
      const reminders = async (who: Who = "ann") =>
        (await read(w, plan.plan, made.option, who)).dates.map(({ reminder }) => reminder);

      assert.equal(await w.refused("ann", remindMeOfOption, ask(look, "2027-01-20")), "reminder_refused");
      const declining = await deciding(w, plan.plan, [made.option], "declined", remind("2027-01-20"));
      assert.equal(await w.refused("ann", decideOptions, declining), "reminder_refused");
      const late = await deciding(w, plan.plan, [made.option], "chosen", remind("2020-01-20"));
      assert.equal(await w.refused("ann", decideOptions, late), "day_malformed");
      assert.equal((await read(w, plan.plan, made.option)).disposition, "open");
      await decides(w, plan.plan, [made.option], "chosen", remind("2027-01-20"));
      assert.deepEqual(
        [await reminders(), await reminders("bo")],
        [
          ["2027-01-20", null],
          [null, null],
        ],
      );
      const { seen } = await reads(w, plan.plan);
      await w.done("bo", remindMeOfOption, ask(end, "2027-02-20"));
      assert.equal(await w.refused("cy", remindMeOfOption, ask(end, "2027-02-20")), "plan_unknown");
      assert.equal((await reads(w, plan.plan)).seen, seen);

      // Written again without the first date, in other words of the second.
      const kept = [date("It is over", null, end)];
      await writes(w, plan.plan, option([matter], { dates: kept, to }), made.option);
      assert.deepEqual(
        [await reminders("bo"), (await read(w, plan.plan, made.option)).dates.length],
        [["2027-02-20"], 1],
      );
      assert.equal(await w.refused("ann", remindMeOfOption, ask(look, "2027-01-21")), "reminder_refused");
      const off = await w.done("ann", remindMeOfOption, ask(look, null));
      assert.deepEqual([off.date.says.words, off.date.reminder], ["We look at it", null]);

      // Once the date stands on the action's clock, it is asked for there.
      const start = await starting(w, plan.plan, made.option, to);
      const { action } = await w.done("ann", startOption, start);
      const answer = { says: words("It is over"), owedBy: "us", law: null, proposed: null } as const;
      const onDay = async (day: string) =>
        (
          await w.done("ann", stateClock, {
            ...{ action, entry: null },
            states: { ...answer, basis: window_(day) },
          })
        ).clock.clock;
      await onDay("2027-03-02");
      const clock = await onDay("2027-03-01");
      assert.equal((await read(w, plan.plan, made.option)).dates[0]?.onClock, clock);
      const refused = await w.ask("bo", remindMeOfOption, ask(end, "2027-02-21"));
      assert.deepEqual(refused.ok || [refused.code, refused.items, refused.facts], [
        "date_on_clock",
        [action],
        [{ name: "clock", value: clock }],
      ]);
      await w.done("bo", remindMeOfOption, ask(end, null));
      assert.deepEqual(await reminders("bo"), [null]);
    },

  // canon:1b41t1 — When a law that an action rests on ends, the action's dates are worked out anew and whoever answers for it is told
  "a date of an option that its action's clock says is owed no more is due no more: nothing points at it, and no reminder of it comes":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const to = { is: "office", office: one.office } as const;
      const cites = { document: one.document, extent: paragraph(0) };
      const promised = { basis: "commitment", date: on("2026-12-24"), cites };
      const made = await writes(w, plan.plan, option([matter], { dates: [date("They answer", promised)], to }));
      const [{ date: key } = { date: "" }] = made.dates;
      const ask = (day: string | null) => ({ plan: plan.plan, option: made.option, date: key, on: day });
      await decides(w, plan.plan, [made.option], "chosen");
      await w.done("ann", remindMeOfOption, ask("2026-12-23"));
      const { action } = await w.done("ann", startOption, await starting(w, plan.plan, made.option, to));
      await deeds.breathe();
      w.clock.advance(3 * DAY);
      const now = async () => {
        const its = await reads(w, plan.plan);
        const [shown] = its.options.find((each) => each.option === made.option)?.dates ?? [];
        const told = (await w.items("ann", PLANS_PACKAGE)).filter(
          ({ kind }) => String(kind.name) === "option_reminder",
        );
        const passed = its.checks.filter(({ check }) => check === "date_passed").length;
        return [shown?.sourceEnded, shown?.reminder, passed, told.length];
      };
      assert.deepEqual(await now(), [null, "2026-12-23", 1, 1]);

      const norm = await deeds.ruled(w, one.office, { until: "2026-06-30" });
      const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
      const laws = [{ level: "city", citation: words("Ordinance 9"), norm }];
      const { action: held } = await w.done("ann", changeWithReason, {
        ...{ action, seen, change: { set: "laws", laws }, reason: words("It governs this.") },
      } as never);
      const law = String(held.laws[0]?.law);
      const states = { says: words("They answer"), owedBy: "them", law, proposed: null, basis: window_("2026-12-24") };
      const { clock } = await w.done("ann", stateClock, { action, entry: null, states } as never);
      assert.deepEqual(await now(), [{ norm, lastDay: "2026-06-30", exact: true }, null, 0, 0]);
      const refused = await w.ask("ann", remindMeOfOption, ask("2027-01-20"));
      assert.deepEqual(refused.ok || [refused.code, refused.facts?.at(-1)], [
        "reminder_refused",
        { name: "state", code: "source_ended", owner: PLANS_PACKAGE.name },
      ]);

      // One that was met is not said to be owed no more.
      await w.done("ann", settleClock, { clock: clock.clock, as: { met: "2026-12-24" }, why: null });
      assert.equal((await now())[0], null);
    },

  // canon:r366w0 — Documenting is first and the default, never a gate, and a member who takes another step first records why
  // canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
  // canon:99rc80 — How the parts of Action connect
  "a chosen option is started once, with its action or not at all, and what refuses it is told before": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const { plan } = await opens(w, { about: [breachOf(one)] });
    const [{ matter } = { matter: "" }] = plan.about;
    const to = { is: "office", office: one.office } as const;
    const before = async (which: string) => w.done("bo", beforeStartingOption, { plan: plan.plan, option: which });
    const refusal = async (which: string, given: Partial<ArgsOf<typeof startOption>> = {}) =>
      w.refused("bo", startOption, { ...(await starting(w, plan.plan, which, to, {}, "bo")), ...given });

    const inward = await writes(w, plan.plan, option([matter]));
    assert.deepEqual((await before(inward.option)).refusedFor, [
      ...["option_not_chosen", "option_not_outward", "documenting_not_begun"],
    ]);
    const made = await writes(w, plan.plan, option([matter], { to }));
    assert.equal(await refusal(made.option), "option_not_chosen");
    await decides(w, plan.plan, [inward.option, made.option], "chosen");
    assert.equal(await refusal(inward.option), "option_not_outward");
    const told = await before(made.option);
    assert.deepEqual(told, {
      states: { to, rests: [{ on: { determination: one.determination }, as: "rests_on" }], states: [] },
      ...{ withheld: false, refusedFor: ["documenting_not_begun"] },
    });
    assert.equal(await refusal(made.option, { whyFirst: null }), "documenting_not_begun");

    // What the action's own package refuses leaves the option as it was.
    const { seen, states } = await starting(w, plan.plan, made.option, to);
    assert.equal(await refusal(made.option, { states: { ...states, kind: "nothing_of_the_kind" } }), "kind_unknown");
    const still = await read(w, plan.plan, made.option);
    assert.deepEqual([still.action, (await reads(w, plan.plan)).seen], [null, seen]);
    const start = await starting(w, plan.plan, made.option, to);
    const { action } = await w.done("bo", startOption, start);
    const held = actionOf(actionsOf(w), await w.as("ann"), action);
    assert.ok(held.ok);
    assert.deepEqual([held.value.project, held.value.from], [TIPS, { plan: plan.plan, option: made.option }]);
    assert.equal((await read(w, plan.plan, made.option)).action, action);
    assert.equal(await w.refused("bo", startOption, start), "plan_moved");
    assert.equal(await refusal(made.option), "option_started");
    assert.deepEqual((await before(made.option)).refusedFor, ["option_started", "documenting_not_begun"]);
    assert.equal(
      await w.refused("ann", writeOption, await writing(w, plan.plan, option([matter]), made.option)),
      "option_started",
    );

    // Documenting is begun by an option that takes it up, once that is started or done; it is never asked why itself.
    const account = await writes(w, plan.plan, option([matter], { takesUp: "document", to }));
    const other = await writes(w, plan.plan, option([matter], { to }));
    await decides(w, plan.plan, [account.option, other.option], "chosen");
    assert.deepEqual((await before(account.option)).refusedFor, []);
    assert.deepEqual((await before(other.option)).refusedFor, ["documenting_not_begun"]);
    await decides(w, plan.plan, [account.option], "done");
    assert.deepEqual((await before(other.option)).refusedFor, []);
    assert.deepEqual(
      await w.done("cy", beforeStartingOption, { plan: plan.plan, option: "none" }).catch(() => null),
      null,
    );
  },

  // canon:7tkt9r — That a rule was broken stands in a letter, a filing, a case or a counsel packet only as Civicsmith's own statement, taken whole from a live determination, or as a proposed determination that a member agreed to
  // canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
  "a start proposes to an office what a case states was not followed, to the public nothing, and a reason takes no draft's mark":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const office = { is: "office", office: one.office } as const;
      const town = { is: "audience", described: words("The town") } as const;
      const proposed = async (to: typeof office | typeof town) => {
        const { option: its } = await writes(w, plan.plan, option([matter], { to }));
        const { states } = await w.done("ann", beforeStartingOption, { plan: plan.plan, option: its });
        return { its, states: states.states };
      };
      assert.deepEqual((await proposed(office)).states, [], "no case states it yet");
      await deeds.statedInCase(w, one, one.determination);
      const { its, states = [] } = await proposed(office);
      assert.deepEqual([states, (await proposed(town)).states], [[breachOf(one)], []]);
      await decides(w, plan.plan, [its], "chosen");
      const asks = await starting(w, plan.plan, its, office, { states });
      const drafted = { words: "It comes first.", drafted: { is: "assistant" } } as never;
      assert.equal(await w.refused("ann", startOption, { ...asks, whyFirst: drafted }), "arguments_malformed");
      const { action } = await w.done("ann", startOption, asks);
      const held = actionOf(actionsOf(w), await w.as("ann"), action);
      assert.deepEqual(held.ok && held.value.states.map(({ norm, gave }) => [norm, gave]), [
        [one.norm, "not_followed"],
      ]);
    },

  // canon:peqeqq — A suggestion is kept apart and labeled as the machine's, and becomes an option only when a member adopts it
  // canon:b386fv — One accepting act covers every kind of proposal, and the record keeps how it was taken up
  // canon:ar4tyb — The machine's disclosure stays on a suggestion and the option adopted from it, never on the actions or filings that follow
  "an option taken up from a proposal keeps how, and the proposal beside it until its words are expunged": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const one = await deeds.breach(w);
    const question = await asked(w, "Was the pier leased twice?");
    const about = [breachOf(one), { question, infraction: false }];
    const { plan } = await opens(w, { project: null, about });
    const [hidden = "", open = ""] = plan.about.map(({ matter }) => matter);
    const plans = plansOf(w);
    const states = option([open], { summary: words("Ask who signed the lease") });
    const proposal = (from: readonly string[]): OptionProposal => ({
      ...{ plan: plan.plan, why: "Nobody has said who signed.", from },
      states: { ...states, summary: "Ask who signed the lease", detail: null, dates: [] },
    });
    const from = (proposed: OptionProposal): AdoptedFrom => ({
      ...{ proposal: `proposal-${"0".repeat(32)}` as WorkProposalId, proposed, machine: true },
      ...{ run: null, instructions: ["options@3"], uptake: "as_proposed" },
      ...{ at: at(w.clock.now()), left: [] },
    });
    /** A member takes a proposal up, by an act of the package above in a transaction of its own. */
    const takes = async (what: OptionAsked, proposed: OptionProposal, who: Who = "ann") => {
      await deeds.breathe();
      const ctx = await w.as(who);
      const by = { producedBy: { component: ACTION_PACKAGE.name, version: "0.1.0" }, actor: ctx.caller };
      return transact(w.holds(ACTION_PACKAGE).store, by, (tx) =>
        adoptInto(plans, tx, ctx, plan.plan, what, from(proposed)),
      );
    };
    const ann = await w.as("ann");
    const cy = await w.as("cy");
    const judged = judgeOption(plans, cy, plan.plan, option([hidden]));
    const now = at(w.clock.now());
    assert.equal(judged.ok || judged.code, "matter_unknown");
    assert.deepEqual(judgeOption(plans, cy, plan.plan, states), { ok: true, value: true });
    assert.deepEqual(
      [
        optionSeen(plans, ann, plan.plan, option([hidden]), now),
        optionSeen(plans, cy, plan.plan, option([hidden]), now),
        optionSeen(plans, cy, plan.plan, option(["MATTER-2026-zzzzzzzzzzzzzzzz"]), now),
      ],
      [true, false, true],
    );

    const none = await takes(option([]), proposal([]));
    assert.equal(none.ok || none.code, "matters_malformed");
    assert.deepEqual((await reads(w, plan.plan)).options, []);
    const adopted = await takes(states, proposal([one.determination]));
    assert.ok(adopted.ok);
    const { origin, disposition, summary } = await read(w, plan.plan, adopted.value, "cy");
    assert.ok(origin.from === "assistant");
    assert.deepEqual(
      [origin.adoptedBy, origin.uptake, origin.instructions, disposition, summary.words],
      ["ann", "as_proposed", ["options@3"], "open", "Ask who signed the lease"],
    );
    assert.deepEqual(adoptedProposal(plans, ann, adopted.value), {
      proposed: proposal([one.determination]),
      ...{ gone: null, uptake: "as_proposed", left: [] },
    });
    const taken = { uptake: "as_proposed", left: [] } as const;
    assert.deepEqual(adoptedProposal(plans, cy, adopted.value), { gone: "withheld", ...taken });
    const written = await writes(w, plan.plan, states);
    assert.equal(adoptedProposal(plans, ann, written.option), null);

    await w.done("ann", expungeFromPlan, {
      ...{ what: [{ act: summary.act }], ground: { ground: "unlawful_to_hold" }, reason: "It names a tenant." },
    });
    assert.deepEqual(adoptedProposal(plans, ann, adopted.value), { gone: "expunged", ...taken });
    assert.equal((await read(w, plan.plan, adopted.value)).summary.gone, "expunged");
  },

  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
  "a plan rests on the documents that its options' dates cite, or a proposal's, to whoever sees none of the projects":
    async (state, env) => {
      const w = world(state, env);
      const one = await deeds.breach(w);
      const { plan } = await opens(w, { about: [breachOf(one)] });
      const [{ matter } = { matter: "" }] = plan.about;
      const cites = { document: one.document, extent: paragraph(0) };
      const resting = plansResting(plansOf(w));
      const outside = (within: readonly (typeof TIPS)[]): readonly PlanId[] | null =>
        resting([one.document], within, [TIPS, DUES]) as readonly PlanId[] | null;
      assert.deepEqual(outside([DUES]), []);
      const promised = { basis: "commitment", date: on("2027-02-01"), cites };
      await writes(w, plan.plan, option([matter], { dates: [date("They promised it", promised)] }));
      assert.deepEqual([outside([DUES]), outside([TIPS])], [[plan.plan], []]);
    },
});
