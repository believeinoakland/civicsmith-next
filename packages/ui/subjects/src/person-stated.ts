// The passages that members attached to what somebody declared of a person: what is asked of them, and how a declared tie
// and its passages are one thing, in the picture and in the list.

import type { DeclaredRelation } from "@civicsmith/substrate-entities";
import type { StepStated } from "@civicsmith/substrate-ties";
import type { Walked } from "@civicsmith/substrate-traverse";
import {
  type Ask,
  layout,
  look,
  type Reading,
  said,
  tag,
  together,
  undetermined,
  type View,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { doubtsOf, gradeOf, inLine, type Named, named, passageNamed } from "./parts.ts";

export type Hop = Walked["paths"][number]["hops"][number];
export type Stated = { readonly steps: readonly StepStated[] };
/** What is told of the ties of a list, once it is asked for: none where nothing was declared. */
export type Relations = Named<readonly DeclaredRelation[]> & { readonly beside?: readonly Reading<Named<Stated>>[] };

/** The most ids asked about at once. */
const AT_ONCE = 500;
export const askStated = (ids: readonly string[]): Ask<Stated> =>
  look(OPS.stepSources, { of: [...new Set(ids)].slice(0, AT_ONCE) });
/** The same, with the names of the documents that the passages stand in. */
export const askStatedNamed = (ids: readonly string[]): Ask<Named<Stated>> =>
  named(askStated(ids), ({ steps }) => ({
    documents: steps.flatMap(({ sources }) =>
      sources.flatMap(({ cites }) => cites.map(({ document }) => document as string)),
    ),
  }));

const isSource = ({ kind }: Hop): boolean => kind === "step_source";
const isDeclared = ({ owner, presented }: Hop): boolean =>
  presented.presented === "declared" && owner === "@civicsmith/substrate-entities";
/** The steps of a picture that a passage may be attached to, or that are such a passage. */
export const statedIds = (steps: readonly Hop[]): readonly string[] =>
  steps.filter((hop) => isSource(hop) || isDeclared(hop)).map(({ id }) => id);

/** A step of a picture: as it was walked; or a declared one with the passages attached to it, which a walk gives apart. Of
 *  a declared one whose passages aren't read, it isn't known whether there are any (`untold`). */
export type Told = { readonly hop: Hop; readonly states?: StepStated; readonly untold?: "waiting" | "unread" };
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
export function joined(steps: readonly Hop[], reading: Reading<Stated> | undefined): readonly Told[] {
  const seen = new Set<string>();
  return steps.flatMap((hop): readonly Told[] => {
    if (!isSource(hop) && !isDeclared(hop)) return [{ hop }];
    if (reading?.is !== "read")
      return [isSource(hop) ? { hop } : { hop, untold: reading?.is === "waiting" ? "waiting" : "unread" }];
    const id: string = hop.id;
    const states = reading.value.steps.find(
      ({ relation, sources }) => (relation as string) === id || sources.some((one) => one.id === id),
    );
    // Of a passage whose tie no longer stands, that it states something is all there is to say.
    if (states === undefined || states.kind === null) return [{ hop }];
    if (seen.has(states.relation)) return [];
    seen.add(states.relation);
    return [{ hop, states }];
  });
}

/** What is said of a declared tie in a list: each passage attached to it, with who says that it states it and its grade;
 *  that none is; or that this could not be read. */
// canon:tehk02 — A declared relation without a source carries no grade and resolves no reference
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function statedOn(id: string, [reading]: readonly Reading<Named<Stated>>[] = []): View {
  if (reading?.is !== "read")
    return reading?.is === "waiting"
      ? said("screen.shell.loading")
      : undetermined(said("screen.explore.stated-unread"));
  const { given, names } = reading.value;
  const states = given.steps.find(({ relation }) => relation === id);
  if (states === undefined) return tag("screen.explore.declared", { means: "screen.explore.declared-means" });
  return together(
    ...states.sources.map(({ cites, assertedBy, grade, ...held }) =>
      layout(
        "small",
        inLine(
          ...cites.map((passage) => passageNamed(names, passage)),
          assertedBy.by === "member"
            ? said({ key: "screen.explore.stated-by", values: { member: assertedBy.member } })
            : null,
          ...doubtsOf(held),
          gradeOf(grade),
        ),
      ),
    ),
    states.more ? layout("small", said("screen.explore.stated-more")) : null,
  );
}
