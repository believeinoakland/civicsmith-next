// What action's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";
import { openProposalsShape, proposedShape } from "@civicsmith/kernel-work";

const { either, flag, json, list, orNull, record, text, whole, word } = shapes;

const action = text("The action's id.");
const project = orNull(text("The project's id, or null for any."));
const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = whole("How many to answer at most.", { least: 1, most: 200 });
const paged = { after, limit };
const is = (kind: string) => word("Which kind.", [kind]);
const wording = record("Words.", {
  words: text("The words."),
  drafted: orNull(
    record("The mark of the draft they began as.", {
      draft: text("The draft's id."),
      edited: flag("Whether a member edited it."),
    }),
  ),
});
const some = (what: string) => orNull(text(`${what}, or null.`));
const owedBy = word("Whose the date is.", ["them", "us", "undetermined"]);
const basis = json(
  "Why the date is due, one of: {basis:'rule', rule, anchor:{at}|{event}, office}; {basis:'commitment', date, cites}; {basis:'window', date}; {basis:'dependency', precedes, lead, why}; {basis:'other_side', date, said}, where `said` is the entry that states it.",
);
const seeks = list(
  "What a records request seeks for a flow the record follows.",
  record("One.", {
    progression: text("The flow's key."),
    of: text("The entity it is of."),
    stage: text("The stage."),
  }),
  { least: 0, most: 12 },
);
const holdOn = either("What a hold may be on.", [
  record("An action.", { action }),
  record("An entry.", { entry: text("The entry's id.") }),
  record("A case, with its project.", { case: text("The case's id."), project: text("The project's id.") }),
  record("A project.", { project: text("The project's id.") }),
]);
const addressee = either("Whom it speaks to: a role, and never a private person.", [
  record("An office.", { is: is("office"), office: text("The office's entity.") }),
  record("A reporter, by role and outlet.", {
    is: is("press"),
    role: text("The role."),
    outlet: text("The outlet's entity."),
    name: some("The reporter's name, kept inside the team"),
  }),
  record("An organization, or another civic team, by a role in it.", {
    is: word("Which.", ["organization", "civic_team"]),
    role: text("The role."),
    of: text("Its entity."),
  }),
  record("An audience.", { is: is("audience"), described: wording }),
  record("Nobody yet.", { is: is("undetermined"), why: wording }),
]);
const states = record("What the action would state.", {
  project,
  kind: text("Its kind, by its key in `action_kinds`."),
  name: wording,
  asks: orNull(wording),
  to: addressee,
  rests: list(
    "What it rests on or advances.",
    record("One thing.", {
      on: either("What.", [
        record("A determination.", { determination: text("Its id.") }),
        record("A success record.", { success: text("Its id.") }),
        record("A question.", { question: text("Its id.") }),
        record("A document.", { document: text("Its id.") }),
      ]),
      as: word("How.", ["rests_on", "advances"]),
    }),
    { least: 0, most: 50 },
  ),
  claimsBreach: flag("Whether its text says that a norm was broken."),
  override: orNull(
    record("The ground for claiming a breach with no determination, with the member's reason.", {
      ground: either("One of the two grounds.", [
        record("A legal deadline that falls before a determination could be made.", {
          ground: is("legal_deadline"),
          cites: wording,
          day: text("The day, as YYYY-MM-DD."),
        }),
        record("An act about to happen that can't be undone.", {
          ground: is("irreversible_act"),
          what: wording,
          when: wording,
        }),
      ]),
      reason: wording,
    }),
  ),
  replyOwed: orNull(flag("Whether a reply is owed, or null where nobody has said.")),
  follows: orNull(record("The action it follows.", { action, entry: some("The reply it follows") })),
  forStep: some("The step it is started for"),
});
const why = text("Why, in your words, at most 2,000 characters.");
const proposal = either("What is proposed. A member takes it up or sets it aside; until then it changes nothing.", [
  record("The laws that govern the action.", {
    action,
    propose: is("laws"),
    laws: list(
      "The laws.",
      record("One.", {
        level: word("Where it was made.", ["federal", "state", "county", "city"]),
        citation: text("Its citation, at most 200 characters."),
        norm: some("The norm the record holds of it"),
      }),
      { least: 1, most: 12 },
    ),
    why,
  }),
  record("Its risk.", {
    action,
    propose: is("tier"),
    tier: word("How much lasting harm a wrong filing could do.", [
      "file_freely",
      "file_with_caution",
      "not_without_counsel",
    ]),
    why,
  }),
  record("What a records request seeks.", { action, propose: is("seeks"), seeks, why }),
  record("A dated entry.", {
    action,
    propose: is("clock"),
    entry: some("The entry that carries it"),
    says: text("What is due, at most 500 characters."),
    basis,
    owedBy,
    law: some("The key of the law it cites, on the action's list"),
  }),
  record("How a reply to a request for comment bears on each claim.", {
    action,
    propose: is("layout"),
    entry: text("The reply."),
    claims: list(
      "The claims.",
      record("One.", {
        claim: text("A question the action rests on or advances."),
        bearing: word("How it fares.", ["new_evidence", "disputed_without_evidence", "not_addressed"]),
        note: some("A note, at most 500 characters"),
      }),
      { least: 1, most: 50 },
    ),
  }),
]);

