**That somebody looked again at something which a hidden paper did tells every owner of a case that the finding moved.** Weight 2.

`TOLD.stances` (`src/moved.ts`) takes every entry of `projectChangedAfter` of `slice/project-stances` on a finding of the case for `finding_moved`, `looked_again` and `flag_looked_at` among them. Where what was looked at is told only to whoever may see a paper limited to another project, the look itself is withheld from the others (`flagLookSeen`), and the case tells them of it all the same.

Example: another project's paper moves the day of an event under a finding. Ann, who sees it, looks again and notes that nothing changes. Bo's case is void since "the finding moved", and he finds nothing.

To mend: the feed's entry says nothing of what was looked at, so `slice/project-stances` has to answer who may be told of an entry, as `normChangesSeen` does for norms; `whatMoved` then asks it in the project's own sight, and sets `untold` where it is withheld.

Beside it, older too: where a case knowingly carries a paper of another project, a connection that the project's own papers don't have is marked by the whole record (`derivedMark`, `src/cited.ts`), so that a further hidden paper which moves it is told as `finding_moved`.

Found by reading the code, not by a run.
