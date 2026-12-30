// Which act each determination of a case speaks of: that the words are what the details make, and which acts of two cases
// are one.
import { isSameAct } from "@civicsmith/found-rule-questions";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { actCalled } from "@civicsmith/slice-case-facts";
import type * as C from "../contract.ts";

type Acts = Pick<CaseDocument, "determinations">;

/** Whether what a case calls an act, and its office, is what its details make. */
const isCalledSo = ({ what, office, named }: CaseDocument["determinations"][number]["act"]): boolean =>
  actCalled(named) === what && named.office.name === office;
/** The places of the determinations whose act is called otherwise than its details make. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
export const actsMiscalled = ({ determinations }: Acts): readonly number[] =>
  determinations.flatMap(({ act }, place) => (isCalledSo(act) ? [] : [place]));

// canon:bcw5xd — Where another team's case judges the same act by the same norm, the two sets of answers stand side by side
export const sameActs: typeof C.sameActs = (one, other) =>
  one.determinations.flatMap(({ act }, first) =>
    other.determinations.flatMap(({ act: its }, second) =>
      isCalledSo(act) && isCalledSo(its) && isSameAct(act.named, its.named) ? [{ first, second }] : [],
    ),
  );
