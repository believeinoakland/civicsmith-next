// What may be filed about a published case, by whom, and what is refused for its form.
import assert from "node:assert/strict";
import { DAY } from "@civicsmith/clock";
import type { RefusalFact } from "@civicsmith/kernel-ops";
import { casesObject } from "@civicsmith/workers-test/cases";
import { TIPS } from "@civicsmith/world-docket";
import { MINUTES, OFFICE, publish } from "@civicsmith/world-docket/cases";
import { DOCKET_TEXT_MAX, type FilingStated, fileToDocket, judgeOutline, subjectsNamed } from "../../contract.ts";
import { type World, world } from "./world.ts";

const NAME = { who: "other", name: "The Harbor Post" } as const;

/** The code a filing is refused with, and the facts it tells, as `field=code` or `name=value`. */
async function told(w: World, states: FilingStated, document: string | null): Promise<string> {
  const answer = (await w.ask("ann", fileToDocket, { states: states as never, rests: w.on(document) })) as {
    readonly ok: boolean;
    readonly code?: string;
    readonly facts?: readonly RefusalFact[];
  };
  if (answer.ok) return "filed";
  return [answer.code, ...(answer.facts ?? []).map((one) => `${one.name}=${one.code ?? one.value}`)].join(" ");
}

export const Cases = casesObject({
  // canon:x05w58 — Any member files to the team's record; only an owner places an entry in public, with their registered key
  // canon:8ja28f — An outside response is captured with its grade and an archive copy, and a member chooses where it goes, with a reason
  "any member who holds contribute files, whether or not they joined the project, and it goes where they choose":
    async (state, env) => {
      const w = await world(state, env);
      const document = await w.read(w.letter());
      const response = w.states("response");
      assert.equal(await w.filing(response, w.on(document), "unsigned"), "not_a_session");
      assert.equal(await w.filing(response, w.on(document), "run"), "assistant_fenced");
      w.here.idle.add("dee");
      assert.equal(await w.filing(response, w.on(document), "dee"), "capability_missing");
      w.here.idle.delete("dee");
      assert.equal(await w.filing(response, w.on(document), "dee"), "to_place");

      const reaction = (on: "record_only" | "public") => w.states("reaction", { where: { on } });
      assert.equal(await w.filing(reaction("record_only"), w.on(await w.fetched("post", w.letter()))), "record_only");
      assert.equal(await w.filing(reaction("public"), w.on(await w.fetched("other", w.letter()))), "to_place");
      const both = w.states("reaction", { where: { on: "both", note: "We answered them by phone." } });
      assert.equal(await w.filing(both, w.on(await w.fetched("third", w.letter()))), "to_place");
      assert.equal(await w.filing(w.states("outcome"), null), "to_place");
      assert.equal(await w.filing(w.states("disclosure"), null), "to_place");
    },

  // canon:8z96g9 — Every docket entry is dated, attributed, names its edition and has a captured copy; checks are on form, never merit
  "a filing is refused for its form alone, and the refusal tells which part, and of a long text its size and bound":
    async (state, env) => {
      const w = await world(state, env);
      const early = w.today();
      await w.pass(2 * DAY);
      const document = await w.read(w.letter());
      const { response, reaction, outcome } = {
        response: (over: Partial<Extract<FilingStated, { kind: "response" }>>) => w.states("response", over),
        reaction: (over: Partial<Extract<FilingStated, { kind: "reaction" }>>) => w.states("reaction", over),
        outcome: (over: Partial<Extract<FilingStated, { kind: "outcome" }>>) => w.states("outcome", over),
      };
      const tomorrow = new Date(w.clock.now() + DAY).toISOString().slice(0, 10);
      const before = new Date(Date.parse(early) - DAY).toISOString().slice(0, 10);
      const subject = (name: string) => ({ who: "subject", name }) as const;
      const long = "a".repeat(DOCKET_TEXT_MAX.reason + 1);
      const rows: readonly (readonly [FilingStated, string | null, string])[] = [
        [response({ case: "CASE-2026-zzzzzzzzzzzzzzzz" as never }), document, "case_unknown"],
        [response({ edition: 7 }), document, "edition_unknown edition=7"],
        [response({}), "INFO-2026-zzzzzzzzzzzzzzzz", "document_unknown field=document"],
        [response({}), null, "document_missing field=document"],
        [response({ from: subject("Harbor Commission") }), document, "not_named_in_case field=from edition=1"],
        // Part of a longer word names nobody.
        [response({ from: subject("Whit") }), document, "not_named_in_case field=from edition=1"],
        [response({ from: { who: "holder", name: "Kim Lee", grant: 9 } }), document, "no_standing field=from entry=9"],
        [response({ from: subject(`${OFFICE}\nand others`) }), document, "text_malformed field=from"],
        [response({ where: { on: "record_only" } }), document, "must_be_listed field=where"],
        [response({ received: "2026-02-30" }), document, "day_malformed field=received"],
        [response({ received: tomorrow }), document, "day_malformed field=received"],
        [response({ received: before }), document, "day_malformed field=received"],
        [response({ reason: " \n " }), document, "text_malformed field=reason"],
        [
          response({ reason: long }),
          document,
          `text_malformed field=reason size=${long.length} bound=${long.length - 1}`,
        ],
        [response({ origin: "" }), document, "text_malformed field=origin"],
        [
          response({ inPlaceOf: "DFIL-2026-zzzzzzzzzzzzzzzz" as never }),
          document,
          "nothing_replaced field=in_place_of",
        ],
        [reaction({ where: { on: "both", note: "" } }), document, "text_malformed field=note"],
        [reaction({ summary: { words: "", drafted: null } }), document, "text_malformed field=summary"],
        [outcome({ on: tomorrow }), null, "day_malformed field=on"],
        [outcome({ says: "" }), null, "text_malformed field=says"],
        // Something said before the edition came out may be a statement or a reaction, and is no response to it.
        [reaction({ received: before }), document, "filed"],
      ];
      for (const [states, rests, answer] of rows) assert.equal(await told(w, states, rests), answer, answer);
      assert.equal(
        await w.atDoor("ann", "file_to_docket", { states: { kind: "response" }, rests: null }),
        "arguments_malformed",
      );
    },

  // canon:ta9082 — The subject named in a case has standing, and a team may grant it to others
  "a response is from whom the edition names, or from a holder until the day their standing ended": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    assert.deepEqual(subjectsNamed(w.docket, w.edition), { ok: true, value: [OFFICE, "Dana Whitfield"] });
    const refused = subjectsNamed(w.docket, { ...w.edition, edition: 2 });
    assert.equal(!refused.ok && refused.code, "edition_unknown");
    // An office is named by what the case states of its acts, though no finding is said to be against it.
    const finding = await w.claimed("pier", "The lease was signed without a vote", MINUTES);
    const determined = await publish(w, { project: TIPS, findings: [finding], determined: [OFFICE, OFFICE] });
    assert.deepEqual(subjectsNamed(w.docket, determined), { ok: true, value: [OFFICE] });

    const holder = "Kim Lee";
    const reason = "She speaks for the tenants.";
    const grant = await w.placed({ kind: "standing_granted", shelf: "listed", holder, reason });
    const from = { who: "holder", name: holder, grant } as const;
    const response = async (over: object) =>
      w.filing(w.states("response", { from, ...over }), w.on(await w.read(w.letter())));
    assert.equal(await response({}), "to_place");
    assert.equal(await response({ from: { ...from, name: "Kim Li" } }), "no_standing");
    const last = w.today();
    await w.placed({ kind: "standing_withdrawn", shelf: "listed", grant, reason: "She moved away." });
    await w.pass(DAY);
    // What came that day came while the standing held, though it is filed later; the arrival is still to be told of it.
    assert.equal(await response({ received: last }), "to_place");
    assert.equal(await response({}), "no_standing");
  },

  // canon:yw3b6b — A hidden project answers as an id that names nothing
  "the same is filed once on an edition, by whomever, and a filing the caller may not see is told of to nobody": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    const statement = w.states("statement");
    const { filing } = await w.file(statement, w.on(document));
    const again = await w.ask("bo", fileToDocket, { states: statement as never, rests: w.on(document) });
    assert.deepEqual(again, { ok: false, code: "filed_already", items: [filing] });
    const spaced = { who: "subject", name: ` ${OFFICE.replace(" ", "  ")}` } as const;
    assert.equal(await w.filing(w.states("statement", { from: spaced }), w.on(document)), "filed_already");
    // As another kind, or from somebody else, it is another filing.
    assert.equal(await w.filing(w.states("disclosure"), w.on(document)), "to_place");
    const dana = { who: "subject", name: "Dana Whitfield" } as const;
    assert.equal(await w.filing(w.states("statement", { from: dana }), w.on(document)), "to_place");

    await w.limit(document, [TIPS]);
    assert.equal(await w.filing(statement, w.on(document), "bo"), "filed_already");
    assert.equal(await w.filing(statement, w.on(document), "cy"), "document_unknown");
  },

  // canon:3r4djs — How responses are found and placed after publication
  "an outline is refused with what filing it would be, as far as it tells, and nothing for want of a document": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const document = await w.read(w.letter());
    const ctx = await w.as("team");
    const outline = (given: object, on: string | null = document) => {
      const judged = judgeOutline(w.docket, ctx, { document: on, ...given } as never);
      return judged.ok ? "nothing" : judged.code;
    };
    const said = (kind: string, from: object) => ({ ...w.edition, kind, from });
    assert.equal(outline(said("response", { who: "subject", name: OFFICE })), "nothing");
    assert.equal(outline(said("response", { who: "subject", name: "Harbor Commission" }), null), "not_named_in_case");
    assert.equal(outline(said("response", { who: "holder", name: "Kim Lee", grant: 3 }), null), "no_standing");
    // What no member could file is no reaction and no statement.
    assert.equal(outline(said("reaction", { who: "subject", name: OFFICE })), "must_be_listed");
    assert.equal(outline(said("statement", NAME)), "no_standing");
    assert.equal(outline({ states: w.states("response", { received: "2026-13-01" }) }, null), "day_malformed");
    assert.equal(outline({ states: w.states("response") }, null), "nothing");
    await w.file(w.states("response"), w.on(document));
    assert.equal(outline({ states: w.states("response") }), "filed_already");
    assert.equal(outline(said("response", { who: "subject", name: OFFICE })), "filed_already");
  },
});
