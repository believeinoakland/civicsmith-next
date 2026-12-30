# Verification: a removal told to other homes, and an address cut back

22 December 2026. The change on `claude/s-b7-homes` against `origin/claude/below6`, judged against the canon, the contracts and the four standards groups. No code was changed. The packages' own tests were not run again; the evidence is from new probes run in workerd.

Seven defects, five gaps, no departure from the standards worth a row. Most are in `slice/looks`' cut, which can answer success having cut nothing (V1, V3, V4).

## V1 (defect)

- **Where:** packages/slice/looks/src/cut.ts:56 (and :27)
- **What:** An address whose words follow a `#` is never cut, and the cut answers success. `normalizeAddress` drops the fragment, so the longer and the shorter address compare as equal and the function returns `accept(true)` before it reads a row. The words searched for stay in the look, in a lead's locator and in the export. provenance's `cutReceiptAddress` does cut the same address, so one act half happens. Nor are two addresses that differ only after `#` told apart when one is cut.
- **Evidence:** Probe: a look at `https://paid.example.org/results#name=jane`, cut to `https://paid.example.org/results`: answered ok, and the look still reads `address` with `#name=jane`. The same for `https://paid.example.org/#/search?name=jane` cut to `https://paid.example.org/`.
- **Breaks:** pv4be6 (kept without what follows the path; taken out of every place that kept it); cutLookAddress: "drops the longer address from everything kept here"

## V2 (defect)

- **Where:** packages/slice/looks/src/cut.ts:65-70 (orders in src/rows.ts:219, src/reads.ts:66,69, src/frontier.ts:75, src/leads.ts:88)
- **What:** A look on a lead that is cut changes its place among the looks. The row is written again with a new `write_order`, and looks on leads are ordered and paged by `(ms, write_order)`, so of two looks made at one instant the earlier becomes the latest: the lead's state changes. A page position taken before the cut also moves, so a reader can miss or repeat a look. The looks under an authority (reads.ts:69) use the same order; the `seen` table's own places protect only the other reads of the log.
- **Evidence:** Probe: a lead with a look `present` (result the paid address), then one `looked_absent`, both at 09:30:00Z. Before the cut the lead reads `looked_absent`; after it, `present`, its looks in the other order.
- **Breaks:** cutLookAddress: "all else each says stays"; 5d3t3q

## V3 (defect)

- **Where:** packages/slice/looks/src/cut.ts:59 and :95-118
- **What:** An address on a host with letters outside ASCII is never found. The rows are narrowed by the host as `originOf` gives it (`xn--...`), while the row holds the address as it was given (`bücher.example`). The cut answers success and cuts nothing. Any other spelling of the host that parsing changes (escaped characters, full-width dots) should be missed likewise (not probed).
- **Evidence:** Probe: a look at `https://bücher.example/r?name=jane`, cut with that very text to `https://bücher.example/r`: answered ok, the look unchanged.
- **Breaks:** pv4be6; contract.ts:508 "The address is found however it is spelled"

## V4 (defect)

- **Where:** packages/slice/looks/src/cut.ts:25
- **What:** Archive copies are recognised more narrowly than `intake/fetch` recognises them (its `memento.ts` COPY takes 1 to 14 digits and an original with no scheme). A copy whose original has no scheme, or is escaped, keeps the longer address in the log.
- **Evidence:** Probe: looks at `https://web.archive.org/web/20200102030405/paid.example.org/results?name=jane` and at the same with the original percent-encoded: both unchanged after the cut.
- **Breaks:** pv4be6; contract.ts:508-509 "within the address of an archive's copy of it"

## V5 (defect)

- **Where:** packages/slice/looks/src/cut.ts:60; contract.ts:214-218
- **What:** The promise of the mark does not hold over two cuts. A new mark is drawn at each call, so a look at the longer address made after the first cut, which the contract allows, gets another mark when that address is cut again. Two looks at one longer address then read as two subjects.
- **Evidence:** Probe: look, cut, look at the same address, cut again: the two `was` differ. Nothing kept can join them without a digest of the address, so either the promise is narrowed to "cut together" or an unguessable keyed mark is needed.
- **Breaks:** CutAddress: "an opaque mark that every look at the same longer address carries"

## V6 (defect)

- **Where:** packages/slice/looks/src/cut.ts:76-106 (src/log.ts:117-145)
- **What:** A message counted as a routine revisit keeps the digest of the longer address. A revisit is counted on a row whose result can be another address, since only ids and captures are compared; the row is then not reached by the cut, so its message's digest is not replaced. The address can be guessed from that digest, and the table is exported.
- **Evidence:** Probe: message m1, present, result `https://clerk.example.gov/x`; m2, unchanged, result the paid address: counted. After the cut m2's digest is as before.
- **Breaks:** pv4be6; src/log.ts:276-277 and the `message` table's comment ("none once an address of the look was cut back")

## V7 (defect)

