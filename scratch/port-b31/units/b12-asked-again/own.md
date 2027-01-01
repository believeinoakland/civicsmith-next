# A request whose run has ended can be given to the assistant again, and is judged beforehand as its route does

## What changed

- `assistantRoute` keeps a request's run only while that run goes on. Once it has ended, however it did, giving the request again opens another, which waits for the member's yes and spends nothing before it.
- `runOfRequest` answers the latest run, ended or not, and leaves out one whose start a stop cut short, as the route does.
- New: `requestJudge` of `slice/assistant`. For one call it says of a request which part and project its run would have and the code the route would refuse it by. It opens, keeps and spends nothing. The route judges by the same function.
- `app/plane` uses it for "could the assistant take this" in place of its own copy (`projectFor`, removed). A request the route would refuse for its project (kept from AI, not joined, not readable by a run) is no longer offered to the assistant.
- `expunge_from_assistant` on one run of a request removes the words of every run that member had for it.
- What a run cut short as it opened was asked goes at once, not after a day, unless a litigation hold covers it.

A member sees one difference now: "Start the assistant on it" isn't offered where it would be refused. Offering it again after a run has ended is `ui/feed`'s to do. Until then the item says, as before, to mark it done and ask anew, which works.

## Decisions of this session

1. **An ended run is passed over, however it ended, one that finished with proposals still waiting too.** The member decides whether to ask again, and sees what it would take first. *Cost:* two runs may propose the same; each proposal is decided by itself, and none of the first run's is touched. `intake/interpretation` counts a request as answered once a member took up an answer to it, so a second run can propose nothing more there from a text that is kept inside the team; that isn't said beforehand.
2. **No run starts by itself.** A reply's run (`plan_options_reply`) is started once for its request: the reply's act, done over, answers the run it had, ended or not. Another is opened only as the member gives the request to the assistant, and is then paid for as any handed-over run, not as a reply's.
3. **Presses that meet, and a restart in between.** Presses made at once share one opening, and a later press finds the run open. A run left half opened by a stop is no run of the request: the next press opens one and clears it away.
4. **A run cut short is left out, not told apart by a flag.** It did nothing, so the request stands as if not given, and no screen needs a new state. *Cost:* the feed can't name such a run as a request's words are expunged. That is why its words now go at once; under a hold they stay until the hold ends. Where such a run had been opened, the member finds it among their runs (`runs`) and can still expunge it there on the grounds that a hold doesn't stop; expunging any other run of the request reaches it too.
5. **Expunging reaches every run of the request.** With several runs for one request, removing the words from the latest alone would have left them in the others for up to a day. The feed's act still names one run, and that is enough. A run for the same request that is being opened meanwhile is waited for and goes too. Where a hold keeps the run that was named, nothing is removed and no other run ends. The confirmation now says that every other time the assistant had the request goes as well (`edge/words`).
6. **A run whose member may no longer see its project isn't replaced while it is open.** It is ended by the next act on it, or as waiting runs are judged anew, as before, and the request can then be given again. *Cost:* one more press in that case.
7. **The judge takes a request whole, or by kind and subject alone.** `ui/feed` hands `app/plane` only those two, and is another session's now. By them alone it can't say whether a run goes on, nor what the asking package refuses (`mayHandOver`), so that is still told as it is pressed.
8. **Whether the member may work in the project is judged first.** So a project they can't see answers `subject_absent`, and never that it is kept from AI; the judge then names no project.
9. **At the bound of open runs the assistant is still offered** and the press says why, since the bound passes. The worker is asked for once for each reading of the queue, not for each request.

## Contract changes, and who must act

Nobody must act; `canon merged --dry-run` names no notice. The owed page is `docs/engineering/slices/port/owed/b12-asked-again.md`.

- `slice/assistant` `assistantRoute`, `runOfRequest`, `expungeFromAssistant`: comments and behavior, same types.
- `slice/assistant` `requestJudge`, `RequestToJudge`, `RequestJudged`: new.
- `edge/words`: the confirmation of `expunge_from_assistant`; no new code.

What `ui/feed` would gain, on the owed page: drop the refusal `asked_run_ended` and offer the assistant again beside what the last run proposed; and give `AssistsReader` the request whole.

## How it was checked

- `pnpm check packages/slice/assistant` passes, with `claude/sm-b12-look-asked` merged in. New: a case for a request given again (ended, cut short, pressed twice, expunged); every request the existing case gives is also judged first and must agree with the route; a reply's run done over; a cut-short run's words.
- `pnpm once packages/app/plane/test/assistant.test.ts` passes: a request of a project kept from AI isn't offered.
- Types of both packages, biome and `canon package-keys --check` pass. The contract is 98,924 bytes. After the first reading, `pnpm check packages/slice/assistant packages/edge/words` passes; `app/plane` was not run again, since what its test asks is judged as before. No real AI was asked.

This branch stands on `claude/sm-b12-look-asked` and merges after it, or with it.

Notices closed: `n49jxrq54` (`assistantRoute`), `nv119fdfb` (`runOfRequest`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5em3xGtP8GABNjrkgm8
