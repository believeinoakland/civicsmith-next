# p16-copies-declared: left to do (waits to land)

Waits for pull request 623 (claude/fb-closing): it changes the same file, tools/workers-test/copies.ts (its hunk is in putBack, line 142; ours in takeCopy, line 97; they should merge without conflict). On 25 December its ci had failed (shares 2 and 3) and auto-merge was on. No other open pull request shares a file. claude/p16-store-copies and claude/w4-organisations have merged.

Done: the branch is pushed at b9d81647f, clean. origin/main is NOT merged in. The question is raised: qe286610v on 3jyfzs, and named in the unit's page. Key lists are in order; canon merged --dry-run raises nothing. The notices were read. The pull request's description is ready in /tmp/claude-0/s/952222146101/scratchpad/store-copies/p16-copies-declared/description.md (take out its one NEXT WORKER remark).

Once 623 has merged:
1. git fetch, merge origin/main once. Check packages/substrate/people alone (pnpm check packages/substrate/people), and only if main changed it or what 623 changed of kernel/store's closeRestoration bears on its cases; the last full check passed at 2c67e562f. No people file calls closeRestoration itself; its cases use tools/workers-test.
2. canon package-keys --check --since origin/main; canon merged --dry-run.
3. canon notices --below substrate/people: expect n2jwbxa3a (met here) and nxztk9rnq (not ours; name it). n1stn6078 is 623's.
4. Push; open the pull request with gh api, title "substrate/people: whom a source is leaves a team's copy locked, and in no other way"; unsubscribe from its notices at once.
5. Neither merge nor turn on auto-merge. n2jwbxa3a is closed with the pull request's number.
