// What contracts' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole, word } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });

const contract = record("The contract.", { contract: text("The contract's entity id.") });

/** What each op tells a model, by the op's name, given the kinds of contract. */
export const modelUses = (kinds: readonly string[]): Readonly<Record<string, ModelUse>> => ({
  read_contract: {
    purpose:
      "Read a contract's record: its kind, period, clauses and requirements, and whether its parties are recorded.",
    args: contract,
  },
  contracts_of_kind: {
    purpose: "List the contracts held, by kind.",
    args: record("Which contracts.", {
      kind: orNull(word("The kind of contract; null for all.", kinds)),
      after,
      limit: limit(500),
    }),
  },
  contract_value: {
    purpose: "Read what a contract committed and what was paid under it, from the money facts held now.",
    args: contract,
  },
  debt_service: {
    purpose: "Read the debt-service schedule of a debt instrument, from the money facts held.",
    args: contract,
  },
});
