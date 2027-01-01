// The check of a member's own words in their own hidden project, and by it where one sentence ends and how each stands
// to the record.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { id, MINE, TIPS, value, type Who, type World } from "@civicsmith/world";
import { entity } from "@civicsmith/world/substrate-entities";
import { checkOwnWords, FILINGS_PACKAGE, ownWordsChecker, type SentenceMark } from "../../contract.ts";
import { findingOf, letter, mark } from "./cited.ts";
import { filingsOf, opened, world } from "./world.ts";

type Marks = readonly Omit<SentenceMark, "resolved">[];
const bare = (...marks: readonly SentenceMark[]): Marks => marks.map(({ resolved: _, ...one }) => one);
const asking = (words: string, marks: Marks = [], more: object = {}) => ({
  ...{ project: String(MINE), words, marks, language: "en" },
  ...more,
});
const checking = async (w: World, words: string, marks: Marks = [], more: object = {}) =>
  (await w.done("ann", checkOwnWords, asking(words, marks, more))).sentences;

export const Cases = casesObject({
  // canon:tanrdb — Civicsmith must not be weaponized by those with a policy agenda; it only assesses whether positions are supported
  // canon:wh5t51 — A statement of fact the record contradicts is not sent, and a member's own opinion or question is never flagged
  "each claim and position of a member's own words is supported, not supported or contradicted, however it is stated":
    async (state, env) => {
      const w = world(state, env);
      const { asked } = await findingOf(w, { project: MINE });
      const cites = [{ finding: asked }];
      const said = [
        ["The lease was approved without a vote.", "fact", cites],
        ["The board approved it on March 3, 2026, for $4,200.", "fact", cites],
        ["The board approved it on March 9, 2026.", "opinion", cites],
        ["The lease was not approved without a vote.", "opinion", cites],
        ["Somebody ought to say why.", "opinion", []],
        ["The rent was never paid.", "fact", []],
      ] as const;
      const marks = bare(...said.map(([words, as, on]) => mark(words, { as, cites: on })));
      const sentences = await checking(w, said.map(([words]) => words).join(" "), marks);
      assert.deepEqual(
        sentences.map((one) => [one.words, one.as]),
        said.map(([words, as]) => [words, as]),
      );
      assert.deepEqual(
        sentences.map((one) => [one.stands, one.faults.map(({ code, said: of }) => [code, of])]),
        [
          ["supported", []],
          ["supported", []],
          ["not_supported", [["sentence_fact_not_cited", "March 9, 2026"]]],
          ["contradicted", [["sentence_contradicted", null]]],
          ["not_supported", []],
          ["not_supported", [["sentence_unsupported", null]]],
        ],
      );
      // `slice/project-journal` is given the same, by the slot it keeps the words by.
      const same = await ownWordsChecker(filingsOf(w))(
        await w.as("ann"),
        asking(said[0][0], marks.slice(0, 1) as never),
      );
      assert.deepEqual(value(same), [sentences[0]]);
      // A check in another language is not said to have borne anything out.
      const spoken = ["El contrato fue aprobado.", "Creemos que los elefantes dirigen el puerto."] as const;
      const spanish = bare(mark(spoken[0], { cites }), mark(spoken[1], { as: "opinion", cites }));
      assert.deepEqual(
        (await checking(w, spoken.join(" "), spanish, { language: "es-MX" })).map((one) => [
          one.stands,
          one.faults.map(({ code }) => code),
        ]),
        spoken.map(() => ["not_supported", ["language_unread"]]),
      );
    },

  // canon:rdj7v6 — The advocacy check is on a member's own text, kept in their hidden project and never the team's act
  "own words are checked in the caller's own hidden project alone, and leave nothing behind": async (state, env) => {
    const w = world(state, env);
    const office = await entity(w, "office", "Harbour Master");
    const action = await opened(w, office);
    const entry = await letter(w, action, "2026-05-03");
    const words = "I wrote to zanzibar on May 3, 2026.";
    const marks = bare(mark(words, { cites: [{ entry }] }));
    const [one] = await checking(w, words, marks);
    assert.deepEqual([one?.cites, one?.faults.map(({ said }) => said)], [[{ entry }], []]);
    await w.settle();
    assert.deepEqual([w.keeps(FILINGS_PACKAGE, "zanzibar"), w.requests], [[], []]);

    const refused = (who: Who, project: string) => w.refused(who, checkOwnWords, asking("It rained.", [], { project }));
    // Somebody else's hidden project answers as none does; one that others joined is no matter of one's own.
    assert.deepEqual(
      [await refused("bo", "PROJ-2026-zzzzzzzzzzzzzzzz"), await refused("bo", MINE), await refused("ann", TIPS)],
      ["project_absent", "project_absent", "not_own_hidden"],
    );
    const code = (of: object) => w.refused("ann", checkOwnWords, { ...asking("It rained."), ...of });
    assert.deepEqual(
      [
        await code({ language: "not a tag" }),
        await code({ words: "  " }),
        await code({ marks: bare(mark("It snowed.")) }),
        await code({ marks: bare(mark("It rained.", { cites: [{ withheld: 0 }] })) }),
        await code({
          marks: bare(mark("It rained.", { cites: [{ determination: id("DETR-2026-zzzzzzzzzzzzzzzz") }] })),
        }),
      ],
      ["language_malformed", "text_malformed", "sentence_unknown", "sentence_unknown", "determination_unknown"],
    );
  },

  // canon:33kt9c — Every filing and communication gets the sentence-by-sentence check a case's account gets
  "a sentence ends where one ends, and not at an abbreviation, an initial, a list's number or a line that goes on":
    async (state, env) => {
      const w = world(state, env);
      const words = [
        "# The lease of the pier",
        "Mr. J. Smith wrote on Sept. 4, under Ord. No. 7, that the board broke\nthe law. Did it? “It did.” So he said.",
        "",
        "1. Send every lease.",
        "2. Say who signed it",
        "3. Under Test Stat. § 1.100, Ellery Watch asks for them. Please answer.",
        "- Send every lease.",
        "",
        "---",
        "契約は公開されていない。理由は何か？",
      ].join("\n");
      assert.deepEqual(
        (await checking(w, words)).map((one) => one.words),
        [
          "# The lease of the pier",
          "Mr. J. Smith wrote on Sept. 4, under Ord. No. 7, that the board broke\nthe law.",
          ...["Did it?", "“It did.”", "So he said.", "1. Send every lease.", "2. Say who signed it"],
          ...["3. Under Test Stat. § 1.100, Ellery Watch asks for them.", "Please answer."],
          ...["- Send every lease.", "契約は公開されていない。", "理由は何か？"],
        ],
      );
    },
});
