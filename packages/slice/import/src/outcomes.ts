// Which outcomes the accepted cases of other teams state, for the packages above, by which a letter may say what one does.
import { casesInHand, editionPage, outcomesInHand, type PublisherSays } from "@civicsmith/slice-import-keeping";
import type * as C from "../contract.ts";
import { acceptedFindings } from "./acceptances.ts";
import { ImportState } from "./state.ts";

/** The stake that a publisher declares in the matter of its case, as last read; one expunged here since is as unread. */
const stakeOf = (says: PublisherSays | null) => {
  const stake = says?.matterStake ?? "stake_untold";
  if (stake === "stake_none") return "none_declared";
  return stake !== "stake_untold" && "says" in stake ? { says: stake.says } : "not_read";
};

// canon:jehzrp — An action rests on the record, a breach action on a case, and evidence-seeking actions may be taken at any point
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export const outcomesAccepted: typeof C.outcomesAccepted = (importing) => {
  const { held } = ImportState.of(importing).given;
  const accepted = acceptedFindings(importing);
  return [...casesInHand(held, "all")].flatMap(({ team, case: of, editions }) => {
    const [newest] = editions;
    if (newest === undefined || newest.publisher.newer !== null || newest.publisher.withdrawn !== null) return [];
    const { id, edition } = newest;
    const stake = stakeOf(editionPage(held, id).says);
    return outcomesInHand(held, id).flatMap(({ act, list, part, reads, findings: on, restsElsewhere }) => {
      const findings = on.map((finding) => ({ kind: "imported_finding", imported: id, edition, finding }) as const);
      const isCovered = !restsElsewhere && on.length > 0 && findings.every((one) => accepted(one)?.inForce === true);
      return isCovered ? [{ act, list, part, reads, in: { team, case: of, edition, findings, stake } }] : [];
    });
  });
};
