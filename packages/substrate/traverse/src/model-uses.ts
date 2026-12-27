// What traverse's ops tell a model: each op's purpose and the shape its parser takes, by the op's name, in English no
// member reads. An op that admits the assistant and has no entry here fails as it is declared.
import { type ModelUse, shapes } from "@civicsmith/kernel-ops";

const { either, flag, list, orNull, record, text, whole } = shapes;

/** What each op tells a model, by the op's name. */
export const modelUses: Readonly<Record<string, ModelUse>> = {
  explore: {
    purpose:
      "Follow connections outward from one thing in the record, or find the paths between two, as of a moment. Each hop is cited and graded. References in a text that only members may read were not counted, whether or not there are any. `removed` names a document from which something that connections rest on was removed, and the day: say so, since one may be missing.",
    args: record("The walk.", {
      from: text("The id it starts from."),
      to: orNull(text("The id it must reach; null for everything within the depth.")),
      kinds: orNull(list("The kinds of connection to follow, by name; null for every kind.", text("A kind's name."))),
      at: text("The moment it is read as of, as YYYY-MM-DDTHH:MM:SSZ."),
      depth: orNull(whole("The most hops; null for 8.", { least: 1, most: 10 })),
      inquiry: orNull(text("The id of the inquiry whose hunches are followed too; null to follow none.")),
    }),
  },
  verify_chain: {
    purpose: "Check that a chain of connections cited earlier still holds.",
    args: record("The chain.", {
      chain: list(
        "Its hops, in order.",
        either("A hop, its values as `explore` answered them.", [
          record("A derived hop.", {
            derived: flag("Always true."),
            kind: text("The connection's kind."),
            from: text("The id it leaves."),
            to: text("The id it reaches."),
            derivation: record("How it was derived.", {
              method: text("The method."),
              asOf: text("The moment it was derived as of."),
            }),
            id: text("The connection's id."),
          }),
          record("Any other hop.", {
            derived: flag("Always false."),
            id: text("The connection's id."),
            kind: text("The connection's kind."),
            owner: text("The name of the package that holds it."),
          }),
        ]),
        { least: 1, most: 10 },
      ),
    }),
  },
};
