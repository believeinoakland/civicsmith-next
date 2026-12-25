# p16-reason-cut: account

nem7tjwxb is mended in kernel/provenance, in one commit on claude/p16-reason-cut (worktree /home/user/p16-reason-cut). Not pushed, no pull request.

The flaw is there as the notice says: a removal's reason stands in the evidence of a redacted copy's hop, which cutReceiptAddress never touched; it passed over a receipt with no address.

Done
- cutReceiptAddress (src/cut.ts): a redacted copy given in `arrivals` beside the arrivals cut has the shorter address put in place of each reason that is the longer one and nothing more. So has each file cut from that copy, whose receipt repeats its hop. A reason with more words stays. Row expunged and written again at its number, with a tombstone, as for an address.
- The longer addresses are those the arrivals of the same call came at and were fetched from. The order in `arrivals` doesn't matter.
- The like of it: no other field of the package holds a reason. One other holds a member's own words in a receipt at an address: the giver of an upload (table `givers`). Where it is that address and nothing more, it is cut too. A determination's issuer names a body and was left alone.
- One case added to cut.cases.ts: both spellings, a reason and a giver with more words, a file cut from the copy, a copy not given.
- `pnpm check packages/kernel/provenance` passed (9 tasks, 0 failed); biome clean; the key list is current.

What the notice recommended and this does otherwise
- It says "the redacted copies made from the documents given", found by provenance itself. Provenance can't: a copy's receipt names its original by digest alone, on purpose (8rmqvz), and the same bytes may have another home that is another member's public capture, whose copies are not to be cut. So the caller gives the copies.
- So on main a reason still stays in the receipt until intake/capture gives the copies, with claude/w4-capture-family. This merge closes provenance's half only. n8psfhbz8 is still open on the other and speaks only of `copy_said`; the "Must act" line tells intake/capture of this call.

Contract changes (comments only, no signature)
- cutReceiptAddress, ReceiptCut: as above. User: intake/capture, which must act.
- The unit's page: docs/engineering/slices/port/owed/p16-reason-cut.md (what cutArrivals calls; Must act).

Notices
- To close with the pull request's number: nem7tjwxb.
- Left open, not this unit's: n317q9hgw, nc81j0dzq, nzc2vycb5 (the export classes of item 556), n64q7711z (ServedWithPage.archivedAt).

Technical decisions, with the tradeoff
1. The caller names the copies. Exact, with no new table or migration; the cost is that a caller who leaves one out leaves its reason. Not taken: every copy of the same bytes (would cut the copies of another home that rightly keep the address); keeping the original's document in a table of its own (a migration and an export class, and rows already written would lack it).
2. A reason counts as the address whatever its scheme or none, host's letter case, order of the query and `#` part (isSameAddress, src/address.ts, internal). It is wider than normalizeAddress of found/html-capture, which n8psfhbz8 recommends: that one tells http, https and no scheme apart, so intake/capture would keep an address typed without a scheme. Said on the page. What follows a `#` in such a reason goes with it.
3. The address an arrival was fetched from counts as the longer one too, since the receipt's own is cut for the same reason.

Questions for Bob: none.
