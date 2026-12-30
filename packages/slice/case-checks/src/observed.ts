// The observations that a case carries, and their words: a member's own, which the case carries whole and doesn't state.
import type { Id, Sha256Hex } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { observationFile } from "@civicsmith/slice-content";
import type { Making } from "./making.ts";
import type { State } from "./state.ts";

/** An observation that a case carries, by its id and by the fingerprint the case states. */
export type Observed = { readonly id: Id<string>; readonly stated: Sha256Hex };
/** Those of which a case being composed carries the words, whatever else of it can't be stated yet. */
export const observedIn = (making: Making): readonly Observed[] =>
  [...making.travelling].flatMap(([id, { as }]) => {
    const one = making.stated(id);
    return one?.is === "observation" && as !== "fingerprint" ? [{ id: one.material, stated: one.stated }] : [];
  });
/** The same of a case as it is stated. */
export const observedOf = ({ materials }: CaseDocument): readonly Observed[] =>
  materials.flatMap(({ is, document: id, sha256: stated, travels }) =>
    is === "observation" && travels.as !== "fingerprint" ? [{ id, stated }] : [],
  );

/** What a member observed, by the fingerprint the case states; `words` is `null` where the call can't read them. */
export type Account = { readonly stated: Sha256Hex; readonly words: string | null };
export const accountsOf = ({ given }: State, ctx: CallContext, observed: readonly Observed[]): readonly Account[] =>
  observed.map(({ id, stated }) => {
    const file = observationFile(given.contents, ctx, id);
    // Its words stand after its id and the date it states.
    return { stated, words: file.ok ? file.value.slice(file.value.indexOf("\n\n")) : null };
  });
