// The pause of unattended fetching, as the package that keeps it answers.
import { fetchingPause, type PauseNow } from "@civicsmith/slice-standing-acts";
import type { FollowingState } from "./state.ts";

// canon:v5vcb4 — Only an administrator pauses or resumes unattended fetching, and while paused every look says so
export function pauseNow(state: FollowingState): PauseNow {
  const paused = fetchingPause(state.given.operating);
  return paused.ok ? paused.value : paused.code;
}