- **Where:** packages/kernel/provenance/src/removals.ts:22-28
- **What:** On the confidential ground a reader who could see the removed document may not be told. The projects are read from the first register row alone, which holds only as many of the document's projects as its writer saw. `seenBy` allows for that by asking the document itself; `couldSee` does not, and once the document is gone it cannot be asked. Nor are the document's other register rows joined to the first.
- **Evidence:** Probe: a document limited to PRJ-1 and PRJ-2, its bytes registered by Ann, who sees PRJ-1. A caller who sees PRJ-2 is told of the home by `homesOf` before the removal, and by `removedElsewhere` of nothing after it. It errs on the silent side, and needs a writer other than the document's creator (the creator must see every project it names).
- **Breaks:** removedElsewhere: "limited to projects of which the context sees one"; 3d7khy ("must not stay in silence in another home")

## V8 (gap)

- **Where:** packages/kernel/provenance/src/cut.ts:51-53, 88-90; packages/slice/looks/src/cut.ts:56, 71-74
- **What:** Neither cut checks that the address kept is shorter. provenance checks only the host, looks not even that. A longer address given as `kept` is written in, and a receipt already cut to `/` is lengthened again, still marked as cut. `intake/capture` promises to refuse such an address first, but both items call `kept` "the shorter address" and say nothing of what happens otherwise.
- **Evidence:** Probes: a receipt cut to `https://paid.example.org/`, then "cut" to `...?name=jane`, reads the longer one with `addressCut` true. A look cut with `kept` `https://evil.example/` reads that host; a look at `/results` cut to `/results?name=jane` reads the longer one.
- **Breaks:** pv4be6; capture's cutPaidAddress: "nothing brings back what was cut"

## V9 (gap)

- **Where:** packages/kernel/provenance/src/cut.ts:88 (src/chain.ts hostOf)
- **What:** A receipt of an address with no scheme can never be cut: `hostOf` answers the whole text where there is no `scheme://`, so the longer and the shorter are taken for two hosts and it throws. `recordReceipt` accepts such an address. In the archive and own-browser routes the whole address is also the second hop's `who`, which the cut never touches.
- **Evidence:** Probe: an own-browser receipt at `paid.example.org/results?name=jane`, cut to `paid.example.org/results`: TypeError "not cut back to another host". That such an address reaches provenance depends on capture, which is not written.
- **Breaks:** pv4be6; cutReceiptAddress (throws only for "another host than the receipt's")

## V10 (gap)

- **Where:** packages/kernel/provenance/src/cut.ts:34-43
- **What:** The files cut from an arrival are told by equal hops, not by the arrival. Two uploads of one document at one address from one giver have equal hops (their `at` is null), so cutting the second also cuts the files taken from the first, which was not given.
- **Evidence:** Probe: two uploads of one archive a second apart and a file recorded from the first; cutting only the second arrival cuts the file.
- **Breaks:** cutReceiptAddress: "Every other receipt keeps its address, another arrival of the same document ... included"

## V11 (gap)

- **Where:** packages/kernel/provenance/src/cut.ts:34-43
- **What:** A file cut by itself first no longer follows its container. If the file is cut to `/results` and the container then to `/`, the file keeps `/results`, which may be the very path that held the words. The contract covers a file only while it "states the same arrival"; a caller is not told that it must give that file again.
- **Evidence:** Probe: file cut alone to `/results`, container cut to `/`: the file's hop still reads `https://paid.example.org/results`.
- **Breaks:** pv4be6 ("where the path itself holds the words"); cutReceiptAddress

## V12 (gap)

- **Where:** packages/kernel/provenance/test/workers/cut.cases.ts:45, 203; packages/slice/looks/test/workers/cut.cases.ts:219
- **What:** Promises with no test. provenance: a page's part, a doorbell and an imported receipt (the case is named "by each route" and tries four of the routes); an answer asked of one bundle when a receipt of another is given; a transaction open in another scope. looks: a transaction in another scope; an address with a fragment, on a non-ASCII host, or in another spelling of an archive's copy (V1, V3, V4); two looks on a lead at one instant (V2). Removals: a document limited to more than one project (V7).
- **Evidence:** Read of the case files. My probes of the page's part and of the wrong-bundle answer passed: the behaviour is right and only unproven.
- **Breaks:** 2nzkzj; gjgwft; the two items' own promises

## Looked at and found sound

- A removal tells nothing of the other document to a reader who may not see it, on any ground; the row names only the home that is told, is never exported, and goes with that home's purge or expunging.
- Both cuts are refused under a hold, or where none can be asked about, before anything is written; an answer asked of the wrong bundle throws and leaves every row as it was.
- `receiptsAt` finds a cut receipt at neither address, and a file cut from it later is at none.
- Workers safety: no state between requests; the clock and randomness come from the handle.
- Nothing brought from the old code: no old ids, old comments, TODOs or foreign SQL.

Not raised again, since the builder's report states them: `5d3t3q` against a row replaced, a sentence that holds the address, and `intake/fetch`'s `savable`, which must pass over `addressCut`.
