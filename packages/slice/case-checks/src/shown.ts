// What an owner is shown of a case beside its faults: each document with what confirms it, each finding against the
// project's bar, and whom the case concerns.

import { againstBar } from "@civicsmith/slice-basis";
import type { ConcernsShown, DocumentShown, FindingWeighed, PhotoStands } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { entityOf } from "@civicsmith/substrate-entities";
import { officeReadAs, tiesConcerning } from "@civicsmith/substrate-organisations";
import type { Composition } from "./compose.ts";
import { concernedBy } from "./concerned.ts";
import { confirmedAs, isWithArchive } from "./confirming.ts";
import type { Stated } from "./making.ts";
import { acknowledgedAct } from "./standing.ts";

/** What holds of a photo, by how it travels and by what it counts as public. */
// canon:jbyp51 — The ceremony's Photos step: marking who and what to obscure
function photoStands({ is, travels, covers }: Stated): PhotoStands | null {
  if (is !== "photo") return null;
  if (covers.publicBy !== null) return "public";
  if (travels.as === "private_list") return "private_list";
  // Of one out of use it isn't told whether anybody looked.
  return travels.as === "unchecked" || travels.as === "held" ? "unchecked" : "looked_at";
}

/** Each document of the case, with who confirms its capture and which owner relies on it all the same. */
// canon:cg6zej — Publication ceremony
// canon:mxjzg3 — A load-bearing Grade B whose co-attestation failed is never refused outright
export function documentsShown({ making, pins }: Composition): readonly DocumentShown[] {
  const { state, project } = making;
  const acts = pins.acknowledged.flatMap((act) => acknowledgedAct(state, project, act) ?? []);
  return making.reach.materials.flatMap(({ material }) => {
    const one = making.stated(material);
    if (one === null) return [];
    // One that waits for something isn't stated yet, and is told as it would be with its archive.
    const travels = making.travelling.get(material);
    const { lacking, accounts } = confirmedAs(one.confirmed, travels === undefined || isWithArchive(travels));
    const act = acts.find(({ kind, thing }) => kind === "self_attested" && thing === material);
    return [
      {
        document: material,
        grade: one.grade,
        coAttested: lacking.length === 0,
        lacking,
        acknowledged: act === undefined ? null : { by: act.by, at: act.at, reason: act.reason ?? "" },
        photo: photoStands(one),
        accounts: accounts.map(({ words, at, inTheCase }) => ({ words, at, inTheCase })),
      },
    ];
  });
}

/** Each finding the case puts forward against the project's bar; one whose strength can't be told is left out, since
 *  it is wanted. */
// canon:k1dpv8 — Every load-bearing finding of a case meets the project's bar
// canon:5ph26k — A case has no strength of its own
export function findingsWeighed(
  { chain, pins }: Composition,
  { bar }: Pick<CaseDocument, "bar">,
): readonly FindingWeighed[] {
  return pins.findings.flatMap(({ question, key, role }) => {
    const strength = chain.strengths.get(question);
    if (role === null || strength === undefined) return [];
    const against = againstBar(bar, strength);
    const below = role === "relied_on" && against.stands === "short" ? against.on : [];
    return [{ finding: question as FindingWeighed["finding"], key, role, strength, below }];
  });
}

/** Everyone the case concerns (`concernedBy`), with whether whoever prepares it declared a tie to them, which the case
 *  then discloses (`tiesStated`); `null` where that can't be told. */
// canon:ebenw9 — Before publication, each publishing member attests that they have no undeclared tie
export function concernsShown({ making, pins }: Composition): readonly ConcernsShown[] | null {
  const { ctx, state } = making;
  const { given } = state;
  const { findings, concerned } = pins;
  const all = concernedBy(state, ctx, { findings, calculations: making.reach.calculations, concerned });
  if (all === null) return null;
  // A tie names whom it was declared to, which may be an office corrected since.
  const tied = new Set(
    tiesConcerning(given.organisations, ctx, ctx.caller, all).map(({ to }) =>
      officeReadAs(given.organisations, to.entity),
    ),
  );
  return all.flatMap((id) => {
    const entity = entityOf(given.entities, ctx, id);
    return entity.ok ? [{ entity: id, name: entity.value.label, declared: tied.has(id) }] : [];
  });
}
