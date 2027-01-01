flb2-p2 is built whole, on claude/sm-b4-p2 (pushed; no pull request opened). norms by the first writer, time by the second.
claude/sm-b3-p1 (with sm-b3-k) and origin/main at e5f5428a8 are merged in; main has moved since, so whoever lands it merges again.
Checked: `pnpm check packages/substrate/norms` passed (first writer); `pnpm check packages/substrate/time packages/app/plane`
passed (181 tasks, 0 failed); all of time's dependents type-check; biome clean. After that only docs changed.

FIRST, FOR THE COORDINATOR (norms, from the first writer; none changed here, all outside the unit)
- `substrate/obligations` (src/fields.ts, held.ts, behind.ts) must act before `registerSentLetters` is registered: a portion that
  went is `portion_unknown`, so an obligation adopted from it may vanish, or lose the document that limits who sees it.
- `slice/determinations` names each document of `NormChanged.expunged`, and now of time's `eventMovesGone`, as removed, though a
  letter stays. On the page, "Must act".
- Readers of the in-force answer as a premise, which must hand `InForceAnswer.removed` on (arch.md, 2 (b)): norm-binding, law,
  analysis, obligations, determinations, following, success-records; calendar's slot `registerInForceResolver` has no room.
- No place of time's was found where a fact goes untold beyond p2-design.md's table; what stays untold is on the page.

WHAT TIME DOES NOW
- `files: true`. Old rows are hidden from the commit on, in every read and act, by `attestationSeen` (`isOutdated`) and
  `TimeState.wentBefore`/`standing`; a moved date is told once, by the next act on the event or the firing; the rows go by the
  act followed, and the copy's stay. The when is never refused as stale meanwhile.
- Acts compare the version judged with the live one as they write (`isOfNow`, src/citing.ts).
- Notes, src/removed.ts: on the event (`other`), on who took part (`party`), on the letter (`other`).
- Feed `timeExpungedUnderHold`, registered in app/plane src/holds.ts and compose.ts.
- Test: test/workers/gave-way.cases.ts walks the states. NOT tested, by reading alone: a copy put back while old rows wait under a
  hold, and the race at the write. The blind checker should look at both.

CONTRACT CHANGES
- time (98,773 bytes): new `datesRemoved` (op `dates_removed`), `timeExpungedUnderHold`, `TimeUnderHoldPosition`,
  `TimeExpungedDespiteHold`; `Event.removed?`, `Event.participantsRemoved?`, `whoWasSent`'s `removed?`; comments of `startTime`,
  `eventDateHeld`, `seenOrGone`, `eventMovesGone`. Must act: ui/subjects (show them), slice/determinations (above).
- norms (98,792 bytes; 1,208 free, of which claude/sm-b4-docket takes about 330): `Norm.removed`, `PeriodBound.removed?`,
  `InForceAnswer.removed?`. Users on the page.
- No type of codes was added.

NOTICES: `nyvvgkc2t` (the parts of norms and time; it closes with k and p1), `ndy655zg6` (norms' part), `n2mvhpshq` (no code of time:
calendar's src/due.ts:237 gives the rule, found/civil-time counts it). `nedtcxjvg` was not built.

FAULTS MET IN TIME AND MENDED
- `sequence` answered by a "precedes" resting on a document the caller may not see.
- An import held nobody anew whom a limited, expunged or old document already stated in the event, so whoever couldn't see that
  document never read of them. Neither mend has a test of its own.

DECISIONS (all, with tradeoffs, on docs/engineering/slices/port/owed/flb2-p2.md, "Decided"). The ones to look at:
- `datesRemoved` keeps its note though a date is read again. Arch's answer 4 says "until a date is read in the copy"; the shape
  settled later says that a list keeps its note, and that was followed. *Tradeoff:* it stays on a letter read again whole. To follow
  answer 4 to the letter, `holds: "one"` in src/removed.ts is enough.
- The event's note goes to whoever sees the letter, though a participant went with the same attestation; that a person went is
  told apart, as `party`. *Tradeoff:* two notes on one event.
- `Event.removed` is optional, not always there and empty as flb2-k.md asks, as norms did for `InForceAnswer`: a required field
  breaks ui/subjects' test, outside the unit. *Tradeoff:* a user may forget it.
- One time tells the old file from the new for an attestation and its dated fact. *Tradeoff:* rests on no act citing an old fact.
- A dated fact read again in a copy has another id. *Tradeoff:* what cites the old id doesn't find it.
- norms: a law may read as in force that the team knew to be repealed, with the note beside it (arch.md, 2).

QUESTIONS FOR BOB: none.
