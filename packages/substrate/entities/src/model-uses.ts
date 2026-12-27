// What entities' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });

const entity = text("The entity's id.");
const oneEntity = record("The entity.", { entity });
const documentsOf = record("The entity.", { entity, after, limit: limit(500) });

/** What each op tells a model, by the op's name, given the kinds of entity. */
export const modelUses = (kinds: readonly string[]): Readonly<Record<string, ModelUse>> => ({
  read_entity: {
    purpose:
      "Read a person, organization, place or other entity: its kind, label, aliases and identifiers. `removed` names a document from which something read there of its identifiers was removed, and the day: say so.",
    args: oneEntity,
  },
  labels_of: {
    purpose: "Find the label and kind of each of several ids, to name what another read answered by id.",
    args: record("The ids.", { ids: list("Ids of any kind.", text("An id."), { most: 500 }) }),
  },
  entities_by_alias: {
    purpose: "Find the entities that hold a name exactly, whatever its case, spacing or punctuation.",
    args: record("The name.", { alias: text("The name.") }),
  },
  subjects_named: {
    purpose: "Search for entities whose label or an alias contains some words.",
    args: record("What to search for.", {
      words: text("The words."),
      kinds: orNull(list("The kinds of entity to look in; null for all.", word("A kind.", kinds))),
      after,
      limit: limit(200),
    }),
  },
  entity_directory: {
    purpose: "List the entities held of some kinds, page by page, the newest registered first or by name.",
    args: record("What to list.", {
      kinds: orNull(list("The kinds of entity to list; null for all.", word("A kind.", kinds))),
      order: word("The latest registered first, or by label.", ["newest", "name"]),
      after,
      limit: limit(200),
    }),
  },
  entity_by_identifier: {
    purpose:
      "Find what held an official identifier, such as a parcel or vendor number, on a date. `removed` names a document from which something that said who holds it was removed, and the day: say so.",
    args: record("The identifier and the date.", {
      space: text("The identifier space's name, as the jurisdiction's profile gives it."),
      value: text("The identifier as written."),
      at: text("The date, as YYYY-MM-DD, or an instant, as YYYY-MM-DDTHH:MM:SSZ."),
    }),
  },
  resolutions_for: {
    purpose:
      "Read who or what each reference in a document was resolved to, and the references left unresolved. Where `membersOnly` is given, others were left out, being of a text that only members may read.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  references_removed: {
    purpose:
      "Read whether any of the references read in a document went because a passage of it was removed: `removed` names the document and the day, and is empty where nothing did.",
    args: record("The document.", { document: text("The document's id.") }),
  },
  documents_naming: {
    purpose:
      "List the documents that name an entity by one of its aliases, resolved to it or not. `membersOnly` says that references in a text that only members may read were not counted, whether or not there are any, and that nothing says whether some were removed since.",
    args: documentsOf,
  },
  documents_concerning: {
    purpose:
      "List the documents that concern an entity, each with its strongest resolution, strongest first. `membersOnly` says that references in a text that only members may read were not counted, whether or not there are any, and that nothing says whether some were removed since.",
    args: documentsOf,
  },
  relations_of: {
    purpose:
      "Read the relations members declared between an entity and others. `removed` names a document from which the passage that one cites was removed, and the day: say so.",
    args: oneEntity,
  },
  declared_reach: {
    purpose: "Find which entities a statement about this one also reaches, by the relations members declared.",
    args: oneEntity,
  },
});
