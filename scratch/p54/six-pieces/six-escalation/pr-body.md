`slice/escalation` has its code: a team presses an office, stage by stage, over one breach a member determined, until it is put right or a member finds there was none. By items 482, 528, 529 and 555.

## What it does

- **Opening or declining,** each with a reason; what stands in the way is told first.
- **The seven stages.** What meets a stage is worked out at each read, by the server's clock, and only proposes; a member moves on or declines.
- **Attaching actions, judging replies.** A reply waits until an evaluation names it, and what was sent before its action was attached counts.
- **Two endings:** compliance restored, with what shows it for each norm; or no breach, with who judged anew, when and why. Also pausing, stopping and taking up again.
- **What is told:** To-dos, the timeline, and a published case's record of actions, which has nothing of a planned action or of a finding not yet published.
- **Expunging,** with litigation holds asked.
- `app/plane` starts it and `edge/words` has its words.

**Also changed:** a case of `slice/determinations` now shows that a superseded determination, too, is told of its held case being published.

## How it was checked

A blind check found six faults, all mended or raised. After it came code that **nobody but its writer has read** (commit fcd2df07c): how `movedAfter` tells of a move, `reached`, and by which profile an office is judged. `pnpm check` of `slice/escalation` and `slice/determinations` passed with it, and of `app/plane` and `edge/words` after `main` was merged in at 940; every package type-checks. `ci` runs the rest.

**No case shows** `movedAfter` with a real prepared case, the guard against two packages asking each other without end, or its `null` after a copy was put back.

## Contract changes

- `slice/escalation` `EscalationListed`: `reached`, each stage and state an escalation came to, with when, in order. Who must act: `slice/plans`, whose `movesOf` reads it in place of `escalationHistory`; its code is on `claude/six-plans`. It tells nobody more than the history of the same escalation does.
- `slice/escalation` `escalationActs`, its comment alone: nobody must act.

## Decisions, as the text of a §6 item

**An escalation's stage and state are read off its acts, and what can't be told of a held check is told as unknown** (26 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words).

(1) How an escalation stands, and each stage it came to, is worked out from its acts by one table. *Tradeoff:* a list by stage reads each escalation's acts. (2) `movedAfter`, by which a held check is void once an escalation it covered moves, reads the public record each time it is asked, since a published case shows there before any feed tells of it, and answers `null` where what lay between can't be told. *Tradeoff:* each question reads the project's escalations anew, and `null` is taken as moved. (3) A draft cites an escalation by its id. *Tradeoff:* it can't point to a single act. (4) *Reading:* a passed date counts from the last day it could fall on. *Tradeoff:* the proposal reads one day old on the day after. (5) *Reading:* what was sent on the day legal tools were entered counts, if recorded afterwards. *Tradeoff:* a letter of that morning counts too. (6) *Reading:* an office whose oversight can't be placed on the day is let through, marked undetermined. *Tradeoff:* one whose oversight ended unnoticed is let through as well.

Nothing to fold. **For the discussion session:** the canon entry `pwvwan` is retired with this landing, by the architecture role. The rest: `docs/engineering/slices/port/owed/six-escalation.md`.

## Left open

Nothing. Known faults: none. Questions for Bob: none.

## Notices

**Met here, to close:** n8hfsx3v3, n6gg5r8h0, ne97yxsmq, npaewvjgj, n71yx1faq, ncp3tfywf, ncvmgtagf, nda0r8wpa, ngbd0v77z, nkqygqs1w, nsmqwa96x, n962bj657, nc47n2mad, njp6e954h, nw465shyz, nmv8bna9w, namfe72f7, nhm11a234, nv3rc4ezc.

**Not touched,** each on a package that this branch only uses, unless said:

- `slice/determinations`, of which one test case alone changes here: nn1h913mj, njyba7fef (what a member is told of moves since a look), nb2wezbkq (a paid standard's text), n9xwqhfc7 (the published form of a finding).
- What the feed of norms leaves out, which `slice/determinations` reads and this doesn't: nxh1d8dm8.
- What a team's copy holds: nfrv3a7h8, ndtz921bd, nf8wpzdf7, n0djzesdy, nz0rwrx20.
- A standard's text that is kept inside the team; nothing here gives a document's words: nydta7erw, nzyzy66w2, n9mqv0s0c, ng824g28q.
- Telephone numbers in what is brought in: n04n9c37c, n5bvm445r, ny0rka9bc, nqtfgkrv0, n990hegzh, nk34awmqs, nvvxm9m1n, nja4j5qwd, nrbc6ntyd, n63npa5s1, nb021mxsq, n4v1a2xx0, nq7gh8sab.
- The published form of a finding against an office, in the packages of a case: nzpfy7hjd, n3fd68j9k, npry4jngr, nnp66pceb, njtd3tgv7.
- An expunged document's passages, and files that give way to a copy; nothing here quotes or keeps a document: n4fh9ga3g, nzqt6b68z, nzxggwxxq, nedtcxjvg, ndy655zg6, nesz30c95, nd40xjwgh, npcgem4bx, n9v8469zv.
- Other matters of the docket, renditions and file formats: nteejx6fw, n45k6r0ge, nqh5zx0ct.
- `slice/filings`, which has no code yet: nycr84pmv, nn26qb5gn, nd769mwqm, n4n4mt5xs, nb42zqkk4, nhhkz177h, n04wdshqh, nt6ptzn01, n0eydwcsg, ntgfk1rjj.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_018BhcefXe5k1coniM7KJVsq
