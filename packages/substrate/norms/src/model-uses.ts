// What norms' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ArgumentShape, type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });
const proposed = (description: string, proposal: ArgumentShape) =>
  record(description, { request: text("The id of the work request this answers."), proposal });

const norm = text("The norm's id.");
const path = orNull(text("The portion's path; null for the whole norm."));
const why = text("Why it is proposed.");

/** What each op tells a model, by the op's name, given the words a force may be. A norm's kinds and its relations'
 *  kinds are registered by the layers above, so they are named, not listed. */
export const modelUses = (forces: readonly string[]): Readonly<Record<string, ModelUse>> => ({
  read_norm: {
    purpose: "Read a norm, such as a law, policy, standard or judgment: its portions, their force and whom it binds.",
    args: record("The norm.", { norm }),
  },
  norms_in: {
    purpose: "List the norms held, by kind, instrument, portion or citation, or only those in force on a date.",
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
    purpose: "Find what was in force on a date: whether a norm was, or which version of an instrument.",
    args: record("A norm or an instrument, and the date.", {
      norm: orNull(text("The norm's id; null where an instrument is given.")),
      instrument: orNull(text("The instrument's key; null where a norm is given.")),
      path,
      date: day("The date asked about"),
    }),
  },
  norm_binds_at: {
    purpose: "Find whether a norm bound a body on a date.",
    args: record("The norm, the body and the date.", {
      norm,
      body: text("The body's entity id."),
      date: day("The date asked about"),
    }),
  },
  whom_norm_binds: { purpose: "Find whom a norm binds.", args: record("The norm.", { norm }) },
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
  read_norm_proposal: {
    purpose: "Read a proposal about norms that no member may have adopted yet. It is never the norm itself.",
    args: record("The proposal.", { proposal: text("The proposal's id.") }),
  },
  norm_proposals: {
    purpose: "List the proposals about norms.",
    args: record("Which proposals.", {
      project: orNull(text("The project they were made for; null for those made for none.")),
      state: word("Which are listed.", ["open", "adopted", "all"]),
      after,
      limit: limit(200),
    }),
  },
  propose_to_norms: {
    purpose:
      "Propose a norm, a portion's force, a relation between norms, an adoption or an imposition. It is held apart until a member adopts it.",
    args: proposed(
      "The proposal.",
      either("One of these.", [
        record("A norm to hold.", {
          norm: record("The norm.", {
            citation: text("How it is cited."),
            kind: orNull(text("Its kind, such as statute or policy; null where unsure.")),
            issuer: orNull(
              either("Who made it; null where unsure.", [
                record("An entity held.", { entity: text("Its id.") }),
                record("A name.", { name: text("The name as written.") }),
              ]),
            ),
            text: list("The passages that hold its text; none where it is not held.", passage("A passage.")),
            why,
            project: orNull(text("The project it is made for; null for none.")),
          }),
        }),
        record("What a portion's own words say of it.", {
          force: record("The force.", {
            norm,
            path: text("The portion's path."),
            force: word("Its force.", forces),
            cites: passage("The passage that says so."),
            why,
          }),
        }),
        record("A relation between norms.", {
          relation: record("The relation.", {
            write: record("What it states.", {
              kind: text("The relation's kind, such as law_amends."),
              from: record("The norm it runs from.", { norm, path }),
              to: record("The norm it runs to.", { norm, path }),
              cites: passage("The passage that makes it."),
              effective: orNull(
                either("When it took effect; null where its kind has no date.", [
                  record("On a date.", { date: day("The date") }),
                  record("By an event.", { event: text("The event's id.") }),
                ]),
              ),
              detail: orNull(json("What its kind adds; null for nothing.")),
              reason: text("Why the relation holds."),
              proposal: { type: "null" },
            }),
            why,
          }),
        }),
        record("A norm a body took up.", {
          adoption: record("The adoption.", {
            norm,
            act: either("The act that adopted it.", [
              record("A norm.", { norm }),
              record("An event.", { event: text("The event's id.") }),
            ]),
            cites: passage("The passage that says so."),
            why,
          }),
        }),
        record("A norm imposed on a body.", {
          imposition: record("The imposition.", {
            norm,
            body: text("The entity id of the body it is imposed on."),
            by: record("The norm that imposes it.", { norm, path }),
            cites: passage("The passage that says so."),
            why,
          }),
        }),
      ]),
    ),
  },
});
