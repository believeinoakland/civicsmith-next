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
const onePerson = record("The person.", { person });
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
};

/** What each op tells a model, by the op's name, given organisations' closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_line: {
    purpose: "Read one line between people and organizations, such as who holds an office, with its basis.",
    args: record("The line.", { line: text("The line's id.") }),
  },
  lines_of_entity: {
    purpose: "List the lines of an entity: its posts, parts, funders, relations and the like.",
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
    purpose: "Read an organization's structure on a date: what it is part of, reports to, oversees and the like.",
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
    purpose: "Read who held the posts of an organization and its parts on a date.",
    args: record("The organization and the date.", { organisation: text("The organization's entity id."), at }),
  },
  career_of: {
    purpose: "Read a person's posts, memberships, education and credentials, in order.",
    args: record("The person.", { person, after, limit: limit(500) }),
  },
  person_at: {
    purpose: "Read a person as of a date: the posts and facts that held then.",
    args: record("The person and the date.", { person, at }),
  },
  person_facts_of: { purpose: "Read the facts documents state of a person.", args: onePerson },
  identity_of: {
    purpose: "Read which other records members judged to be the same person as this one, or not.",
    args: onePerson,
  },
  same_person_candidates: {
    purpose: "Find records that may be the same person, each explained field by field. A member decides.",
    args: record("The person.", { person, limit: limit(50) }),
  },
  parties_of: {
    purpose: "Read the parties to a legal proceeding.",
    args: record("The proceeding and the date.", {
      proceeding: text("The proceeding's entity id."),
      at: orNull(at),
    }),
  },
  proceeding_links: {
    purpose: "Read how a legal proceeding is linked to others, such as an appeal.",
    args: record("The proceeding.", { proceeding: text("The proceeding's entity id.") }),
  },
  sectors_of: {
    purpose: "Read which sector an organization belongs to, and on what basis.",
    args: record("The organization.", { entity }),
  },
  interest_checks: { purpose: "Read the checks that look for conflicts of interest.", args: record("Nothing.", {}) },
  check_results: {
    purpose:
      "List what the interest checks switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", { project: text("The project's id."), after, limit: limit(500) }),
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
  source_links_of: {
    purpose: "Read the links between a source and a person. The assistant is always answered none.",
    args: record("The source or the person, never both.", {
      source: orNull(text("The source's id; null where a person is given.")),
      person: orNull(text("The person's entity id; null where a source is given.")),
    }),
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
            candidate: json("The candidate, exactly as `same_person_candidates` answered it."),
          }),
        }),
      ]),
    ),
  },
});
