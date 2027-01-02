fl22-t: pull request 886 is open (branch claude/sm-22-t, head 5c845d530), origin/main merged in at 9ffd38c53, session unsubscribed. Auto-merge is off.

Holds it:
1. Pull request 885 (documents alone, no file shared) had auto-merge on. Once merged, nothing to do here unless a conflict.
2. The description names a known fault (step f): numbers in forms the contract lists as not found stay readable, against vkn739.
   - No sign at all ("612 345 678"): question qa6bjj7rd for Bob, built as recommended (left readable).
   - A sign that isn't read ("612 345 678 mobile", "M 612 345 678", "no. 0612345678", "030 1234 567", "0 30 / 12 34 56 78", "06·12·34·56·78", three unlike numbers parted by blanks): could be mended in packages/found/jurisdictions/src/phone-runs.ts. Each example was run on the final code.
   The coordinator decides: land as is, or have the second kind built first. If built, change the contract's list, the unit's page and the description (body.md here).

Checks after the merge: package-keys up to date; `merged --dry-run` raises no notice; `notices --below found/jurisdictions` names nr107z9pb alone, which 886 closes. No package check was run after the merge: main changed nothing in the package.
verify.mjs here runs the examples.
