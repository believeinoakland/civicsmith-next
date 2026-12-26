// What a test above does again and again: a project that draws on a question and concludes on an account of it.

import type { Id } from "@civicsmith/kernel-grammar";
import { conclude, drawOn, type StanceListed } from "@civicsmith/slice-project-stances";
import type { Who, World } from "@civicsmith/world";

/** Has a project draw on a question that has an accepted version (`accepted` of `@civicsmith/world/slice-inquiry` makes
 *  `first`), and conclude on it with nothing stated that would overturn it. */
export async function concludedFor(
  w: World,
  project: Id<string>,
  question: string,
  { who = "ann", version = "first" }: { readonly who?: Who; readonly version?: string } = {},
): Promise<StanceListed> {
  const { stance } = await w.done(who, drawOn, { project, question });
  const said = {
    falsifier: { none: true },
    falsifierDrafted: null,
    againstOffice: { against: false },
    comment: null,
    limited: false,
    seen: null,
  } as const;
  return (await w.done(who, conclude, { project, question, version, ...said, was: stance.act })).stance;
}
