// What a member typed into an action, and Civicsmith sets into its letter: whoever approves is asked about it like the
// writer's own words, but for the day of a date, and a law that the record holds as a rule by that number.
import assert from "node:assert/strict";
import { stateClock } from "@civicsmith/slice-action-dates";
import { actionOf } from "@civicsmith/slice-action-keeping";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { oneOfEach } from "@civicsmith/world-actions/cases";
import { beforeApproving } from "../../contract.ts";
import { prepare, revise } from "./saying.ts";
import { actionsOf, opened, words, world, wrote } from "./world.ts";

export const Cases = casesObject({
  // canon:v0sc9r — The member resolves each sentence pointed out; one that says whether a rule was followed, accuses a person or an office, or gives itself out as Civicsmith's is refused until it is rewritten
  "a law and the words of a date that a member typed are asked about, and not the day, nor a law held as a rule by that number":
    async (state, env) => {
      const w = world(state, env);
      const { office, norm } = await oneOfEach(w);
      const law = (citation: string, of: string | null) => ({
        ...{ law: null, level: "local", citation: words(citation), norm: of },
      });
      const held = law("P.E.B.L. § 21", norm);
      const action = await opened(w, office, { laws: [held] as never });
      const dated = async (says: string, on: string) => {
        const basis = { basis: "window", date: { value: on, precision: "day", zone: "America/Halifax" } };
        const states = { says: words(says), basis, owedBy: "them", law: null, proposed: null } as const;
        await w.done("ann", stateClock, { action, entry: null, states });
      };
      const laws = async (now: readonly object[]) => {
        const { seen } = value(actionOf(actionsOf(w), await w.as("ann"), action));
        const says = { laws: now as never };
        value(await wrote(w, action, { write: "says", set: "laws", says, seen, why: words("It changed.") }));
      };
      await dated("their answer", "2027-01-15");
      const letter = "We ask by {{laws}}.\n\nWe wait for {{dates}}.";
      const { text, ...first } = await prepare(w, action, letter);
      const read = ({ sentences }: Pick<typeof first, "sentences">) => sentences.map((one) => one.words);
      const asked = async () =>
        (await w.done("ann", beforeApproving, { text })).stays.map(({ sentence, missing }) => [sentence, missing]);
      const byRule = "We ask by P.E.B.L. § 21.";
      assert.deepEqual(read(first), [byRule, "We wait for their answer: 2027-01-15."]);
      assert.deepEqual(await asked(), []);

      await dated("the $500 fee", "2027-02-01");
      const second = await revise(w, text, letter);
      const fee = "We wait for their answer: 2027-01-15; the $500 fee: 2027-02-01.";
      assert.deepEqual(read(second), [byRule, fee]);
      assert.deepEqual(await asked(), [[fee, "$500"]]);

      // One that no rule of the record is named for; and one that is named as a rule with another number.
      await laws([held, law("P.E.B.L. § 4", null)]);
      const both = "We ask by P.E.B.L. § 21; P.E.B.L. § 4.";
      assert.deepEqual(read(await revise(w, text, letter)), [both, fee]);
      const four = (await asked())[0];
      assert.deepEqual([four?.[0], /\b4\b/.test(four?.[1] ?? "")], [both, true]);
      await laws([law("P.E.B.L. § 4", norm)]);
      const other = "We ask by P.E.B.L. § 4.";
      assert.deepEqual(read(await revise(w, text, letter)), [other, fee]);
      assert.deepEqual(
        (await asked()).map(([sentence]) => sentence),
        [other, fee],
      );
    },
});
