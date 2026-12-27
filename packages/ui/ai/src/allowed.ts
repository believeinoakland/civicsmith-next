// Which AIs may be used for the team's work or a project's, and keeping the team's or a project's material away from all
// of them.

import type { AiId, KeptAway } from "@civicsmith/slice-ai-catalog";
import {
  act,
  called,
  field,
  form,
  layout,
  list,
  row,
  said,
  strong,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import type { PageOf } from "./limits.ts";
import { OPS } from "./ops.ts";
import { aiNamed, byAndWhen, entryOf, type Fields, isOwn, type Known, line, planNamed, space } from "./parts.ts";

/** An AI with who provides it, since two providers may have the same one. */
function withProvider(known: Known, id: AiId): View {
  const ai = entryOf(known, id)?.ai;
  return line(
    strong(called(aiNamed(known, id))),
    ai === undefined
      ? null
      : isOwn(ai)
        ? said("screen.ai.own")
        : called([...new Set(ai.plans.map(({ plan }) => planNamed(known, plan)))].join(", ")),
  );
}

/** Which AIs may be used: what is allowed now, and for whoever sets it a box for each that could be. A project's are
 *  among those the team allows, and the team's among all that are listed. */
// canon:qqzcdd — The team's administrator sets which listed AIs members may use; a project only narrows; a member adds accounts, not entries
export function allowedPart(
  allowed: readonly AiId[] | null,
  of: PageOf,
  sets: boolean,
  fields: Fields,
  known: Known,
): View {
  const open = (known.catalog?.entries ?? [])
    .filter(
      ({ notOffered }) =>
        of.kind === "team" ||
        !Object.values(notOffered).some((why) => why.some((one) => one.why === "not_allowed" && one.by === "team")),
    )
    .map(({ ai }) => ai.ai);
  // One that is allowed and no longer listed stays among the boxes, so that saving the others doesn't leave it out unseen.
  const all = [...new Set([...open, ...(allowed ?? [])])].sort((one, other) =>
    aiNamed(known, one).localeCompare(aiNamed(known, other), known.language),
  );
  const held = allowed ?? all;
  const name = `allowed-${fields.mark("allowed", held)}`;
  const isTeams = of.kind === "team";
  const now = said(
    allowed !== null
      ? isTeams
        ? "screen.ai.allowed-these"
        : "screen.ai.project-allowed-these"
      : isTeams
        ? "screen.ai.allowed-all"
        : "screen.ai.project-allowed-all",
  );
  if (!sets)
    return layout(
      "stack",
      layout("note", now),
      allowed === null ? null : list(allowed.map((one) => withProvider(known, one))),
    );
  return layout(
    "stack",
    layout("note", now),
    form(
      field({
        name,
        label: isTeams ? "screen.ai.allowed-label" : "screen.ai.project-allowed-label",
        takes: { any: all.map((value) => ({ value, words: withProvider(known, value) })) },
        choices: "plain",
        held,
      }),
      layout(
        "acts",
        act(OPS.allowAis, {
          label: isTeams ? "screen.ai.allowed-save" : "screen.ai.project-allowed-save",
          tone: "primary",
          reason: "none",
          args: (given) => {
            const ticked = given.ticked(name);
            return allowed !== null && allowed.length === ticked.length && allowed.every((one) => ticked.includes(one))
              ? { missing: "screen.ai.nothing-changed" }
              : { for: of, ais: ticked };
          },
          then: () => fields.saved("allowed"),
        }),
        allowed === null
          ? null
          : act(OPS.allowAis, {
              label: isTeams ? "screen.ai.allowed-widen" : "screen.ai.project-allowed-widen",
              reason: "none",
              args: () => ({ for: of, ais: null }),
            }),
      ),
    ),
  );
}

// ---- keeping material away ----

/** That material is kept away from AI, by whom, since when and why in their words, as everyone it is for is told it.
 *  `null` where it isn't. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
export function keptShown({ on, by, at, reason }: KeptAway, whose: PageOf["kind"]): View | null {
  if (!on) return null;
  return layout(
    "sheet",
    row({
      mark: withIcon("withheld"),
      words: strong(said(whose === "team" ? "screen.ai.kept-team" : "screen.ai.kept-project")),
      beneath: at === null ? null : byAndWhen(by, at),
      says: layout(
        "stack",
        reason === null ? null : layout("passage", written(reason)),
        layout(
          "small",
          said(whose === "team" ? "screen.ai.kept-team-says" : "screen.ai.kept-project-says"),
          space,
          whose === "team" ? null : [said("screen.ai.keep-shared"), space],
          said(whose === "team" ? "screen.ai.kept-team-ask" : "screen.ai.kept-project-ask"),
        ),
      ),
    }),
  );
}

/** Keeping it away, or taking that back, each with a reason that everyone it is for reads. */
// canon:1z1391 — Every member sees who kept the team's material away from AI, when, and why
// canon:c93069 — A project's "no AI" covers what is its own; material it shares follows the team's setting
export const keepingAway = ({ on }: KeptAway, of: PageOf): View =>
  layout(
    "stack",
    layout(
      "note",
      said(
        of.kind === "team"
          ? on
            ? "screen.ai.kept-team"
            : "screen.ai.keep-team-says"
          : on
            ? "screen.ai.kept-project"
            : "screen.ai.keep-project-says",
      ),
      of.kind === "team" || on ? null : [space, said("screen.ai.keep-shared")],
    ),
    layout("small", said(of.kind === "team" ? "screen.ai.kept-reason-team" : "screen.ai.kept-reason-project")),
    layout(
      "acts",
      act(OPS.keepFromAi, {
        ...(on ? { label: "screen.ai.keep-no-more" as const } : {}),
        args: ({ reason }) => ({ what: of, on: !on, reason }),
      }),
    ),
  );
