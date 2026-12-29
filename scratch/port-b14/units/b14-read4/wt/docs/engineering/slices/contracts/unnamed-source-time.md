# What a published case tells of the hour an unnamed source's material came in

22 December 2026, harvest map §6 item 343. Read from the contracts and code named here; nothing was run and no code was changed. The canon: `bas156`, `pzvs1j`, `52ezj9`, and the entries item 343 adds.

**The rule.** For material a person gave (an upload `given`, a knock pulled), two timestamps are asked: one at receipt, one at a fixed hour after that UTC day has ended. A case with an unnamed source carries the second alone, and says the first is held.

**A date test is not enough.** A first token whose request failed is asked again an hour and a day later (`fetch`, limit 21). One owed at 23:40 can so be dated 00:40 the next day, and one asked a day later repeats the hour itself. A token is a day-end token because it was asked as one, never because of its date.

## What else tells the hour

| Where | Finding |
|---|---|
| Receipt's fingerprint | **Safe while the receipt's id stays inside.** It is a SHA-256 of the id, digest, size and instant (`KnockReceipt`). With the id, a reader tries every millisecond of the stated day in moments. The id is random, so without it nothing can be tried. No check stops an `INBX-` id in a hop's words. |
| `searched.levels.documents.lastLooked` | **Leaks.** To the millisecond, for the whole case. At that level holding a capture is having looked (`mfcbfe`), so when the unnamed source's document came last, this is its arrival. |
| An archive's copy | **Leaks if present.** `AttestationByDay` allows `by: "archive"`; its address holds fourteen digits of time, and the source's own address. Material a person gave earns none, so nothing is lost by refusing it. |
| A member's signed account | **May leak.** The day is stated, but `signed.statement` is the member's own words, signed, so they can't be cut. The signature itself holds no time. |
| Other instants of the case | **Narrow it.** `grounds[].at`, `acceptedAt`, `looks[].at`, `recompute.at`, a comment, and the custody and attestations of an observation or a named document are to the second. One on the same day shows the material was in by then; an observation written on meeting the source shows more. |
| Timeline and actions | **May leak.** `when` may hold a time of day, also on an item resting on the source's document. |
| Custody, project's and member's attestations, undetermined author | Safe: the day alone, by their types. |
| Metadata inside the file | **Leaks if carried as `document`, `whole`.** A file's own dates, or a ZIP's, can fall minutes before the handing over. `k8jkfx` carries what a member supplied as a cleaned copy, and only what this copy fetched as captured; but `is: "document"` with a withheld source is accepted whole. |
| The cleaned copy | **Seems to keep three dates,** by reading `found/images` `clean/package.ts`, not by a run: a threaded comment's in a workbook (`xl/threadedComments`), a modern comment's in a presentation, and a workbook's revision headers. PDF, Word and ODF dates are removed. |
| The case file's own ZIP | Safe: its dates are fixed (`publication/src/zip.ts`). |
| Weekly seals | Safe: a line gives the week, and the token is over the week. |
| Document ids | Safe: `INFO` is random and carries the year alone. |
| An earlier edition that named the source | Can't be mended: it carried the first token, and publication is one-way. |
| The timestamp service | Can't be mended: it was sent the digest at the hour of arrival, some services over plain http. Whoever has its log, or watched the request, can match it to the published fingerprint. The canon states it. |

## What each package must change

**`intake/fetch`**
1. `Asked` gains `day_end`; `TimestampHeld` so says which token is which.
2. `oweAttestations` takes whether a person gave this arrival. If so it also owes a day-end timestamp, due at 03:00 UTC after the UTC day of that receipt: one hour for every team and file, no setting. Held once for a document, it is not owed again.
3. `wanted` keeps it as a kind of its own, so that a first token held never cancels it, nor the reverse. Its tries are its own, never before its hour.
4. Those due together are asked in order of digest, not of arrival: a service's serial numbers keep the order.
5. `Attestations.owed` gains `day_end_timestamp`. `coAttested` is unchanged: either token is a timestamp.
6. `requestTimestamp` and `retryAttestations` never make a day-end token. A new call for `case-preparation` owes one, at the next such hour, for a document that has none.
7. `forgetDocument` removes both.

**`intake/capture`**
1. Says to `oweAttestations` that a person gave it: for `given` and `pulled`, a second sighting included; and for a redacted copy made from such a document. Never for `fetched`, `own_browser`, `with_page`, `in_person`, `imported` or `cited`. It doesn't ask whether the source is withheld.
2. A file cut from an archive a person gave is owed none by itself, as now (one request for a ZIP, not thousands); its container is. `case-preparation` asks when a case needs one.
3. `GradeNote.owed` follows fetch's. The document's screen shows both, the second as asked after the day ended.

**`slice/case-document`** (a change of format)
1. `AttestationByDay` loses `archive`; its `timestamp` is the day-end token and no other.
2. A document with a withheld source states `earlierTimestamp`: `left_out` or `none`. Fixed words: that an earlier timestamp is held by the team and left out because it would tell the hour; and, with no day-end token, that the case has none it can show. The first is said only where one is held.
3. A new fault, `hour_told`: a withheld source's timestamp dated on or before the earliest day its receipts state; an `INBX-` id anywhere in the facts; or an instant, in any field, on a day that a withheld document's receipts or custody state.
4. The fields of the table's "other instants" row, and `lastLooked`, may hold a day in place of an instant, so that the third can be met.
5. A withheld source's file is `member_document` or `photo`, never `document` carried whole.

**`tool/case-checker`**
1. `judgeToken` keeps its test by day. For a withheld source it also reports a token whose own time is within the earliest day the receipts state.
2. It reports `hour_told`, and repeats what the case says of an earlier timestamp, as the team's word: it can't be checked from the file.
3. The specification says what a day-end token is, that it proves the bytes existed by that hour and not on the day stated, and that an earlier one is left out.

**`slice/case-preparation`** (not yet written)
1. Judges withheld or named last, and picks the token by `asked`: the day-end one for a withheld source, the first for a named one. It never falls back to the first.
2. Where none is held it owes one, says when it comes, and lets the member publish without.
3. Cuts to the day every instant that falls on a day such a document states, and `lastLooked` wherever the case has an unnamed source.
4. Shows the publisher what only they can judge: signed accounts, observations, the timeline and the document's own words. An account that tells the hour is left out whole or signed anew.
5. Warns when an earlier edition named the source: that edition's token is public.

**Also:** `found/images` removes the three dates above, once a file of each kind confirms them. `intake/sources` says that a receipt's id is never published.
