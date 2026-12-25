// What this package's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { list, orNull, record, text, whole } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });
const fact = text("The money fact's id.");

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  money_summable: {
    purpose: "Find whether some money facts may be added together, and if not, why.",
    args: record("The facts.", { facts: list("Their ids.", fact, { most: 500 }) }),
  },
  money_reconcile: {
    purpose: "Compare two money facts and state how they differ.",
    args: record("The two facts.", { a: fact, b: text("The other fact's id.") }),
  },
  contract_checks: {
    purpose: "Check the amounts held for a contract against one another, such as payments over the sum committed.",
    args: record("The contract.", { contract: text("The contract's entity id.") }),
  },
  flow_checks: {
    purpose: "Check the amounts held for one instance of a declared flow against one another.",
    args: record("The instance.", {
      progression: text("The declared flow's key."),
      entity: text("The entity id of the instance."),
    }),
  },
  detectors: { purpose: "Read the detectors that look for unusual money facts.", args: record("Nothing.", {}) },
  detector_results: {
    purpose: "List what the detectors switched on for a project noticed. Each is a prompt to look, not a finding.",
    args: record("The project.", { project: text("The project's id."), after, limit: limit(500) }),
  },
};
