# small-p32-1 (nks0t6wat, item 1193)
given.ts: couldBring, settles, movedAfter get the call; rules read once per call (ofCall); settle and moved are async, each with its own call.
Went past the notice in one point: movedAfter gets the call too, as slice/case-checks gives it.
Check passed once (check.log; times.txt has the slow cases). First case 63 s under load: no gain shown by that run; ci runs nothing for it (pass taken from the record), so it prints none.
Slowest cases left in the package: one rule put in and one left out (96 s, whole.cases), what showed an act was purged (87 s, outcomes.cases).
Read by nobody but its maker: 3f3513085.
