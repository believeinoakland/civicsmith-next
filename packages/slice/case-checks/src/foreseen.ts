// What the published record would refuse of a case, asked before anyone signs: of its text once it has one, and of every
// document it reaches that was deleted as unlawful to hold whether it has or not.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { Actor } from "@civicsmith/kernel-store";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { StatedFault } from "@civicsmith/slice-case-judging";
import { unlawfulOver } from "@civicsmith/slice-public-docket";
import { type EditionForeseen, foreseeEdition } from "@civicsmith/slice-publication";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { findingKey } from "./chain.ts";
import type { Found } from "./checks.ts";
import type { Composition } from "./compose.ts";
import type { MaterialPin, Pins } from "./pins.ts";
import type { State } from "./state.ts";
import { orElse } from "./values.ts";

type Reached = readonly Pick<MaterialPin, "material" | "behind">[];
export const reachedBy = (now: Composition, kept: Pins | null): Reached =>
  kept?.materials ?? now.making.reach.materials;
type Asked = {
  readonly state: State;
  readonly document: CaseDocument;
  /** What the case reaches, with what stands behind each. */
  readonly reached: Reached;
  /** A document as the case states it, where its text doesn't have it. */
  readonly statedAs: (material: string) => { readonly stated: Sha256Hex } | null;
  readonly signer: Actor;
};
export type Foreseen = {
  /** Whether the published record was asked everything, which it is of a text that passes its own checks alone. */
  readonly foreseen: boolean;
  readonly refused: readonly Found[];
  /** What the case states of its rules, or in its members' own words, that isn't so. */
  readonly stated: readonly StatedFault[];
  /** What of the text this program can't read, or takes for another team's. */
  readonly unread: EvidencePart | null;
};

/** What is told by a check of its own: the faults of the document and of what it states, and a list or a profile that is
 *  shipped no more (`determination_misstated`). */
const TOLD_APART: ReadonlySet<string> = new Set(["case_checks_failed", "rule_files_outdated"]);
/** That something the published record would say couldn't be asked of it. */
const UNMADE: Found = { isUnmade: true };
/** Every document deleted as unlawful to hold that a case reaches, by the docket entry that deleted it: what it states,
 *  or what stands behind that, when what it states is named and nothing is said of what is behind. */
// canon:xxcn1b — A document deleted as unlawful to hold is refused when it is brought again, unless an owner records a reason
function unlawfulIn({ state, document, reached, statedAs }: Asked) {
  return reached.flatMap(({ material, behind }): (Found & { readonly material: Sha256Hex | null })[] => {
    const by = [material, ...behind].map((one) => unlawfulOver(state.given.docket, one as Id<string>)).find(Boolean);
    const stated = document.materials.find((one) => one.document === material)?.sha256;
    const at = stated ?? statedAs(material)?.stated ?? null;
    return by == null ? [] : [{ material: at, why: "material_unlawful", by }];
  });
}

// canon:k69p2v — The publication checks run in full, without writing anything, before the first step of signing
export function foresee(asked: Asked, text: string | null, isNew: boolean): Foreseen {
  const unlawful = orElse<readonly Found[]>(() => unlawfulIn(asked), [UNMADE]);
  if (text === null) return { foreseen: false, refused: unlawful, stated: [], unread: null };
  const answer = orElse(() => foreseeEdition(asked.state.given.publication, text, asked.signer), null);
  if (answer === null) return { foreseen: false, refused: [...unlawful, UNMADE], stated: [], unread: null };
  // A document that fails its own checks is told by those, and nothing more is asked of it until they are met. What it
  // states of rules and in its members' own words is asked by the published record alone, once those are met.
  if (!answer.ok)
    return {
      foreseen: false,
      refused: unlawful,
      stated: (answer.faults ?? []).flatMap((one) => ("words" in one ? [one] : [])),
      unread: TOLD_APART.has(answer.code) ? null : answer.code === "team_differs" ? "team" : "method",
    };
  const told = (answer.value as EditionForeseen).flatMap(({ refused: why, detail }): Found[] => {
    // A new case has no id until it is prepared.
    if (isNew && why === "case_not_drawn") return [];
    const { finding, file, by } = detail;
    if (why === "material_unlawful" && unlawful.some((one) => one.material === (file ?? null))) return [];
    return [
      {
        why,
        by: by ?? null,
        ...(finding === undefined ? {} : { finding: findingKey(finding) }),
        ...(file === undefined ? {} : { material: file as Sha256Hex }),
      },
    ];
  });
  return { foreseen: true, refused: [...unlawful, ...told], stated: [], unread: null };
}
