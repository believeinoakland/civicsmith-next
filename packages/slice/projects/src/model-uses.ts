// What the ops that look tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { list, orNull, record, text, whole, word } = shapes;

const project = text("The project's id.");
const question = text("The question's id.");
const paged = {
  after: orNull(text("The position the page before answered as `next`, or null for the first page.")),
  limit: whole("How many to answer at most.", { least: 1, most: 200 }),
};
const which = record("Which project.", { project });
const page = record("Which project, and which page.", { project, ...paged });

const USES: Readonly<Record<string, ModelUse>> = {
  read_project: {
    purpose:
      "Reads what a project sets out to establish, how far the record has come toward it, its bar, its stage, what goes on in it and how many of its questions stand where.",
    args: which,
  },
  project_life: {
    purpose: "Says whether a project is open or closed, and lists each time it was closed or opened again.",
    args: page,
  },
  project_stage: {
    purpose: "Reads a project's stage, worked out from its questions and what it has published.",
    args: which,
  },
  case_readiness: { purpose: "Lists a project's cases with how ready each is.", args: page },
  objective_history: { purpose: "Lists every objective and condition a project had, newest first.", args: page },
  objective_progress: {
    purpose: "Works out from the record how far a project's condition is met, need by need.",
    args: which,
  },
  need_instances: {
    purpose: "Lists the instances of a flow that one need of a project's condition reads, those that fall short first.",
    args: record("Which need, and which page.", {
      project,
      need: text("The need's key, as a read of the condition gave it."),
      state: orNull(word("How the instances wanted stand, or null for any.", ["meets", "short", "undetermined"])),
      ...paged,
    }),
  },
  objective_gaps: {
    purpose: "Lists what a project's condition needs that the record does not yet hold.",
    args: page,
  },
  project_bar: {
    purpose: "Reads the standard of evidence a project declared, and each it had before.",
    args: page,
  },
  project_stances: {
    purpose: "Lists the questions a project draws on, with where it stands on each.",
    args: record("Which project, which states, and which page.", {
      project,
      states: orNull(
        list(
          "The states wanted, or null for every one but `left`.",
          word("A state.", ["open", "concluded", "deferred", "dismissed", "left"]),
        ),
      ),
      ...paged,
    }),
  },
  read_stance: {
    purpose:
      "Reads what a project makes of one question: its strength as the project reads it, what is to be looked at again, and every act on it.",
    args: record("Which question, and which page of its record.", { project, question, ...paged }),
  },
  where_evidence_stands: {
    purpose: "Lists each question a project draws on with its strength beside the project's bar, for and against.",
    args: page,
  },
  project_flags: {
    purpose: "Lists what a project's work names that was changed or removed since, and is to be looked at.",
    args: page,
  },
  project_selection: { purpose: "Lists what a project selected of the record, the newest first.", args: page },
  project_selection_history: { purpose: "Lists each change of a project's selection, newest first.", args: page },
  project_milestones: {
    purpose: "Lists a project's milestones, with what each waits for and how it stands.",
    args: page,
  },
  draft_status_report: {
    purpose: "Lists, from the record, what was done, found, waits and is missing since the last status report.",
    args: record("Of which project, or which of its questions, and which page.", {
      project,
      question: orNull(text("The question's id, or null for all of the project's work.")),
      ...paged,
    }),
  },
  status_reports: {
    purpose: "Lists the status reports members kept, newest first.",
    args: record("Of which project, or which of its questions, and which page.", {
      project,
      question: orNull(text("The question's id, or null for every report.")),
      ...paged,
    }),
  },
  project_accounts: {
    purpose: "Lists what members recalled and shared, which says where to look and is never evidence.",
    args: record("Which project, which kinds, and which page.", {
      project,
      kinds: orNull(list("The kinds wanted, or null for all.", word("A kind.", ["interview", "shared_note", "claim"]))),
      ...paged,
    }),
  },
  project_words_kept: {
    purpose: "Lists every text members wrote in a project, those replaced among them, newest first.",
    args: page,
  },
};

export function modelUse(name: string): ModelUse {
  const use = USES[name];
  if (use === undefined) throw new TypeError(`projects: ${name} tells a model nothing`);
  return use;
}
