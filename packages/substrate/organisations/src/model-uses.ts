// What organisations' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });

const entity = text("The entity's id.");
const person = text("The person's entity id.");
const at = either("The date read on.", [
  text("A day, as YYYY-MM-DD, or an instant, as YYYY-MM-DDTHH:MM:SSZ."),
  json("A date-time: `value`, `precision` (day, minute, second or edtf) and `zone`."),
]);
const ofMember = record("Whose.", { member: orNull(text("The member's handle; null for the caller.")) });

/** The closed lists what a model is told names. */
export type Lists = {
  readonly lineKinds: readonly string[];
  readonly structureKinds: readonly string[];
  readonly capacities: readonly string[];
  readonly matchFields: readonly string[];
};

/** What each op tells a model, by the op's name, given organisations' closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_line: {
    purpose:
      "Read one line between people and organizations, such as who holds an office, with its basis. A null `at` in its `valid` is told as in `lines_of_entity`.",
    args: record("The line.", { line: text("The line's id.") }),
  },
  lines_of_entity: {
    purpose:
      "List the lines of an entity: its posts, parts, funders, relations and the like. Where `from` or `to` in a line's `valid` has an `event` and its `at` is null, that start or end is set by an event whose day isn't known: say so, never that none is stated; whether the line held can't be told where it turns on that. Where that `event` is empty, nothing more can be told of the event. `removed` names a document from which a line read there was removed, and the day, here and in the reads below: say so.",
    args: record("Whose lines.", {
      entity,
      kinds: orNull(list("The kinds; null for all.", word("A kind.", lists.lineKinds))),
      direction: word("Lines from it, to it, or both.", ["from", "to", "both"]),
      withdrawn: flag("Whether withdrawn lines are listed."),
      after,
      limit: limit(500),
    }),
  },
  structure_at: {
    purpose:
      "Read an organization's structure on a date: what it is part of, reports to, oversees and the like. A null `at` in a line's `valid` is told as in `lines_of_entity`.",
    args: record("The entity and the date.", {
      entity,
      at,
      kinds: orNull(list("The kinds of structure; null for all.", word("A kind.", lists.structureKinds))),
    }),
  },
  holder_at: {
    purpose: "Find who held an office on a date.",
    args: record("The office and the date.", { office: text("The office's entity id."), at }),
  },
  staffing_at: {
    purpose:
      "Read who held the posts of an organization and its parts on a date. A null `at` in a line's `valid` is told as in `lines_of_entity`.",
    args: record("The organization and the date.", { organisation: text("The organization's entity id."), at }),
  },
  career_of: {
    purpose:
      "Read a person's posts, memberships, education and credentials, in order. Where `from` or `to` in a line's `valid` has an `event` and its `at` is null, that start or end is set by an event whose day isn't known: say so, never that none is stated; whether the line held can't be told where it turns on that. Where that `event` is empty, nothing more can be told of the event.",
    args: record("The person.", { person, after, limit: limit(500) }),
  },
  parties_of: {
    purpose: "Read the parties to a legal proceeding. A null `at` in a line's `valid` is told as in `lines_of_entity`.",
    args: record("The proceeding and the date.", {
      proceeding: text("The proceeding's entity id."),
      at: orNull(at),
    }),
  },
  proceeding_links: {
    purpose:
      "Read how a legal proceeding is linked to others, such as an appeal. A null `at` in a line's `valid` is told as in `lines_of_entity`.",
    args: record("The proceeding.", { proceeding: text("The proceeding's entity id.") }),
  },
  sectors_of: {
    purpose:
      "Read which sector an organization belongs to, and on what basis. Read `sector_removed` too: what an answer rested on may have gone, and an older one stands in its place.",
    args: record("The organization.", { entity }),
  },
  sector_removed: {
    purpose:
      "Read whether what an organization's sector rested on went because a document, or a passage of one, was removed: `removed` names the document and the day, and is empty where nothing did.",
    args: record("The organization.", { entity }),
  },
  offices_as_held: {
    purpose:
      "Read where offices come from: seeded from a place's rules, named by a member, confirmed, or corrected to another office.",
    args: record("The offices.", { offices: list("At most 200.", text("The office's entity id.")) }),
  },
  lines_removed_of: {
    purpose:
      "Read that lines leading from an entity were removed for good, when and on what ground, never what they said.",
    args: record("Whose lines.", { entity, after, limit: limit(500) }),
  },
  ties_of: { purpose: "Read a member's declared ties. The assistant is always answered none.", args: ofMember },
  tie_disclosures_of: {
    purpose: "Read a member's disclosures of their ties. The assistant is always answered none.",
    args: ofMember,
  },
  tie_matches: {
    purpose: "Read what matched a member's declared ties. The assistant is always answered none.",
    args: record("Whose.", {
      member: orNull(text("The member's handle; null for the caller.")),
      after,
      limit: limit(500),
    }),
  },
  disclosed_ties: {
    purpose: "Read the ties disclosed to a project. The assistant is always answered none.",
    args: record("The project.", { project: text("The project's id.") }),
  },
  open_organisations_proposals: {
    purpose:
      "List the proposals of people, lines and identity matches that no member has decided yet. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_organisations: {
    purpose:
      "Propose a person, a line or a possible identity match that a member asked for. It is held apart until a member takes it up.",
    args: proposedShape(
      either("One of these.", [
        record("A person a document names.", {
          person: record("The person.", {
            label: text("The person's name, as the document gives it."),
            passage: passage("The passage that names them."),
          }),
        }),
        record("A line a document states.", {
          line: record("The line.", {
            kind: word("Its kind.", lists.lineKinds),
            from: text("The entity id it runs from."),
            to: text("The entity id it runs to."),
            role: orNull(text("The role, for a kind that has one; null otherwise.")),
            capacity: orNull(word("The capacity a post is held in; null for any other line.", lists.capacities)),
            passage: passage("The passage that states it."),
          }),
        }),
        record("Two records that may be one person.", {
          match: record("The match.", {
            a: text("The person's entity id."),
            candidate: record("The candidate, as `same_person_candidates` answered it.", {
              person: text("The other person's entity id."),
              fields: list(
                "The names of the fields that speak for the match, without their values.",
                word("A field.", lists.matchFields),
              ),
              earns: json("The grade it would earn, exactly as answered."),
            }),
          }),
        }),
      ]),
    ),
  },
});
