# `intake/sources`: findings of the blind verification

Read: the canon entries the package cites and implements, `contract.ts`, the four standards groups, `intake/capture`'s and `kernel/record`'s contract items it uses, `src/` and `test/`. The package's own tests were not run. Each finding marked "probe" was seen in workerd, with cases of the verifier's own over the package's test world. Paths are under `packages/intake/sources/`. Most serious first.

## V1 (defect) A source's withdrawal told to a member is refused once the entry was replaced
`src/consent.ts:268-270` (`recordTold`), through `barred`, `src/consent.ts:66`.
`barred` answers `entry_unknown` for any entry that another took the place of, and `recordTold` lets a withdrawal past `claim_unconfirmed` only. `EntryUnknown` names three acts that need an entry that stands: to take its place, to confirm it, to consent to it. A withdrawal is none of them, and `recordAnswer` already takes one by secret. It has effect, since an entry stands for whoever cannot see its replacement, and a confirming entry rests on the consent to the replaced claim.
Probe 1: consent to confirm a hostile claim, an entry confirming it, the claim then marked mistaken: `recordWithdrawal({ confirm })` gives `entry_unknown`, the confirming entry stays confirmed and the source stays `known_to_team`. Probe 2: ann replaced bo's entry by one learned from limited material; her `recordWithdrawal` of the old entry gives `entry_unknown`, and cy is still shown the name by consent.
Breaks: `recordWithdrawal` and `EntryUnknown` in the contract; canon f5684r, gdav1q. No test covers it.

## V2 (defect) Two pulls of the same bytes by one member in one millisecond lose the second source
`src/origin.ts:30-33` (`itemOf`), with `src/inbox.ts:249-252`.
An arrival is tied to its knock by document, instant and member with `LIMIT 1`, so both arrivals find the first item.
Probe: two knocks of the same bytes with different secrets, pulled by ann at one instant: `attributionOf` tells one source, with the first knock's receipt twice; the second source is absent, and that source's waiting withdrawal leaves `withdrawalsWaiting` empty.
Breaks: `attributionOf`, `withdrawalsWaiting`; canon jp8djv, 5ybmez. Rare, but it lets a case outrun a withdrawal.

## V3 (defect) The feed of changed attributions is silent when a document gets another arrival
`src/telling.ts:29-36` (`attributionsChanged`), 45-68 (`followFiles`).
Only acts of this package write `CHANGED`. A second sighting (an upload or a fetch of bytes already held) changes what the document stands on, and nothing is said.
Probe: a pulled knock is `withheld`, `day_end`; after a fetch of the same bytes it is `no_source`, `{ since }`, and the feed is empty. A fetched document is `any`; after an upload of the same bytes it is `{ since }`, and the feed is empty. The second is the dangerous way: a case kept for later may still hold a timestamp that tells the hour.
Breaks: `attributionsChanged` ("each time it may have"); canon tk2hrm, trshaz. Capture's `filesArrived` gives a file once, so if no feed of sightings can be had from capture's contract, the contract here has to say so and capture's has to grow one. No test covers it.

## V4 (defect) What was made from a second document is never learned, so it is neither told of nor flagged
`src/telling.ts:45-68` (`followFiles`), 71-83 (`madeFrom`).
`MADE_FROM` is filled from the arrivals a document had when capture's feed first gave its file. A later arrival of the same bytes from another origin is not in that feed.
Probe: redacted copies with the same bytes made from L1 and later from L2 are one document M whose arrivals name both. A new disclosure of L2's source puts L2 in the feed and not M.
Breaks: `attributionsChanged`; `SourceRung` ("each finding or fact that cites a document this touches is flagged"); canon vgf406. No test covers it.

## V5 (defect) A recorded withdrawal is orphaned when the source's only knock is cleared
`src/consumers.ts:108-119` (`outliveItem`).
What keeps a source with no secret is looked for among items, entries, givers and links, and not among consents.
Probe: a knock with no secret, `recordWithdrawal` of everything, the knock discarded, eight days: `source` gives `source_unknown` to the member who recorded it, while the consent's rows still name the source.
Breaks: `SourceUnknown` ("or recorded something of it themselves", "what is no longer held counts as seen"); canon gd690k.