const USES: Readonly<Record<string, ModelUse>> = {
  action_kinds: {
    purpose: "Lists the kinds of action a member can start, by risk, those filed with an office first.",
    args: record("Against whom.", { office: some("The office's entity") }),
  },
  suggest_offices: {
    purpose: "Lists the offices the record says keep a thing or answer for it now.",
    args: record("About what.", { about: text("An entity, or the id of something the record holds.") }),
  },
  before_starting: {
    purpose:
      "Says what starting an action would be refused for, the dates it would run under and what it would disclose.",
    args: record("What it would state.", {
      states,
      countedFrom: orNull(
        either("Where the law's time counts from.", [
          record("A moment.", { at: text("As YYYY-MM-DDTHH:MM:SSZ.") }),
          record("An event.", { event: text("Its id.") }),
        ]),
      ),
    }),
  },
  correspondence: {
    purpose: "Lists what an action sent, what came back and what never came, in order.",
    args: record("Which action.", { action, ...paged }),
  },
  responses_of: {
    purpose:
      "Lists an office's replies to the team's actions, newest first, with counts. They are facts and no verdict.",
    args: record("Which office.", { office: text("The office's entity."), ...paged }),
  },
  clocks: {
    purpose: "Lists the dates actions run under, the earliest first, each with why it is due and how it stands.",
    args: record("Which dates.", {
      project,
      action: some("The action's id"),
      owedBy: orNull(owedBy),
      stands: orNull(
        word("How it stands.", [
          "pending",
          "possibly_overdue",
          "overdue",
          "met",
          "met_late",
          "waived",
          "nothing_owed",
          "taken_back",
          "undetermined",
        ]),
      ),
      ...paged,
    }),
  },
  clocks_proposed: {
    purpose: "Lists the dates the profiles' rules give for an action that nobody has stated.",
    args: record("Which action.", { action }),
  },
  read_action: {
    purpose: "Reads one action whole: whom it speaks to, what it asks, claims and rests on, its laws and its risk.",
    args: record("Which action.", { action }),
  },
  actions: {
    purpose: "Lists the team's actions, newest first.",
    args: record("Which actions.", {
      project,
      kind: some("A kind"),
      state: orNull(word("A state.", ["planned", "active", "awaiting", "resolved", "abandoned"])),
      move: orNull(word("Whose move it is.", ["ours", "theirs", "nobody"])),
      to: some("An office or organization it speaks to"),
      restsOn: some("Something it rests on"),
      basisMoved: flag("Whether only those whose basis moved."),
      ...paged,
    }),
  },
  actions_at_a_glance: {
    purpose: "Counts the dates running, and the open actions by whose move it is.",
    args: record("Where.", { project }),
  },
  project_actions: {
    purpose: "Lists a project's actions in their short form.",
    args: record("Which project.", { project: text("The project's id."), ...paged }),
  },
  action_history: {
    purpose: "Lists what was done to an action, newest first.",
    args: record("Which action.", { action, ...paged }),
  },
  propose_for_action: {
    purpose: "Proposes for an action its laws, its risk, what it seeks, a date, or how a reply bears on each claim.",
    args: proposedShape(proposal),
  },
  open_action_proposals: {
    purpose: "Lists what is proposed for actions and no member has decided on yet, oldest first.",
    args: openProposalsShape,
  },
  pressures: {
    purpose: "Lists the pressure recorded against the team, newest first.",
    args: record("Which.", {
      project,
      action: some("An action's id"),
      holdUnsaid: flag("Whether only legal threats on which nobody has said anything of a litigation hold."),
      ...paged,
    }),
  },
  before_releasing: {
    purpose: "Says what releasing a litigation hold would leave open to removal again.",
    args: record("Which hold.", { hold: text("The hold's id.") }),
  },
  litigation_holds: {
    purpose: "Lists the litigation holds on what may be seen, newest first.",
    args: record("Which.", { on: orNull(holdOn), released: flag("Whether released ones are listed too."), ...paged }),
  },
};

/** What the op of that name tells a model. */
export const modelUse = (name: string): ModelUse | undefined => USES[name];
