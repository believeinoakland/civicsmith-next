// What norms' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { flag, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);

const norm = text("The norm's id.");
const path = orNull(text("The portion's path; null for the whole norm."));

/** What each op tells a model, by the op's name. A norm's kinds and its relations' kinds are registered by the layers
 *  above, so they are named, not listed. */
export const MODEL_USES: Readonly<Record<string, ModelUse>> = {
  norms_in: {
    purpose:
      "List the norms held, by kind, instrument, portion or citation, or only those in force on a date. `removed`, on a norm or a bound of its period, names a document from which something read there was removed, and the day: say so. Where `targetInText` is false, the figure of its target wasn't found in the passage cited for it: say that it is its declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.",
    args: record("Which norms.", {
      kind: orNull(text("The kind of norm, such as statute, policy or court; null for every kind.")),
      instrument: orNull(text("The key of the instrument they are versions of; null for every one.")),
      path: orNull(text("The path of a portion they hold; null for any.")),
      citation: orNull(text("Text their citation holds; null for any.")),
      at: orNull(day("Only those in force on this date; null for all")),
      after,
      limit: limit(200),
    }),
  },
  norm_versions_of: {
    purpose: "List every version held of one instrument, each with its period, oldest first.",
    args: record("The instrument.", { instrument: text("The instrument's key.") }),
  },
  norm_in_force_at: {
    purpose:
      "Find what was in force on a date: whether a norm was, or which version of an instrument. `removed` names a document from which something that bore on the answer was removed, and the day: say so, and that the answer is what is left. `undone` names later events that had reversed or amended a vote or another event behind the norm, or behind another version of it, and when they were withdrawn as recorded by mistake: say that they count no more, and not which version they bore on.",
    args: record("A norm or an instrument, and the date.", {
      norm: orNull(text("The norm's id; null where an instrument is given.")),
      instrument: orNull(text("The instrument's key; null where a norm is given.")),
      path,
      date: day("The date asked about"),
    }),
  },
  norm_relations_of: {
    purpose: "Read how a norm relates to others, such as what amends it or what it refers to.",
    args: record("The norm and which relations.", {
      norm,
      set: text("The set of relations: temporal (amends, repeals and the like), referential, or a layer's own set."),
      side: word("Relations from the norm, to it, or both.", ["from", "to", "both"]),
      withdrawn: flag("Whether withdrawn relations are included."),
      after,
      limit: limit(200),
    }),
  },
  names_of_norms: {
    purpose: "Name norms by their ids: each one's kind, its citation, and whether another norm supersedes it.",
    args: record("The norms.", { ids: list("Their ids, as reads answer them.", text("An id."), { most: 500 }) }),
  },
};
