// The clerk's certificate as an office handed it to a member: it counts once one member says from whom and on what day, and
// a second has looked at it and agrees; who may say, agree and take back; and when the words fall. Ann and Bo take part in
// the project, and Cy doesn't.
import assert from "node:assert/strict";
import { askHold, transact } from "@civicsmith/kernel-store";
import { casesObject } from "@civicsmith/workers-test/cases";
import { DUES, type Who, type World } from "@civicsmith/world";
import { bring, capture, limit } from "@civicsmith/world/intake-capture";
import { passage } from "@civicsmith/world/slice-content";
import {
  agreeHanded,
  answersWrote,
  NORM_ANSWERS_PACKAGE,
  normStatement,
  removeAnswers,
  sayHanded,
  takeBackHanded,
} from "../../contract.ts";
import { begun, expunge, type Lays, laid, laying, type Of, questionOf, read, whyOf } from "./support.ts";
import { answersOf, blind, storeOf, unnamed, world } from "./world.ts";

const CERTIFIED = "10 March 2026.\n\nI certify:\n\nNo vote was taken.";
const FROM = "the Town Clerk's office";
const ON = "2026-03-11";
/** The certificate laid before whether a vote came first, as what the keeper wrote. */
const keeping = async (w: World, document: string): Promise<Lays> => {
  const lays = await laying(w, document, "clerks_certificate", 2, [1]);
  return { ...lays, lays: "keeper", of: { ...lays.of, dated: await passage(w, document, 0) } } as never as Lays;
};
async function begin(w: World) {
  const { of, contract: paper } = await begun(w);
  await laid(w, of, "over_limit", await laying(w, paper, "signed_contract", 1, [0]));
  const { document } = await bring(w, CERTIFIED);
  await laid(w, of, "approved_first", await keeping(w, document));
  const say = (from = FROM, on = ON, document_: string = document) => ({ ...of, document: document_, from, on });
  const shown = async (who: Who = "ann") => handedIn(await read(w, of, who));
  const word = async () => String((await shown())?.said?.act);
  const why = async () => whyOf(await read(w, of), "approved_first");
  return { of, paper, document: String(document), say, shown, word, why };
}
const handedIn = (norm: Awaited<ReturnType<typeof read>>) =>
  questionOf(norm, "approved_first")?.laid.find(({ is }) => is === "stands")?.handed ?? null;
const named = (of: Of, document: string, word: string) => ({ ...of, document, word });