## V6 (defect) The source's own material passes as where the public can read a detail
`src/evidence.ts:25-33` (`isPublic`).
It asks whether some arrival was a public fetch, and not whether any was given.
Probe: a knock's document whose bytes were also fetched publicly is taken as `publicAt: { document }`, and `mayBeShown` for the public then answers the name with that very document as `where`. A case citing it ties the named person to what they handed in.
Breaks: `PublicAt` ("neither signed in nor given by anyone, so never the source's own material"), `EvidenceMissing`; canon yt47r5. The one test uses a document that was only given.

## V7 (defect) A paid result's address stays in the reason of an expunging, and in any reason with a trailing line break
`src/paid.ts:144-170` (`cutCited`).
`REMOVED.reason` is not among the places cut. `ITEM.act_reason` and `GIVER.reason` are matched with SQLite's `trim`, which strips spaces alone, while the rest of the function uses JavaScript's.
Probe: with the address as the reason of an `expungeItem`, and the address and a line break as the reason of a discard, `markPaidResult` is accepted and the first still stands whole in `removed` (and the second in `item`), the searched-for name with it.
Breaks: `markPaidResult` ("where a member gave it here as evidence, a citation or a reason and wrote nothing more"); canon pv4be6.

## V8 (gap) `receiveItem` leaves the alarm unset where the file could not be put
`src/arriving.ts:307` (`if (put !== null && !put.ok) return put`).
`putFile` marks the file to be dropped, and the function returns before `state.arm()`. The op `knock` is armed by its wrapper; this function has none.
Probe: with the files out of reach `receiveItem` answers `files_unavailable` and the alarm stays `null`; a failed `knock` after it sets it.
Breaks: `startSources` ("one put for an item that was then refused ... is found and dropped"); canon sdgnch, t6kyg6. The row waits for whatever next sets the alarm.

## V9 (gap) A remaining file raises one To-do for each removal, so how many there were is told
`src/notices.ts:50-62` (`pairsOf`), 65 (`keyOf`).
Probe: three knocks of the same bytes, two expunged as unlawful to hold: the administrator has two To-dos for the one that remains. The contract says one for each item that still holds the file, and on these grounds nothing else of the other; the comment on `keyOf` says the key does not tell how many there were, and the list does. Where a removed document was limited, its existence is counted to one who could not see it.
Breaks: `SOURCES_ITEMS`; canon 3d7khy, m3nb22.

## V10 (gap) A consent to confirm one claim confirms an entry of another kind
`src/disclose.ts:102-111`.
Only that `confirms` names a hostile claim, and that its consent stands, is asked; not that the entry says the same kind of thing.
Probe: the source agreed that a hostile claim of their employer be confirmed; an entry of kind `name` with `confirms` set to it is accepted, reads `confirmed`, and moves the source to `known_to_team`. A `mistaken` entry or a link is not barred either.
Breaks: canon gdav1q, f5684r (a consent covers one entry); `DisclosureMalformed` does not name the case, so the contract should.

## V11 (gap) A secret of twenty spaces, or of ten letters, is taken
`src/secret.ts:45` (`isWeak`), against `src/secret.ts:38` (`digestOf`).
Length is measured before the text is normalized, and blank text passes.
Probe: twenty spaces, and ten letters each written as two code points, are both accepted as `secret.own`. Everyone who types spaces is then one source, and any of them can withdraw as that source.
Breaks: `SecretWeak`; canon 8wv430.

## V12 (standard) Five update notices on the package are open
`canon notices packages/intake/sources`: 72kdx3 (n1wgxk7kc), trshaz (nzqsayywj), m7q03v (ny1epaqdg), pv4be6 (nnbxwh26j), tk2hrm (n3t17c3ff). The contract's text already agrees with the entries as they read now, but for V3, V6 and V7 in the code; the notices have still to be taken with the change.
Breaks: canon rgtx4a.

## Looked at and found sound
Who sees an entry learned from limited material, after that material is expunged too (probe); the bounds and the instant each ends; a withdrawal through a flood; the order of sources and receipts; no state between requests, no promise lost, clock and randomness passed in; no old id, `TODO` or foreign SQL; citation titles current; `biome check` clean.
