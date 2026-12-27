// What a determination rests on: findings of the project's published cases, of its cases that are checked and not yet
// published, and of other teams' that the team accepted.

import {
  field,
  type Given,
  layout,
  type Reading,
  said,
  section,
  together,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type Making, namedByCase, namedByPrepared, type Rested, restedKey } from "./making-seen.ts";
import type { MatterView } from "./matter-seen.ts";
import { asked, asText, choicesOf, line, small, valueIn } from "./parts.ts";
import { questionNamed, thingsOf } from "./things.ts";

const FINDINGS = "findings";
type Offered = { readonly rests: Rested; readonly shown: View };

/** Every finding that may be rested on, by its own ids, each with whose it is and how it stands. */
// canon:zx7qjw — A determination rests on at least one published, accepted or held finding
function offered({ readings }: MatterView): readonly Offered[] {
  return [
    ...(valueIn(readings.published)?.each ?? []).flatMap((one) => {
      if (one.is !== "read" || one.value.given.edition.standing.withdrawn) return [];
      const { given } = one.value;
      const things = thingsOf(one.value, namedByCase);
      const { case: id, edition } = given.edition;
      return given.findings.map(({ question }) => ({
        rests: { from: "published" as const, case: String(id), edition, finding: String(question) },
        shown: line(
          questionNamed(things, String(question)),
          said({ key: "screen.matter.of-edition", values: { edition } }),
        ),
      }));
    }),
    ...((): readonly Offered[] => {
      const all = valueIn(readings.prepared);
      if (all === null) return [];
      const things = thingsOf(all, namedByPrepared);
      return all.given.items
        .filter(({ state }) => state.is === "held")
        .flatMap(({ preparation, findings }) =>
          findings.map(({ finding }) => ({
            rests: { from: "held" as const, preparation: String(preparation), finding: String(finding) },
            shown: line(questionNamed(things, String(finding)), said("screen.matter.checked-unpublished")),
          })),
        );
    })(),
    ...(valueIn(readings.imported)?.each ?? []).flatMap((one) =>
      one.is !== "read"
        ? []
        : one.value.items
            .filter(({ acceptance }) => acceptance?.stands.is === "in_force")
            .map(({ ref, claim }) => ({
              rests: {
                from: "accepted" as const,
                imported: String(ref.imported),
                edition: ref.edition,
                finding: String(ref.finding),
              },
              shown: line(written(asText(claim)), said("screen.matter.of-another-team")),
            })),
    ),
  ];
}
const isCut = (reading: Reading<{ readonly given: { readonly next: string | null } }>): boolean =>
  (valueIn(reading)?.given.next ?? null) !== null;

/** Choosing them, `name` telling the field from another's here; those in `held` stand ticked, as the record has them.
 *  That none is listed is said only once every list was read. */
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
export function findingsToChoose(view: MatterView, name: string, held: readonly string[]): View {
  const { published, prepared, imported } = view.readings;
  const all = offered(view);
  const { beside, instead } = choicesOf(
    [asked(published), isCut(asked(published))],
    [asked(prepared), isCut(asked(prepared))],
    [asked(imported), isCut(asked(imported))],
    ...(valueIn(published)?.each ?? []).map((one) => [one, false] as const),
    ...(valueIn(imported)?.each ?? []).map((one) => [one, (valueIn(one)?.next ?? null) !== null] as const),
  );
  return all.length === 0
    ? (instead ?? small(said("screen.matter.no-finding")))
    : together(
        field({
          name,
          label: "screen.matter.which-findings",
          help: "screen.matter.which-findings-help",
          takes: { any: all.map(({ rests, shown }) => ({ value: restedKey(rests), words: shown })) },
          held: held.filter((key) => all.some(({ rests }) => restedKey(rests) === key)),
        }),
        beside,
        beside === null && held.some((key) => !all.some(({ rests }) => restedKey(rests) === key))
          ? small(said("screen.matter.findings-gone"))
          : null,
      );
}
export const findingsTicked = (view: MatterView, name: string, { ticked }: Given): readonly Rested[] => {
  const keys = ticked(name);
  return offered(view)
    .map(({ rests }) => rests)
    .filter((rests) => keys.includes(restedKey(rests)));
};

export const restsOn = (view: MatterView, { rested }: Making): View =>
  section(
    "screen.matter.rests-on",
    layout("stack", layout("note", said("screen.matter.rests-on-says")), findingsToChoose(view, FINDINGS, rested)),
  );
export const chosenRests = (view: MatterView, _making: Making, given: Given): readonly Rested[] =>
  findingsTicked(view, FINDINGS, given);
