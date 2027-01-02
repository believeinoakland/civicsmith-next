// What a published edition states of a rule here, which whoever takes something back that it rests on reads first. It is
// public, so it stands beside the act also where how the rule reads now is withheld from the reader: it is what the edition
// says, and nothing of how the rule reads.

import { layout, linkBeside, loading, paragraph, said, undetermined, type View } from "@civicsmith/ui-shell";
import { type Stated, statedOf } from "./edition-seen.ts";
import { type MatterView, readOf } from "./matter-seen.ts";
import { small, space } from "./parts.ts";
import type { Rule } from "./rule-seen.ts";

const saysOf = ({ case: id, edition, title, says }: Stated): View =>
  paragraph(
    said({ key: "screen.matter.edition-says", values: { edition, title, says } }),
    space,
    linkBeside(`/public/cases/${encodeURIComponent(id)}/editions/${edition}`, said("screen.matter.edition-says-open")),
  );
/** What is public of a rule, beneath Civicsmith's statement of it: nothing where nothing is, or until it is read. */
// canon:ar00xf — A tension found after publication leaves the signed edition as it is
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function editionSays(view: MatterView, rule: Rule): View | null {
  const stated = statedOf(readOf(view, "stated"), rule);
  if (stated.is === "waiting") return null;
  if (stated.is !== "read") return small(undetermined(said("screen.matter.edition-says-unread")));
  return stated.value.length === 0
    ? null
    : layout("note", ...stated.value.map(saysOf), paragraph(said("screen.matter.edition-says-then")));
}
/** The same right before something is taken back, which says too that it is still being read. */
export const readFirst = (view: MatterView, rule: Rule): View | null =>
  isBeingRead(view, rule) ? loading : editionSays(view, rule);
/** Whether that is still awaited: an act that runs at one press is drawn only afterward. */
export const isBeingRead = (view: MatterView, rule: Rule): boolean =>
  statedOf(readOf(view, "stated"), rule).is === "waiting";
