// What policies' ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { orNull, record, text, whole } = shapes;

const after = orNull(text("The position the page before answered as `next`, or null for the first page."));
const limit = (most: number) => whole("How many to answer at most.", { least: 1, most });

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  read_policy: {
    purpose:
      "Read a body's policy or commitment, with its detail. Where `targetInText` is false, the figure of its target wasn't found in the passage cited for it: say that it is its declarer's word. Where it is null, say that it couldn't be told whether the passage has that figure.",
    args: record("The policy.", { policy: text("The policy's or commitment's id.") }),
  },
  policies_in_family: {
    purpose: "List the policies held in one series, each version on its own.",
    args: record("Which policies.", {
      series: text("The series' name, as its issuer writes it."),
      issuer: orNull(text("The issuer's entity id; null for every one.")),
      number: orNull(text("The policy's number in the series; null for every one.")),
      after,
      limit: limit(200),
    }),
  },
};
