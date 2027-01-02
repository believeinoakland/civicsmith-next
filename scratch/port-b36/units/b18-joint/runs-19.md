# The one list of claude/sm-b18-joint, as Port B #19 leaves it (31 December 2026, 18:15 UTC)
Head e5f1be8a2b, pushed; no uncommitted line. What ran stood at b35eeb8772 with the mend of rule-not-shown (now that commit), so nothing changed since.

| Group | Outcome |
|---|---|
| B (time, norms, norm-binding, norm-answers, determinations, case-words, case-document, case-check-forms, docket-signing, case-checks, ui/published, ui/case) | passed whole, all passes kept |
| A but for the four below (office-acts, money, register-imports, wizard-scripts, ui/subjects, ui/projects, edge/words, app/plane and what goes with them) | passed; 11 passes NOT kept, since Port B #19 edited the worktree meanwhile. ci runs them |
| slice/assistant, counsel-packets, plan-replies, plans | RED TWICE: 15 cases in A, 10 in C, every one "Durable Object storage operation exceeded timeout" (`overloaded: true`), no failed assertion. red-a.txt and red-c.txt name them; two are red in both, both of slice/plans by their words ("a day goes to who took it up last ...", "a plan opens on what is suspected ...") |

**The cause of the four isn't known. Don't run them again before it is.** Port B #19 first said that two groups at once had run the memory out. That can't be all: in C they ran with no other group. Two readings, neither shown:
1. The machine: in C too the kernel killed two esbuild for memory, and which cases fail differs between the runs. These are the longest suites of the list (271 to 694 s), four side by side.
2. The code: all four are packages that this branch changes (1261: forgetters, daily removals, consumers), while suites as heavy (case-checks, app/plane) passed in the same way of running. PORT-B-HANDOVER.md: "A test world that doesn't store each call's writes before the next (`apart`) passes the platform's 30 seconds only on a fast runner".
Look first, by reading: the times of these four suites in ci's logs of the last pull requests on main against 271, 331, 309 and 570 s here; whether their worlds store apart; whether a consumer of this branch runs on and on in a world that settles (`leftDue`, src/leaving.ts, src/consumer.ts). Then decide.
