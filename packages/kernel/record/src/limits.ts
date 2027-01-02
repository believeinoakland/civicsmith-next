// What a limit to projects says of a bundle, whether or not one is held: whom it lets in, and the kinds of bundle whose
// limit says whose work they are.
import type { Id } from "@civicsmith/kernel-grammar";
import type { Sight } from "@civicsmith/kernel-ops";
import type { RecordHold } from "../contract.ts";
import { Hold } from "./kernel.ts";
import { letsIn } from "./rows.ts";

// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const limitLetsIn = (
  hold: RecordHold,
  sight: Sight,
  bundle: Id<string>,
  limitedTo: readonly Id<string>[],
): boolean => letsIn(Hold.of(hold).kernel, sight, bundle, limitedTo);

export const kindsOfOwnWork = (hold: RecordHold): readonly string[] => Hold.of(hold).kernel.declared.ownWork;
