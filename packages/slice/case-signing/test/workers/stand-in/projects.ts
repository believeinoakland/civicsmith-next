// In the place of `slice/projects`: its one item that this package calls.
import type * as P from "@civicsmith/slice-projects";

/** What was shown of each project's stake, and whether it can be read now. */
export class Projects {
  readonly shown: string[] = [];
  isRead = true;
}
export const showStake: typeof P.showStake = (handle, project) => {
  const its = handle as unknown as Projects;
  if (!its.isRead) return { ok: false, code: "stake_unread" };
  its.shown.push(project);
  return { ok: true, value: true };
};
