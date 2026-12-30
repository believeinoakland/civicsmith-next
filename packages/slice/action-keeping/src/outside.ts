// Whether what Civicsmith states outside the team may rest on a document. One place answers it, for an action, a text and
// an escalation.
import { isShownGenuine, restsOf } from "@civicsmith/intake-sources";
import type { Id } from "@civicsmith/kernel-grammar";
import { openToAll } from "@civicsmith/slice-project-stances";
import type { State } from "./state.ts";

/** What somebody unnamed gave may, once something recorded shows it genuine: that they gave it is told by nothing here. */
// canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export function mayStandOutside(state: State, document: Id<string>): boolean {
  const { sources, stances, whole } = state.given;
  if (sources === undefined || !openToAll(stances, document)) return false;
  const stands = restsOf(sources, whole(), document, "public");
  if (!stands.ok) return false;
  if (stands.value === "no_source" || stands.value === "named") return true;
  const genuine = isShownGenuine(sources, whole(), document);
  return genuine.ok && genuine.value;
}
