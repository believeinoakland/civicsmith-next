# br-route-2: the blind reading (pull request 1233)
Mended (c25159b7d, read by nobody else; about 50 lines in, 16 out):
1. A member who left the estimate unanswered until its time was over: the request read as if it had no run, offered "Start the assistant on it", and each press was refused, for ever. Told now as ended, with what to do. A run cut short as it opened can't be told from it and is told likewise.
2. Two entries for one wait: ui/feed `eachOnce` leaves `run_waits` out where the request says it (list, count, mutes). Case in app/plane assistant.cases.ts. No code of slice/assistant touched.
3. run_nothing and run_finished didn't say how to have the assistant look anew; now they do.
4. assertAsked names, at the start, a look whose package PLANE_PACKAGE lacks (`LOOKS`).
Rows of ASKED: all 20 read, with the packages of every op that above.ts asks: each can be answered. registers is refused by its own package before it asks (assisted_waits), as designed.
Judged sound: two presses and two devices (own mark, one run by `once`), a restart between note and run and between run and answer, a request out of sight, closed while its run works, a run's own member alone being told, no worker (no adapters, so nothing serves).
Left, not mended: words expunged on one device in the moment of the press on another (left.md).
np97jx0rb: all of it is met by 1227 and this: route registered, kept with whose it is, shown to its own, handed over, gone once done or expunged. Close it once merged.
Notices: n49jxrq54 (assistantRoute), nv119fdfb (runOfRequest), n2rth6sey (ui/home queue: the fourth gap is the screen's, not slice/assistant's).
Checks: `pnpm check` of the four folders once (only edge/words failed, on a banned phrase of mine), then edge/words alone, passed. Nothing run after the last merge of main. No AI was asked.
