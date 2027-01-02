// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { proposedShape } from "@civicsmith/kernel-work";

const { either, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });

const norm = text("The norm's id.");
const path = orNull(text("The portion's path; null for the whole norm."));
const why = text("Why it is proposed.");

/** What each op tells a model, by the op's name, given the words a force may be. A norm's kinds and its relations'
 *  kinds are registered by the layers above, so they are named, not listed. */
export const modelUses = (forces: readonly string[]): Readonly<Record<string, ModelUse>> => ({
  read_norm: {
    purpose:
      "Read a norm, such as a law, policy, standard or judgment: its portions, their force, whom it binds, and the days it was recorded as still in force. In `whom`, `reliances` are the offices that relied on it for a decision, and `outside` those recorded as outside it: neither says by itself that it binds the office, or that it doesn't. In an adoption and an imposition, `takes` says how much of the norm it takes in: the whole, one part, or, with a null path, a part that isn't recorded. `overrides` are what another policy displaces of it, each a portion, and until when. `adoptionsRemoved`, `impositionsRemoved`, `reliancesRemoved` and `outsideRemoved` name a document from which one of those was removed, and the day: say so. Where `targetInText` is false, the figure of the norm's target wasn't found in the passage cited for it: say that it is the declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.",
    args: record("The norm.", { norm }),
  },
  norm_binds_at: {
    purpose:
      "Find whether a norm, the whole of it, bound a body on a date. Where only a part of it was taken in, or how much isn't recorded, the answer is undetermined: never say then that the body has to follow it, or didn't. `removed` names a document from which something that bore on the answer was removed, and the day: say so, and that the answer is what is left. `undone` names later events that had reversed or amended what an adoption, a norm or a law rests on, and when they were withdrawn as recorded by mistake: say that they count no more.",
    args: record("The norm, the body and the date.", {
      norm,
      body: text("The body's entity id."),
      date: day("The date asked about"),
    }),
  },
  whom_norm_binds: {
    purpose:
      "Find whom a norm binds. `reliances` are the offices that relied on it for a decision, and `outside` those recorded as outside it: neither says by itself that it binds the office, or that it doesn't. In an adoption and an imposition, `takes` says how much of the norm it takes in: the whole, one part, or, with a null path, a part that isn't recorded. `adoptionsRemoved`, `impositionsRemoved`, `reliancesRemoved` and `outsideRemoved` name a document from which one of those was removed, and the day: say so.",
    args: record("The norm.", { norm }),
  },
  what_office_is_outside: {
    purpose:
      "Find what an office is recorded as outside of: a norm, or all, or all of the kinds named, that a body issues, passes and adopts. It doesn't say by itself that a norm doesn't bind the office. `removed` names a document from which one of those was removed, and the day: say so.",
    args: record("The office.", { body: text("The office's entity id.") }),
  },
  read_norm_proposal: {
    purpose: "Read a proposal about norms that no member may have adopted yet. It is never the norm itself.",
    args: record("The proposal.", { proposal: text("The proposal's id.") }),
  },
  norm_proposals: {
    purpose: "List the proposals about norms.",
    args: record("Which proposals.", {
      project: orNull(text("The project they were made for; null for those made for none.")),
      state: word("Which are listed.", ["open", "adopted", "set_aside", "all"]),
      after,
      limit: limit(200),
    }),
  },
  propose_to_norms: {
    purpose:
      "Propose a norm, a portion's force, a relation between norms, an adoption or an imposition. It is held apart until a member adopts it.",
    args: proposedShape(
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
              detail: orNull(
                json(
                  "What its kind adds; null for nothing. Of a law that takes in a standard: its edition, and as `whole` whether the law takes in all of it unchanged; one part is named in `to` instead.",
                ),
              ),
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
