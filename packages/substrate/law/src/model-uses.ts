// What law's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);

const law = text("The law's id.");

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  law_addresses_of: {
    purpose:
      "Find every citation and portion a provision has been held under, through renumbering and recodification. `holds` tells what lies at each: the provision, `more` (a section or law that it lies in: its own number there isn't known, so don't state one), a part of it, or undetermined.",
    args: record("The provision.", {
      norm: law,
      path: orNull(text("The portion's path; null for the whole law.")),
    }),
  },
  law_ranks: {
    purpose: "Read the rank of several laws side by side, as the jurisdiction states it. It never says which governs.",
    args: record("The laws.", { norms: list("The laws' ids.", law, { least: 2, most: 200 }) }),
  },
  read_law_provision: {
    purpose:
      "Read a law's provision as it stood on a date. `removed` in `inForce` names a document from which something was removed that bore on whether the provision was in force, and `relatedRemoved` one that bore on an exception or a definition, each with the day: say so. `undone` names later events that had reversed or amended what the provision, or another version of its law, rests on, and `relatedUndone` what an exception or a definition does, and when they were withdrawn as recorded by mistake: say that they count no more. `related_undetermined` in `limits` tells that an exception, a definition or a reference may not apply, or only to a part: say which, by the portion it names.",
    args: record("The provision and the date.", {
      norm: law,
      path: text("The portion's path."),
      date: day("The date it is read on"),
    }),
  },
  laws: {
    purpose: "List the laws held, by kind or issuer.",
    args: record("Which laws.", {
      kind: orNull(word("The kind of law; null for all three.", ["statute", "regulation", "ordinance"])),
      issuer: orNull(text("The issuer's entity id; null for every one.")),
      after,
      limit: limit(200),
    }),
  },
};
