H2 findings (slice/content, from "whether a passage survives" to "for the kernel, and for removal"; slice/standing's registration)

H2-1 defect. packages/slice/content/src/listening.ts:67 (`if (now === null || chain !== null)`), seen through src/content.ts:71-85 and src/standing.ts:135.
A document read again to a reading that took the earlier one's place and holds no text (`now` a reading, its chain null; intake/text tells the listener only of a reading that took the place, and a refused or failed one is "an attempt that changed nothing", never told) marks nothing. `currentOf` then gives chain null, so every piece of the earlier chain is `current: false`, yet `stale: false`, `earlierSince: null`, absent from `staleAfter`; and its attestations stay unstale, so they still raise `mayClaim` and `earnedBy` to B. Contract: "a reading ... that gave none, HAVING FAILED, marks none"; this one did not fail. Narrow: a whole reading again by another reader that finds no text.
Source: contract table of a piece ("its document is read to another chain: stale, and every attestation with it"); `Content.earlierSince`; `staleAfter`; 10xrxj, h9qzv4, jzrssh.

H2-2 gap. src/listening.ts:36 (`p.chain IS NOT ${now}` with now null).
A piece that rests on the reading and has no chain (the whole of a document that holds no text) is not marked when the text is cleared: `current: false`, `stale: false`, `earlierSince: null`, and no word in `staleAfter`. Contract: "Where a text is cleared ... every piece that rested on them is marked then"; table "current / its text is cleared / the same". 

H2-3 gap. src/passages.ts:33 with src/registers.ts:38 (`registerFacts(null)`).
Of a register's kept file whose size is not known yet, `passageReader` admits: run on `held`, the whole is inside, and csv!A900:B900 and csv!Z9 are admitted "undetermined"; with the size known both ranges are place_outside. `cite` refuses the same file `text_waiting`. Contract: `RowPlaces`, size "null until that is known, and nothing of it is cited before"; `passageReader`, nothing is citable before the first reading has ended (`NotCitable`). x48v7a, 5fyehr.

H2-4 defect. src/surviving.ts:203-226, 233-281.
`newerCopiesOf` and `survivesIn` judge sight, use and `isWhole` before they wait for the cells of kept files, and nothing is asked again after. (a) A piece of over 100,000 characters of a kept file is set against a text document: while `wordsToFind` waits, the other goes out of use, is limited or expunged; `other.at` then gives null, `texts()` nothing, and the `isWhole` read before yields `not_found`, hence "affected", of a text that is not held. (b) The piece's own document, or a newer one compared earlier in the loop, expunged or limited in a wait, is still answered with grades, places and ids. 
Source: xcncd6 ("not found" only where the newer text is held whole); contract head ("A document the call may not see answers exactly as one that is not held, in every item that takes a context").

H2-5 standard. packages/slice/standing/src/tables.ts:66.
The comment's line was lengthened to 155 characters and not wrapped, against the 120 of every comment beside it. vg78jc (one format).
