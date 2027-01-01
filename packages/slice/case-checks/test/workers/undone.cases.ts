// A whole case that says that the office undid the act, over a second slot filled by hand: the letter that shows it comes
// along, for that alone, and what is quoted of it is held to the text it travels with.
import assert from "node:assert/strict";
import type { WordsRead } from "@civicsmith/found-rule-questions";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { RuleOf } from "@civicsmith/slice-case-check-forms";
import { drawCaseId } from "@civicsmith/slice-publication";
import { casesObject } from "@civicsmith/workers-test/cases";
import { value } from "@civicsmith/world";
import { capture } from "@civicsmith/world/intake-capture";
import { paragraph } from "@civicsmith/world/slice-content";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { determinedOn, RULE } from "./ruled.ts";
import { choosing, composed, drafted, finding, judged, wants, worded } from "./support.ts";
import { NOTHING_DETERMINED, slotsOf, world } from "./world.ts";

const CHOSEN: RuleOf = { determination: "DETR-2026-2k7m2p9qa3xtn6bw" as Id<string>, norm: RULE, portion: null };
const SAID = ["The Port Board cancels the lease.", "Given on 4 August 2026."] as const;

export const Cases = casesObject({
  // canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  // canon:k90vzg — Each finding is confirmed on import by recreating it from the case file
  "the letter that shows an act undone goes with the case for that alone, and words that it doesn't hold are found":
    async (state, env) => {
      const w = world(state, env);
      const { document: lease } = await capture(w, "https://port.example.gov/lease", "The lease runs for ten years.");
      const { document: letter } = await capture(w, "https://port.example.gov/letter", SAID.join("\n\n"));
      const question = await finding(w, [lease]);
      const slots = slotsOf(w);
      const its = [{ document: letter, findings: [question as never], rows: [] }];
      slots.could = its;
      // It is asked of by no rule, and brought by none.
      slots.settles = (can) => ({ brings: can.mayGo(letter, null) ? its : [], holdBack: [] });
      const draft = await drafted(w, [question], [lease, letter]);
      const as = { case: value(drawCaseId(publicationOf(w))), edition: 1 };
      const stating = async (shown: string) => {
        slots.stating = (stated) => {
          const listed = stated.listed(letter);
          const read = (n: 0 | 1, words: string): WordsRead<Id<string>> | "waits" | null =>
            stated.asCarried({ passage: { document: letter, extent: paragraph(n) as never }, words, text: "own" });
          const [shows, dated] = [read(0, shown), read(1, SAID[1])];
          if (listed === null || shows === null || dated === null || shows === "waits" || dated === "waits")
            return NOTHING_DETERMINED;
          const inCase = (one: WordsRead<Id<string>>) => ({
            ...one,
            passage: { ...one.passage, document: listed.sha256 },
          });
          return {
            ...NOTHING_DETERMINED,
            determinations: [determinedOn(question)],
            carried: ["ACT-one"],
            outcomes: [
              {
                is: "undone",
                on: "2026-08-04",
                says: "The Board canceled the lease",
                shownBy: [{ to: "material", material: listed.sha256 }],
                carriedBy: { level: "team" },
                carriedAt: "2026-01-01T00:00:00Z" as Instant,
                breach: { determination: 0, norm: 0 },
                shows: inCase(shows),
                dated: inCase(dated),
              },
            ],
          };
        };
        const made = await composed(w, draft, { as }, "ann", choosing([CHOSEN], worded(question)));
        const document = made.document ?? assert.fail(wants(made).join());
        return { document, checks: (await judged(w, made)).faults.map(({ check }) => check) };
      };
      const { document, checks } = await stating(SAID[0]);
      const listed = document.materials.find((one) => one.document === letter);
      const [one] = document.outcomes;
      assert.ok(one?.is === "undone" && listed !== undefined && one.shows.passage.document === listed.sha256);
      assert.equal(one.shows.words, SAID[0]);
      for (const check of ["evidence_unreached", "material_unlisted", "answer_words_differ"] as const)
        assert.equal(checks.includes(check), false, check);
      const other = await stating("The Port Board cancels the permit.");
      assert.ok(other.checks.includes("answer_words_differ"));
    },
});
