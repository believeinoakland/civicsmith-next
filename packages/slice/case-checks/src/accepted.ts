// What the case says of another team's work it rests on: for a leg, a determination and a late disclosure alike.

import type { AcceptedWork } from "@civicsmith/slice-case-facts";
import { acceptedWork, type ImportedFindingRef } from "@civicsmith/slice-import";
import type { At } from "./legs.ts";
import type { Making } from "./making.ts";
import { isObject } from "./values.ts";

const isExpunged = (words: unknown): boolean => isObject(words) && "expungedBy" in words;
/** Another team's finding as the case states it, `null` where no acceptance of it is in force. A gap that nobody has
 *  put into words yet, or whose words were expunged, is wanted of whoever accepted it (`at`: the leg that rests on it,
 *  `null` for a determination's, of which none is stated then). */
// canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
export async function acceptedStated(
  making: Making,
  finding: ImportedFindingRef,
  at: At | null,
): Promise<AcceptedWork | null> {
  const work = await acceptedWork(making.state.given.importing, making.ctx, finding);
  if (!work.ok) {
    if (at !== null) making.unaccepted.push(at);
    return null;
  }
  const { value } = work;
  making.rests.imported.push({ imported: finding.imported, edition: finding.edition, finding: finding.finding });
  let isUnsaid = false;
  const said = (words: unknown): string => {
    if (typeof words === "string") return words;
    isUnsaid = true;
    return "";
  };
  const stated: AcceptedWork = {
    manifest: value.manifest,
    address: value.address,
    strength: value.strength,
    team: value.team,
    case: value.case,
    edition: value.edition,
    shownTheirs: value.shown === "shown",
    recreated: value.recreated,
    missing: value.missing.map(({ says }) => said(says)),
    unconfirmed: value.caveats.map(({ says }) => said(says)),
    accepted: {
      by: making.creditOf(value.accepted.by),
      at: making.moment(value.accepted.at),
      reason: said(value.accepted.reason),
    },
    openIssues: value.openIssues.map(({ issue }) => said(issue)),
  };
  if (at !== null) {
    const { says } = value;
    const publisherRemoved = says !== null && (isExpunged(says.identity) || isExpunged(says.matterStake));
    making.teams.push({ ...at, work: stated, publisherRemoved });
  }
  if (!isUnsaid) return stated;
  if (at !== null) making.want({ want: "acceptance_words", finding: at.question as never, leg: at.leg });
  else {
    making.want({ want: "acceptance_words", accepted: finding });
    making.unread("determinations");
  }
  return null;
}
