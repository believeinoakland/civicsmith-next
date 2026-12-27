# `kernel/provenance`: verified blind

Read against the canon entries the package lists and cites, `contract.ts`, its dependencies' contracts and the four standards. The package's own tests were not run; four probes were, in workerd, through the contract. `biome check` on the package is clean and `canon stale` lists nothing.

## V1 (defect): a receipt recorded before forgets that its address was unprotected once the address is cut back

`packages/kernel/provenance/src/rows.ts:162-168`, with `src/cut.ts:64-103`.

A browser receipt recorded before `unprotected` was asked is read by the scheme of the address its first hop states now. `cutReceiptAddress` rewrites that hop, and `isCutBack` allows the shorter address over another scheme or with none. The cut leaves the row's `source` as it was, so the answer then comes from the wrong address.

Evidence, `unprotected` before and after the cut, by the contract's own items:

| Address came at | Kept as | Before | After |
|---|---|---|---|
| `http://` | `https://` | true | **false** |
| `http://` | no scheme | true | **false** |
| `https://` | `http://` | false | **true** |
| `http://` | `http://` | true | true |

A file cut from such a document afterwards takes the wrong answer into its own row (`parentOf` hands on the source as read). A receipt recorded with the fact keeps it: probed, right.

Breaks: `OwnBrowser` in the contract ("it stays said when the address is cut back", and what it says of receipts recorded before); `f79d4s`. Mend: have the cut write `unprotected` into the source it puts back, read from the longer address.

## V2 (gap): a case given as files and filed by the scheduler has a receipt that names no member

`packages/kernel/provenance/src/chain.ts:484-489`; `contract.ts`, `ImportedEdition` and `Receipt`.

With `fetch: null` the scheduler's class is accepted. The receipt then has `by: "scheduler"`, `fetch: null`, `source: null`, and hops naming only the publisher (probed). A fetched one names its member in `fetch.onBehalfOf`. `intake/capture`'s `admitImported` promises such a file is filed "as brought in by that member", but provenance is neither told the member nor says in its contract that the receipt leaves them out.

Breaks: the contract's silence on it; `pspvfz` and `dn5xhj` (a capture presents as the act of the member behind it).

## V3 (gap): a statement of the wrong shape throws instead of being refused

`packages/kernel/provenance/src/chain.ts:445-449` and `:478-482`.

`isCopyStated` is offered to judge a member's statement as it is made, and it does check words outside its type (`as_printed`, `adverts`). Yet with `left` missing, or an entry of it `null`, it throws a `TypeError`; so does `recordReceipt` where `copy` is absent (`undefined`), though `publisherShown` absent is refused as `observation_malformed`. All three probed. It matters only where a caller has not parsed the shape first.

Breaks: `19f91f` (an expected refusal is a value) and `isCopyStated`'s promise to answer; `z4kz1j` puts the shape check where data enters, so saying in the contract that the shape is the caller's would also settle it.

## V4 (gap): promises no test shows

- `contract.ts`, `isCopyStated`: no test in any package imports it. Its rules are shown only through `recordReceipt`.
- `contract.ts`, `OwnBrowser`: "it stays said when the address is cut back". Both browser receipts in `test/workers/cut.cases.ts` (68, 237) are `unprotected: false`, and none recorded before is cut, which is how V1 passed.
- `src/cut.ts`: a file of a case given as files (`fetch: null`) is never cut back in a test. Probed: right.

Breaks: `2nzkzj`, `gjgwft`.

## V5 (standard): what enforces the copy's rule cites nothing

`packages/kernel/provenance/contract.ts` (`isCopyStated`, `CopyLeftOut`) and `src/chain.ts:434-449` (`LEFT_OUT`, `isCopyStated`).

The kinds left out and the rule that how many is said are `r3y9ev`'s; a change to that entry would change this list and this check. Only the type `CopyStated` cites it.

Breaks: `jjnbmj`, `xh1y8s`.

## Looked at and found right

- An import directs a fetch, is refused signed in, and is withheld with neither act nor kind while no reader shows it.
- An edition not shown to be its publisher's is `edition_claimed`, a case given as files is not fetched, and neither can be read as captured here.
- Only the declared facts of a copy are kept; an account beside them is dropped.
- Every refusal the change makes is `observation_malformed`, which the contract lists and describes.
- No state between requests, no clock or randomness of its own, no old ids, open work or foreign SQL in the change.
