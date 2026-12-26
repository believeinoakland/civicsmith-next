// A version that a project named, as `slice/citing` holds it now.
import type { Id } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type VersionStanding, versionStanding } from "@civicsmith/slice-citing";
import type { VersionNamed } from "./documents.ts";
import type { State } from "./state.ts";

/** The version named, or `null` once it was expunged, there or by its name here. Another version may have come to have
 *  its name since, so the digest is compared too. It is asked of a question the call sees, or by the scheduler's own
 *  context, so that a refusal says nothing else. */
export function standingOf(
  state: State,
  ctx: CallContext,
  question: Id<string>,
  { name, digest }: VersionNamed,
): VersionStanding | null {
  if (name === null) return null;
  const held = versionStanding(state.given.citing, ctx, question, name);
  return held.ok && held.value.digest === digest ? held.value : null;
}
