// What obligations' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const day = (description: string) => text(`A day, as YYYY-MM-DD. ${description}.`);
const passage = (description: string) =>
  record(description, {
    document: text("The document's id."),
    extent: json("Where in it, exactly as a read answered the extent."),
  });
const dateTime = (description: string) =>
  record(description, {
    value: text("The date-time: YYYY-MM-DD, YYYY-MM-DDTHH:MM, YYYY-MM-DDTHH:MM:SS, or an EDTF level 1 string."),
    precision: word("How finely it is held.", ["day", "minute", "second", "edtf"]),
    zone: text("The IANA zone it is read in."),
  });
const period = (description: string) =>
  record(description, {
    period: dateTime("The period's days, an EDTF band for more than one."),
    fiscal: orNull(
      record("The fiscal year the source names; null for none.", {
        label: text("Its label, as written."),
        body: orNull(text("The entity id of the body whose fiscal year it is; null where the label names none.")),
      }),
    ),
  });

const ownDays = () =>
  record("How many days after the trigger it is due, where the text says that and no day.", {
    days: whole("How many, the day after the trigger's being the first.", { least: 1, most: 3650 }),
    count: word("calendar for every day; business for those alone on which the office is open.", [
      "calendar",
      "business",
    ]),
  });

const obligation = text("The obligation's id.");
const norm = text("The norm's id.");
const path = orNull(text("The portion's path; null for the whole norm."));
const optionalNorm = (description: string) => orNull(text(description));

const anEvent = {
  kind: word("Always event.", ["event"]),
  eventKind: text("The event's kind."),
  entity: text("The entity id its events concern."),
};
const limitOf = (description: string) =>
  record(description, {
    limit: text("The id of the money fact that states the figure, read where the source sets it. Never an amount."),
    including: flag("Whether an amount of just that figure lies within."),
  });

/** The closed lists what a model is told names. */
export type Lists = { readonly modalities: readonly string[]; readonly places: readonly string[] };

