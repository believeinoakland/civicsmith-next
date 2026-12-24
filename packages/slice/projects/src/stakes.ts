// The stake a project that has published declares in its matter, shown to the public beside the team's own.
import type { Id } from "@civicsmith/kernel-grammar";
import { showMatterStake } from "@civicsmith/slice-public-read";
import { hasPublished } from "@civicsmith/slice-publication";
import type { NothingPublished, StakeUnread } from "../contract.ts";
import { accept, type Judged, refuse } from "./outcome.ts";
import type { ProjectsState } from "./state.ts";

// canon:xn8hzq — A team may also declare a stake in one matter, and is asked about it before a higher-stakes action
// canon:rhyyaf — Everything the team sends or publishes carries its public identity and its declared stake
export function showStake({ given }: ProjectsState, project: Id<string>): Judged<true, NothingPublished | StakeUnread> {
  if (!hasPublished(given.publication, project)) return refuse("nothing_published");
  const declared = given.stake(project);
  if (declared === null) return refuse("stake_unread");
  const { stake, since } = declared;
  const says = stake === null || since === null ? null : { says: stake, since };
  const shown = showMatterStake(given.publicRead, project, says);
  return shown.ok ? accept(true) : refuse("nothing_published");
}
