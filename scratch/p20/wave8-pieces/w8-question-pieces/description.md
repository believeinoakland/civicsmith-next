# From w8-question-pieces, for the pull request of w8-question-family

## What it does

- `slice/inquiry`, `slice/question-reading` and `slice/citing` have the contracts of their papers, with every item bound: the declarations, the readings and the bounds truly, the rest to `later` of `src/later.ts`, which throws once called. The three writers replace each and take `src/later.ts` away.
- The package that did all three is gone, with its tests. Nobody opened it.
- Root `tsconfig.json`: `packages/slice/inquiry` in place of its `test`. Whoever adds tests puts the test folders there.
- `docs/engineering/slices/port/owed/w8-question-pieces.md`: each change from the papers, for whom, and what is owed.

Bound sizes in bytes: `slice/inquiry` 44,427; `slice/question-reading` 73,419; `slice/citing` 76,727.

## How it was checked

`tsc -b` in the three folders, and Biome over them. Every canon title cited in the three contracts is the one of today. No test was run: none is written, and no behavior. `app/plane`, `tools/world*`, `edge/words` and the users don't type-check on this branch, which is the family's to mend. `merged --dry-run`: no contract notice.

## Contract changes from the papers, and who must act

All in the unit's page. The unit's "Must act" says `none` for the three, since the family brings their users into step; the family states its own for what changed against `main`. Still to be acted on in the landing: `text` to `startQuestionReading` (`tools/world-questions`, `app/plane`); `edge/words` for `text_cleared` and `question_earlier`.

## Decisions, for harvest map section 6

**The contracts of inquiry's three pieces as code meets them** (25 December 2026, a session, under Bob's delegation, items 208 and 243; all readings). (1) A question in an earlier form refuses every act, a suggestion for it too, as `question_earlier`. *Tradeoff:* one code more on each act. A question that a package opened never is one, so `openFor`, `concludeFor` and `handBack` lack it. (2) `slice/question-reading` takes the handle of `intake/text`, by which it tells a text cleared from one read again. *Tradeoff:* one handle more; the other way was a new field of `slice/content`, which has 1,000 bytes left. (3) Since when a passage rests on a text cleared is `Content.earlierSince`, as for one read again. *Reading:* where it was read otherwise before it was cleared, the first instant counts. (4) A calculation tells since when it is stale, by a feed read from its start or a kept position. *Tradeoff:* that reading, against saying nothing. (5) A leg and a part to narrow to say `readInPart`, by `4s7mpn`. (6) A question's list of editions no longer says which was deleted, since none is (727, 734). *Tradeoff:* until wave 10 takes the act out, one deleted reads like any other there. (7) Of a text cleared the one door is `keepCited`. *Tradeoff:* who keeps the citation then isn't told of the next reading of that document.

## Notices

Met by the contracts, and closed once the code of the pieces keeps them:
- `slice/inquiry`: `nwn652cc4`, `nwzbapbnm` (C1, C2; `slice/contradiction` calls `handBack` in wave 9), `n0x4kyta4` (C7), `nsebscrpg` (C3), `nh6bnf90p` (C5), `nc31fb0qs` (C6), `nb2csc3hn` (C8), `nv84d3xgn` (C11), `nhcsqv9qm` (C10), `n67v3w6ae` (purged; the keeper has it), `np5jffa8d` (`hunch_uncleared`), `njp3pch5p` (`earlierSince`), `nafkzvvdn` (751), `nwcd1neqz` (752), `npgfr9p8z` (the name `slice/project-stances`).
- `naadn3r54` (`removedFrom`): asks that a member be told of something taken from a cited edition. By the paper a document destroyed alone is no condition of a leg, and nothing else is taken from one any more: closed with that reason.
- `na4266p6x` (`r2pxqg`): asks nothing of the contract; the one who writes the case on a stale calculation cites the entry as it is now.
- `slice/question-reading`: `n4hgn9dvb`, `n5fmd0xah`, `n4c4rdb09`.
- `slice/citing`: `nvz5s3pgq`, `nxsdr69fn` (sets of reasons are its own), `n7w107zx6`.

Asking nothing of the code (an entry moved to another of the pieces, or one that the package doesn't implement), to be closed by the pull request's number:
- `slice/question-reading`: `n0z7gjtzm`, `n2eetcmv6`, `n43xsax0f`, `n5qxb447g`, `n752sbrbx`, `n9b65rsbv`, `n9qxn2dmx`, `ne0nr6ns6`, `nhn8jteb3`, `nmw1tvg87`, `npw5txmee`, `npx7wk97q`, `nrwx5yw1p`, `ntehpppm5`, `nw5e3re0g`, `nwymmdejs`, `n8m296e4t`.
- `slice/citing`: `n1h83awd4`, `n3xmabdby`, `n56gc3ktg`, `n8k5dsb1q`, `nh3e4mg64`, `nj9nmfnrd`, `njb6thgp1`, `njnq35rhz`, `nmfjrk4g5`, `nqv2548yr`, `nssng0nnx`.

Beneath the three, open when looked at and not this family's: `nf9cbt57t`, `nt62w7ha6`, `n49dbpe5f` (`kernel/store`); `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` (`slice/case-facts`). `canon notices --below` is asked anew before the landing.

## Left open

- `subjectsOf` of `slice/question-keeping` as an item of its contract, for `tieSubjects`: who does it is the coordinator's to say.
- No question for Bob was raised: none was met. No known fault.
