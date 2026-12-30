// The things of the record that a hunch, or what bears on one, names: a passage, a document, a question, or something the
// registry holds.

import { type View, written } from "@civicsmith/ui-shell";
import { documentName, isObservation, untold } from "./parts.ts";
import {
  documentAsk,
  entityNamed,
  type Known,
  labelsAsk,
  nameOf,
  questionAsk,
  type Target,
  toldOf,
  type Wanted,
  wantedOnly,
} from "./targets.ts";

/** A thing the record holds, by its id, or a passage of one. */
export type Matter =
  { readonly record: string } | { readonly piece: { readonly document: string; readonly address: string } };

const onPiece = ({ document, address }: Extract<Matter, { piece: unknown }>["piece"]): Target =>
  ({ kind: "content", document, address }) as unknown as Target;

/** A rule, a duty or a calculation as a leg would rest on it, by which it is asked for and named; `null` for others. */
function heldAs(record: string): Target | null {
  const as = record.startsWith("STD-")
    ? { kind: "standard", norm: record, portion: null }
    : record.startsWith("DUT-")
      ? { kind: "occurrence", obligation: record }
      : record.startsWith("CALC-")
        ? { kind: "calculation", calculation: record }
        : null;
  return as as unknown as Target | null;
}

/** What is asked to say what these are called, nothing twice. */
export const mattersWanted = (matters: readonly Matter[]): readonly Wanted[] => [
  ...new Map(
    matters
      .flatMap((one) => {
        const target = "piece" in one ? onPiece(one.piece) : heldAs(one.record);
        if (target !== null) return wantedOnly([target]);
        if ("piece" in one) return [];
        return one.record.startsWith("INQ-")
          ? [questionAsk(one.record)]
          : one.record.startsWith("INFO-") || isObservation(one.record)
            ? [documentAsk(one.record)]
            : [labelsAsk([one.record])];
      })
      .map((one) => [one.key, one]),
  ).values(),
];

/** What one of them is called, or that this couldn't be read. */
export function matterNamed(matter: Matter, known: Known, question: string): View {
  if ("piece" in matter) return nameOf(onPiece(matter.piece), known, question);
  const { record } = matter;
  const target = heldAs(record);
  if (target !== null) return nameOf(target, known, question);
  const asked = toldOf(known, record, "question")?.question;
  if (asked !== undefined) return written(asked.words);
  const held = toldOf(known, record, "document")?.held;
  if (held !== undefined) return documentName(held);
  const labels = toldOf(known, labelsAsk([record]).key, "labels")?.labels;
  return labels === undefined ? untold({ is: "unreached" }) : entityNamed(record, labels[0]?.label ?? null);
}
