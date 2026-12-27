// A case that asks what it is given: what it carries is the paper its finding rests on, and it states things as an
// edition published before does.
import type { Id } from "@civicsmith/kernel-grammar";
import type { StatedInCase } from "@civicsmith/slice-case-checks";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { checkCaseDocument } from "@civicsmith/slice-case-judging";
import type { QuestionId } from "@civicsmith/slice-inquiry";
import { editionAsSigned, findingAt } from "@civicsmith/slice-publication";
import { TIPS, value, type Who, type World } from "@civicsmith/world";
import { publicationOf } from "@civicsmith/world/slice-publication";
import { determinationsForCases } from "../../contract.ts";
import type { foundPublished } from "./support.ts";
import { successesOf } from "./world.ts";

type Found = Awaited<ReturnType<typeof foundPublished>>;
export const caseOf = (w: World, { edition, question, document }: Found, version = edition) => {
  const publication = publicationOf(w);
  const slot = determinationsForCases(successesOf(w));
  const of = { case: edition.case, findings: [question as QuestionId], words: [] };
  const { document: signed } = value(editionAsSigned(publication, version));
  const { key, sha256 } = value(findingAt(publication, version, question as QuestionId));
  const [paper] = signed.materials;
  if (paper === undefined) throw new Error("the case carries no paper");
  const stated: StatedInCase = {
    shownBy: (all) =>
      all.map((one) => {
        if ("piece" in one && one.piece.document === document) return { to: "material", material: paper.sha256 };
        return "question" in one && one.question === question ? { to: "finding", finding: key } : { notCarried: true };
      }),
    finding: (asked, digest) => (asked === question && (digest === null || digest === sha256) ? key : null),
    accepted: async () => null,
    credit: (member) => ({ level: "name", name: member }),
    moment: (at) => at,
  };
  const read = async (who: Who = "ann", project: Id<string> = TIPS) => slot.read(await w.as(who), project, of, stated);
  /** Whose acts these are, and on which findings: the same determinations as `read` states. */
  const offices = async (who: Who = "ann", beneath: readonly string[] = []) =>
    slot.offices(await w.as(who), TIPS, of, (asked, digest) => {
      if (beneath.includes(asked)) return "beneath";
      return asked === question && digest === sha256 ? "chosen" : null;
    });
  /** What the case's own checks find in what it is given, stated in its next edition. */
  const faults = ({ determinations, outcomes }: Pick<CaseDocument, "determinations" | "outcomes">) =>
    checkCaseDocument({ ...signed, edition: signed.edition + 1, determinations, outcomes })
      .filter(({ determination, outcome }) => determination !== null || outcome !== null)
      .map(({ check, determination, outcome }) => [check, determination, outcome]);
  let last: string | null = null;
  /** Whether something moved since this was last asked. */
  const moved = (): boolean | null => {
    const now = slot.movedAfter(TIPS, of, last);
    if (now === null) return null;
    last = now.next;
    return now.moved;
  };
  return { slot, of, stated, key, paper: paper.sha256, read, offices, faults, moved };
};