export const Cases = casesObject({
  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:6yerxn — A member takes every act that commits the team
  "a certificate that was handed over counts once a second member agrees, and no more once either takes that back":
    async (state, env) => {
      const w = world(state, env);
      const { of, document, say, shown, word, why } = await begin(w);
      assert.deepEqual(await why(), ["handing_unsaid"]);
      const before = await shown();
      assert.deepEqual([before?.said, before?.maySay, before?.mayAgree, before?.mayTakeBack], [null, true, false, []]);
      const refused = (args: ReturnType<typeof say>, who: Who = "ann") => w.refused(who, sayHanded, args);
      assert.equal(await refused(say("@Bo")), "handed_by_member");
      assert.equal(await refused(say("The council broke the law.")), "words_accuse");
      assert.equal(await refused(say("the office\nof the clerk")), "text_malformed");
      assert.equal(await refused(say(FROM, "2099-01-01")), "handed_day_refused");
      assert.equal(await refused(say(FROM, "in March")), "handed_day_refused");
      assert.equal(await refused(say(FROM, "2026-02-30")), "handed_day_refused");
      assert.equal(await refused(say(FROM, ON, of.event)), "handed_not_asked");
      assert.equal(await refused(say(), "cy"), "event_unknown");

      await w.done("ann", sayHanded, say());
      const act = await word();
      assert.deepEqual(await why(), ["handing_unagreed"]);
      const [ann, bo] = [await shown(), await shown("bo")];
      assert.deepEqual([ann?.said?.from.words, ann?.said?.on, ann?.said?.by], [FROM, ON, "ann"]);
      assert.deepEqual([ann?.maySay, ann?.mayAgree, ann?.mayTakeBack], [true, false, [act]]);
      assert.deepEqual([bo?.maySay, bo?.mayAgree, bo?.mayTakeBack], [false, true, []]);
      assert.equal(await refused(say(), "bo"), "handed_said_already");
      const agreeing = (who: Who, one = act) => w.refused(who, agreeHanded, named(of, document, one));
      assert.equal(await agreeing("ann"), "handed_own_word");
      assert.equal(await agreeing("bo", "another"), "handed_changed");
      assert.equal(await w.refused("bo", takeBackHanded, named(of, document, act)), "handed_not_yours");

      const { norm } = await w.done("bo", agreeHanded, named(of, document, act));
      const reads = questionOf(norm, "approved_first")?.reads;
      assert.deepEqual(
        [reads?.reads, reads?.handed],
        ["no", [{ calls: "the Town Clerk's certificate", from: FROM, on: ON }]],
      );
      assert.equal(await agreeing("bo"), "handed_agreed_already");
      const second = String((await shown())?.agreed?.act);
      await w.done("bo", takeBackHanded, named(of, document, second));
      assert.deepEqual(await why(), ["handing_unagreed"]);
      await w.done("bo", agreeHanded, named(of, document, act));
      assert.deepEqual(await why(), []);

      // Laid anew the paper keeps both words; with another word of the first the agreement is gone.
      const other = { ...(await keeping(w, document)), of: { ...(await keeping(w, document)).of, dated: null } };
      await laid(w, of, "approved_first", other);
      assert.equal((await shown())?.agreed?.by, "bo");
      await w.done("ann", sayHanded, say("the clerk at the counter"));
      assert.deepEqual([(await shown())?.agreed, await why()], [null, ["handing_unagreed"]]);
      await w.done("ann", takeBackHanded, named(of, document, await word()));
      assert.deepEqual(await why(), ["handing_unsaid"]);
    },

  // canon:g7b99s — That something wasn't done counts as shown only where the record for it is complete for those days
  // canon:yt47r5 — A detail about a source is shown only by consent or if already public
  "outside the team a paper is told as handed over only once two agree and its source may be named, and nobody is asked of one that was fetched":
    async (state, env) => {
      const w = world(state, env);
      const { of, paper, document, say, shown, word } = await begin(w);
      const ann = await w.as("ann");
      const told = () => {
        const out = normStatement(answersOf(w), ann, of, () => true);
        return out.ok
          ? out.value.states.from.answers.flatMap(({ keeper }) => keeper.map(({ of: its }) => its.had))
          : out.code;
      };
      // Nothing but the certificate is asked of a statement once the contract was read for each question.
      await laid(w, of, "with_public_body", await laying(w, paper, "signed_contract", 2, [0]));
      await w.done("ann", sayHanded, say());
      assert.deepEqual(told(), ["otherwise"]);
      await w.done("bo", agreeHanded, named(of, document, await word()));
      assert.deepEqual(told(), [{ handed: { from: FROM, on: ON, agreed: true } }]);
      unnamed.set(w, (one) => one === document);
      assert.equal((await shown())?.closed, "source_unnamed");
      assert.equal(await w.refused("ann", sayHanded, say()), "handed_source_unnamed");
      assert.equal(JSON.stringify(told()).includes("Clerk"), false);
      // Bo may not see what it was made from: he is asked as of any paper, and nothing of it goes outside all the same.
      blind.set(w, "bo");
      const his = await shown("bo");
      assert.deepEqual([his?.closed, his?.said?.on, his?.mayTakeBack.length], [null, ON, 1]);
      await w.done("bo", takeBackHanded, named(of, document, String(his?.agreed?.act)));
      await w.done("bo", agreeHanded, named(of, document, await word()));
      assert.equal(JSON.stringify(told()).includes("Clerk"), false);

      const { document: fetched } = await capture(
        w,
        "https://news.example.org/certificate",
        `${CERTIFIED}\n\nBy hand.`,
      );
      await laid(w, of, "approved_first", await keeping(w, fetched));
      assert.equal(await w.refused("ann", sayHanded, say(FROM, ON, fetched)), "handed_fetched");
    },

  // canon:d5kpaf — An expunging leaves a tombstone, never the content
  // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
  "the words stand when a member leaves, go when they or the paper are expunged, and are told to nobody who isn't told of the paper":
    async (state, env) => {
      const w = world(state, env);
      const { of, document, say, shown, word, why } = await begin(w);
      await w.done("ann", sayHanded, say());
      await w.done("bo", agreeHanded, named(of, document, await word()));
      const second = String((await shown())?.agreed?.act);
      const bo = w.here.members.get("bo") ?? assert.fail("Bo is no member");
      w.here.members.set("bo", { ...bo, active: false });
      assert.deepEqual([await why(), (await shown())?.mayTakeBack], [[], [await word(), second]]);
      for (const one of ["cy", "dee"]) w.here.members.set(one, { ...bo, active: false });
      assert.deepEqual([await why(), (await shown())?.closed], [[], "team_of_one"]);
      for (const one of ["bo", "cy", "dee"]) w.here.members.set(one, { ...bo, active: true });

      // Another paper, limited to a project in which Bo takes no part: it counts for nothing here, and he is told nothing of it.
      const { document: other } = await bring(w, "11 March 2026.\n\nI certify:\n\nNo vote was taken.");
      await laid(w, of, "approved_first", await keeping(w, other));
      const { norm } = await w.done("ann", sayHanded, say("the clerk of the harbor desk", ON, other));
      const its = questionOf(norm, "approved_first")?.laid.find(({ documents }) => documents[0]?.document === other);
      const act = String(its?.handed?.said?.act);
      await limit(w, other, [DUES]);
      assert.equal(await w.refused("bo", agreeHanded, named(of, other, act)), "handed_not_asked");
      assert.equal(await w.refused("bo", takeBackHanded, named(of, other, act)), "handed_changed");
      assert.equal(JSON.stringify(await read(w, of, "bo")).includes("harbor desk"), false);
      await w.pass(25 * 60 * 60 * 1000);

      const ann = await w.as("ann");
      const first = await word();
      assert.equal(answersWrote(answersOf(w), ann, first)?.stands, true);
      const by = { producedBy: { component: NORM_ANSWERS_PACKAGE.name, version: "0" }, actor: ann.caller };
      await askHold(storeOf(w), { form: "bundle", bundle: of.project as never }, (hold) =>
        transact(storeOf(w), by, (tx) => {
          const on = { ground: { ground: "unlawful_to_hold" }, hold, reason: "It may not be held." } as const;
          return { ok: true, value: removeAnswers(answersOf(w), tx, ann, [first], on) };
        }),
      );
      assert.deepEqual(await why(), ["handing_unsaid"]);
      await w.done("ann", sayHanded, say("the clerk of the Whistlejack desk"));
      await expunge(w, document);
      await w.pass(25 * 60 * 60 * 1000);
      assert.deepEqual(w.keeps(NORM_ANSWERS_PACKAGE, "Whistlejack"), []);
    },
});
