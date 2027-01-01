// What a letter says of a date whose day wasn't found in the words cited for it: nothing, and no answer is asked by it.
import assert from "node:assert/strict";
import type { ActionId } from "@civicsmith/slice-action";
import { registerDayReader, stateClock } from "@civicsmith/slice-action-dates";
import { askForDate, attest } from "@civicsmith/substrate-time";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, value, type Who, type World } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { daysReadOf } from "@civicsmith/world/substrate-time";
import { type OneOfEach, oneOfEach } from "@civicsmith/world-actions/cases";
import { beforeApproving, beforePreparing } from "../../contract.ts";
import { beforeEvent, meetingIn } from "./cited.ts";
import { datesOf } from "./family.ts";
import { OWN, prepare, readAs } from "./saying.ts";
import { opened, words, world } from "./world.ts";

/** What a case says of whether the passage of a document gives the day of a date: that can't be told, until it does. */
function passagesOf(w: World) {
  const found = new Map<string, boolean | null>();
  value(registerDayReader(datesOf(w), (_ctx, { document }) => found.get(document) ?? null));
  return found;
}
const ACCOUNT = { for: "account", audience: "the_office" } as const;
const START = { tier: "file_with_caution" } as const;
/** An action that may give the office an account of what was found. */
const accounting = (w: World, one: OneOfEach) =>
  opened(w, one.office, { ...START, rests: [{ on: { determination: one.determination }, as: "rests_on" }] as never });
const dated = async (w: World, action: ActionId, states: unknown) =>
  (await w.done("ann", stateClock, { action, entry: null, states } as never)).clock.clock;
const promised = (document: string, on = "2027-01-15") => ({
  ...{ says: words("Their answer"), owedBy: "them", law: null, proposed: null },
  basis: {
    ...{ basis: "commitment", date: { value: on, precision: "day", zone: "America/Halifax" } },
    cites: { document, extent: paragraph(0) },
  },
});
/** The codes by which a member's approval would be refused. */
const refused = async (w: World, text: string, who: Who = "ann") =>
  (await w.done(who, beforeApproving, { text })).refusedFor.map(({ code }) => code);

export const Cases = casesObject({
  // canon:8ghvb1 — Undetermined is a first-class answer
  // canon:0a4ywc — Every plan for an infraction offers the violating party the chance to fix and remediate
  "a day that its passage doesn't give fills no blank and asks no answer, and a text on one reads as moved": async (
    state,
    env,
  ) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const action = await accounting(w, await oneOfEach(w));
    const { document } = await bring(w, "The office answers soon.");
    const day = await dated(w, action, promised(document));
    const { text } = await prepare(w, action, "We ask for an answer.", { purpose: ACCOUNT, answerBy: day });
    const now = async () => {
      const { blanks } = await w.done("ann", beforePreparing, { action, purpose: OWN });
      const its = blanks.find(({ name }) => name === "dates");
      return [
        its?.value ?? (its !== undefined && "why" in its && its.why),
        await refused(w, text),
        (await readAs(w, text)).basisMoved,
      ];
    };
    assert.deepEqual(await now(), ["Their answer: 2027-01-15", [], false]);
    gives.set(document, false);
    assert.deepEqual(await now(), ["undetermined", ["answer_day_missing"], true]);
  },

  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "who may not see what gives the day to answer by isn't told that it doesn't": async (state, env) => {
    const w = world(state, env);
    const gives = passagesOf(w);
    const one = await oneOfEach(w);
    const asking = async (states: unknown) => {
      const action = await accounting(w, one);
      const answerBy = await dated(w, action, states);
      return (await prepare(w, action, "We ask for an answer.", { purpose: ACCOUNT, answerBy })).text;
    };
    const { document } = await bring(w, "The office answers soon.", { limitedTo: [DUES] } as never);
    const byPassage = await asking(promised(document));
    const byEvent = await asking(beforeEvent((await meetingIn(w, "2027-01-15", [DUES])).event));
    daysReadOf(w).gives = () => false;
    const byUnfound = await asking(beforeEvent((await meetingIn(w, "2027-01-16", [DUES])).event));
    // Bo reads another day of this one, by a paper that gives it, and isn't told that there is a first that doesn't.
    daysReadOf(w).gives = (on) => on !== "2027-01-18";
    const { event } = await meetingIn(w, "2027-01-18", [DUES]);
    const passage = { document: (await bring(w, "The council meets on 2027-01-19.")).document, extent: paragraph(0) };
    const told = { value: "2027-01-19", precision: "day", zone: "America/Halifax" };
    const { id: datedFact } = await w.done("ann", askForDate, {
      ...{ passage, kind: "meeting", value: told, method: "typed" },
    } as never);
    await w.done("ann", attest, { event, attestation: { datedFact, passage } } as never);
    const byOther = await asking(beforeEvent(event));
    assert.deepEqual(await refused(w, byPassage, "bo"), []);
    gives.set(document, false);
    for (const text of [byPassage, byEvent, byUnfound, byOther])
      assert.deepEqual(await refused(w, text, "bo"), ["text_withheld"]);
    for (const text of [byPassage, byUnfound, byOther])
      assert.deepEqual(await refused(w, text), ["answer_day_missing"]);
  },
});
