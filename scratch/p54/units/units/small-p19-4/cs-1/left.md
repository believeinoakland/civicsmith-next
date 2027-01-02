# cs-1: left

main (ae65ffaf3) is merged in, claude/cs-1 is pushed, the description of 791 is up to date (body.md), the key lists are in order, no other open pull request holds it (407 and 410 are open on purpose).
It waits for one thing: the coordinator's word on `nsqcq09ne`, whose second part (a follow and a watch of one page tell one change twice) this branch brings out on main, so it is named a known fault in 791.
- Mend it here: recordSourceStatus takes the version found, intake/capture keeps the last change told and leaves the instant of one told again; slice/operations and slice/following give the version; the case: two callers, one change, one event. claude/w8-following then gives it in tellDocuments of slice/follow-readings. 791 then closes nsqcq09ne too.
- Or land past it: move the paragraph from "Known faults" to "Landed past", with the reason, and take out "It must not merge yet".
Nothing else is left.