/** What each op tells a model, by the op's name, given obligations' closed lists. */
export const modelUses = (lists: Lists): Readonly<Record<string, ModelUse>> => ({
  read_obligation: {
    purpose:
      "Read an obligation or a power as it stood on a date: who owes what to whom, on what authority and by when. `passagesRemoved`, `whyRemoved` and `usesRemoved`, and `removed` of whether it binds a person, name a document from which something of it was removed, and the day: say so.",
    args: record("The obligation and the date.", { obligation, at: day("The date it is read on") }),
  },
  obligations_of: {
    purpose:
      "List the obligations and powers of an entity, as read on a date. `removed` names a document from which one of them was removed, and the day: say so.",
    args: record("Whose, and in which place.", {
      entity: text("The entity's id."),
      as: word("The place it has in them.", lists.places),
      modalities: orNull(list("Which modalities; null for all.", word("A modality.", lists.modalities))),
      at: day("The date they are read on"),
      withdrawn: flag("Whether withdrawn obligations are listed."),
      after,
      limit: limit(500),
    }),
  },
  names_of_obligations: {
    purpose:
      "Read what a short name of each of some obligations or powers is made of: who owes what, on what kind of authority. An id that names none you may see answers null.",
    args: record("Which.", { ids: list("Their ids, or ids of any kind.", text("An id."), { most: 500 }) }),
  },
  occurrences_of: {
    purpose:
      "Read each time an obligation fell due and whether it was met, met late, or not met on what is held. `removed`, and of one time `triggerRemoved` and `matchRemoved`, name a document from which a day, or something of the event that set it running or of what met it, was removed, and when: say so. `kept_untold` marks a prohibition, which says what must not be done: nothing here shows whether it was kept. So say neither that it was, nor that it was not.",
    args: record("The obligation and the window.", {
      obligation,
      asOf: text("The instant it is read as of, as YYYY-MM-DDTHH:MM:SSZ."),
      from: orNull(day("The window's first day; null for a year before its adoption")),
      to: orNull(day("The window's last day; null for the instant's day")),
    }),
  },
  transitions_of: {
    purpose: "Read the changes of state recorded of an obligation's occurrences, in the order recorded.",
    args: record("Which changes.", {
      obligation: orNull(text("The obligation's id; null for every one you may see.")),
      occurrence: orNull(text("The occurrence's key; null for every one.")),
      knownOn: orNull(day("Only those recorded by this day; null for all")),
      after,
      limit: limit(500),
    }),
  },
  occurrences_started_by_event: {
    purpose:
      "Read which obligations an event set running, as far as you may see them, with what each requires, and whether what it started is overdue or was last recorded so. `occurrences_of` tells what about that is in doubt.",
    args: record("The event and the instant.", {
      event: text("The event's id."),
      asOf: text("The instant they are read as of, as YYYY-MM-DDTHH:MM:SSZ."),
    }),
  },
  obligations_arising_in: {
    purpose:
      "Read the obligations arising in some documents or proceedings, each with its occurrences. `triggerRemoved` names a document from which something of the event that a day is counted from was removed, and when, and `matchRemoved` one from which something of what met a duty was: say so. `kept_untold` marks a prohibition, which says what must not be done: nothing here shows whether it was kept. So say neither that it was, nor that it was not.",
    args: record("The matters and the instant.", {
      matters: list(
        "The matters.",
        either("One of these.", [
          record("A document.", { document: text("Its id.") }),
          record("A proceeding.", { proceeding: text("Its entity id.") }),
        ]),
        { most: 200 },
      ),
      asOf: text("The instant they are read as of, as YYYY-MM-DDTHH:MM:SSZ."),
    }),
  },
  set_against_obligation: {
    purpose:
      "Read the money facts an obligation reaches beside each term it cites. `removed` names a document from which a fact of those it reaches was removed, and the day: say so.",
    args: record("The obligation and the period.", {
      obligation,
      period: orNull(period("The accounting period; null for every one.")),
    }),
  },
  powers_of: {
    purpose:
      "Read the powers an office held on a date. `usesRemoved` of one names a document from which something of an event that used it was removed, and the day: say so.",
    args: record("The office and the date.", {
      office: text("The office's entity id."),
      at: day("The date asked about"),
    }),
  },
  uses_of_power: {
    purpose:
      "List the times a power was used. `removed` names a document from which something of an event that used it was removed, and the day: say so.",
    args: record("The power and the days.", {
      obligation: text("The power's id."),
      from: orNull(day("The first day; null for no start")),
      to: orNull(day("The last day; null for no end")),
      after,
      limit: limit(500),
    }),
  },
  propose_obligation_from_rule: {
    purpose: "Work out the obligation a rule of the jurisdiction's deadlines gives an office. It writes nothing.",
    args: record("The office and the rule.", {
      office: text("The office's entity id."),
      rule: text("The rule's key in the jurisdiction's deadlines."),
      norm: text("The id of the held norm the rule comes from."),
      source: text("The name of the trigger source that starts it."),
    }),
  },
  open_obligations_proposals: {
    purpose:
      "List the proposals of obligations and powers that no member has decided yet. None of them is held as fact.",
    args: openProposalsShape,
  },
  propose_to_obligations: {
    purpose:
      "Propose an obligation or a power read from a charter, code, contract, order or budget. It is held apart until a member adopts it.",
    args: proposedShape(
      record("The obligation, and where it was read.", {
        fields: record("What the obligation states.", {
          modality: word("Which it is.", lists.modalities),
          obligor: text("The entity id of who owes it, or holds the power."),
          obligee: orNull(text("The entity id of who it is owed to; null where none is.")),
          actingFor: orNull(
            text("For an obligor outside government, the entity id of the public body it acts for; null otherwise."),
          ),
          performance: record("What it owes.", {
            act: text("The act, in words. Never an amount."),
            moneyFacts: list("The ids of the money facts it cites.", text("An id.")),
            reaches: list("The entity ids of the funds and entities it reaches.", text("An id.")),
          }),
          source: either("The authority it rests on.", [
            record("A norm held.", { kind: word("Always norm.", ["norm"]), norm, path }),
            record("A court's or agency's order held.", { kind: word("Always court.", ["court"]), norm, path }),
            record("A norm still only proposed.", {
              kind: word("Always norm_proposal.", ["norm_proposal"]),
              proposal: text("The proposal's id."),
              path,
            }),
            record("A recommendation.", {
              kind: word("Always recommendation.", ["recommendation"]),
              cites: passage("The passage that makes it."),
              by: orNull(text("The entity id of who made it; null where unsure.")),
            }),
            record("A practice.", {
              kind: word("Always practice.", ["practice"]),
              statement: text("The practice, in words."),
              cites: list("The passages that show it.", passage("A passage.")),
            }),
            record("A dependency.", {
              kind: word("Always dependency.", ["dependency"]),
              why: text("Why one thing must precede another."),
            }),
            record("A contract's clause.", {
              kind: word("Always clause.", ["clause"]),
              clause: json("The clause, exactly as `read_contract` answered it."),
              contract: text("The contract's entity id."),
            }),
          ]),
          commitsTo: optionalNorm("For a clause, the id of the norm it commits the obligor to; null otherwise."),
          trigger: either("What starts each occurrence.", [
            record("An event.", anEvent),
            record("An event, only where an amount held of it lies within limits that the source states.", {
              ...anEvent,
              onlyWhere: record("The limits, one of the two at least, and which amount they are of.", {
                from: orNull(limitOf("The least amount; null for none.")),
                upTo: orNull(limitOf("The greatest amount; null for none.")),
                of: record("The amount that counts, each part null for any.", {
                  kind: orNull(text("Its kind, as the money fact has it.")),
                  phase: orNull(text("Its phase: proposed, adopted, adjusted or actual.")),
                  stage: orNull(text("The stage of an actual amount, such as paid.")),
                }),
              }),
            }),
            record("A recurrence.", {
              kind: word("Always recurrence.", ["recurrence"]),
              rrule: text("An RFC 5545 recurrence rule."),
              start: dateTime("When it starts."),
              zone: text("The IANA zone it is read in."),
            }),
            record("A date.", { kind: word("Always date.", ["date"]), date: dateTime("The date.") }),
            record("A registered source.", { kind: word("Always source.", ["source"]), source: text("Its name.") }),
          ]),
          due: either("How each due date is counted from the trigger.", [
            record("A rule.", {
              basis: word("Always rule.", ["rule"]),
              rule: text("The rule's key in the jurisdiction's deadlines."),
              office: orNull(text("The entity id of the office whose calendar counts; null for the trigger's.")),
            }),
            record(
              "A day that a law or an order states itself: the one it rests on, or another held one that is named.",
              {
                basis: word("Always rule.", ["rule"]),
                statedBy: word("Always law.", ["law"]),
                norm: orNull(
                  text(
                    "The id of the held law or order that states it; null where it is the source, a law or an order.",
                  ),
                ),
                date: orNull(dateTime("The day; null for the trigger's.")),
                cites: passage("The passage of the law or the order that states it."),
              },
            ),
            record(
              "How many days after the trigger a law or an order says itself that it is due: the one it rests on, or another held one that is named.",
              {
                basis: word("Always rule.", ["rule"]),
                statedBy: word("Always law.", ["law"]),
                norm: orNull(
                  text(
                    "The id of the held law or order that states it; null where it is the source, a law or an order.",
                  ),
                ),
                after: ownDays(),
                cites: passage("The passage of the law or the order that states it."),
              },
            ),
            record("The body's own stated date.", {
              basis: word("Always commitment.", ["commitment"]),
              date: orNull(dateTime("The date; null for the trigger's.")),
              cites: passage("The passage that states it."),
            }),
            record("How many days after the trigger the body itself says that it is due.", {
              basis: word("Always commitment.", ["commitment"]),
              after: ownDays(),
              cites: passage("The passage that states it."),
            }),
            record("A day that a report recommends or a contract states, which no law sets.", {
              basis: word("Always commitment.", ["commitment"]),
              statedBy: word("report only for a source that is a recommendation; contract only for a clause.", [
                "report",
                "contract",
              ]),
              date: orNull(dateTime("The day; null for the trigger's.")),
              cites: passage("The passage of the report or the contract that states it."),
            }),
            record("How many days after the trigger a report or a contract says that it is due, which no law sets.", {
              basis: word("Always commitment.", ["commitment"]),
              statedBy: word("report only for a source that is a recommendation; contract only for a clause.", [
                "report",
                "contract",
              ]),
              after: ownDays(),
              cites: passage("The passage of the report or the contract that states it."),
            }),
            record("The team's own date.", {
              basis: word("Always window.", ["window"]),
              date: orNull(dateTime("The date; null for the trigger's.")),
            }),
            record("A lead before the trigger.", {
              basis: word("Always dependency.", ["dependency"]),
              lead: whole("Calendar days before it."),
              why: text("Why it must come first."),
            }),
          ]),
          exceptions: list(
            "What lawfully excuses it.",
            record("An exception.", { words: text("Its words."), cites: passage("The passage that states it.") }),
          ),
          enforcer: orNull(text("The entity id of who enforces it; null where none is named.")),
          observers: list("The entity ids of who watches it.", text("An id.")),
          matter: orNull(
            either("The matter it arises in; null for none.", [
              record("A proceeding.", { proceeding: text("Its entity id.") }),
              record("A document.", { document: text("Its id.") }),
            ]),
          ),
          reported: list(
            "What others reported of it.",
            record("A status.", {
              status: text("A code of the jurisdiction's response vocabulary."),
              cites: passage("The passage that reports it."),
            }),
          ),
          delegation: orNull(
            record("For a delegated power, the norm that delegates it; null otherwise.", { norm, path }),
          ),
          reviews: optionalNorm("The id of the norm by which it is reviewed; null for none."),
          focus: orNull(text("The project's id; null for none.")),
        }),
        clause: text("The clause that states it, in its own words."),
        from: passage("The passage it was read from."),
        why: text("Why it is proposed."),
      }),
    ),
  },
});
