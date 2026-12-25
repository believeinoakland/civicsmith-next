What lets others check a capture (trusted timestamps, public archives' copies, the team's signed receipts and keys) now has its code, tables and consumer in `intake/attestations`, moved up from `intake/fetch`. `contract.ts` is the package's paper, word for word, and the paper is out of the folder.

**What it does**
- `intake/attestations`: `attest.ts`, `asking.ts`, `saving.ts`, `signing.ts` and `model-uses.ts` moved; `cut.ts` is its part of cutting an address back; its own state, six tables and a last number, readings and the consumer `attest-captures`. One new op, `captureAttestations`: what is held and owed over a capture, for any session to look at.
- `intake/fetch` keeps every request, and promises `askAttestor`, `keepIndexRows`, `forgetIndexRows`, `namesAddress`, `cutFetchedAddress`, and, till the next unit moves them, `forgetPlacesOf`, `cutHandOvers`, `armMemberSignIns`, which `intake/member-sign-ins` passes on. `startFetch` takes no `signingKey` and no `provenance`: `app/plane`, `tools/world` and the tests' worlds that start it are in step.
- `edge/words`: the moved wording unchanged in `codes/intake-attestations.ts`, and new words for why no archive is asked and for what is owed.
- `intake/capture` declares the two packages it now rests on.

Faults of the moved code, mended here:
- A copy that an archive names after its address was cut back is dropped.
- Where a cut takes the last copy held at a document, the save is owed again, for another arrival there that asked for one.
- `requestArchiveSave` and `retryAttestations` go on at once to an address left at another home.
- An address whose own act declined a save, or found the team's setting off, is no longer sent to an archive because another arrival of the same bytes asked. A member may still ask for it. Found while landing; `unsaved` is now kept for each arrival.

**How it was checked**
- The tests moved with what they prove; cases that crossed the line are divided. New ones for the four mends and the new op.
- `pnpm check` passed for each of the 23 changed packages, by the builder. After the last mend it was run for `intake/attestations` alone, whose contract didn't change; after `main` was merged in, without a conflict, for `app/plane`, `edge/words` and `slice/restore`, which both sides changed. The rest is `ci`'s.
- A blind checker read the unit before the fixes; what it found is mended. The fourth mend above came after it and was not read by another.
- The key lists are in step, and `canon merged --dry-run` would raise no notice.

**Contract changes, and who must act**
- `intake/attestations`, every item: nobody. Each promises what it did when passed on, and everybody who takes `Attesting`, now a brand of its own, gives the right handle already.
- `intake/fetch`, what has gone, `FetchStart`, and the new items: nobody. Every user took them from `intake/attestations` already.
- `intake/member-sign-ins`, three items more: nobody; they are for `intake/attestations`.
- Comments alone (`keepBrowser`, `captureAddress`, `cutPaidAddress`, `readyEvidence`): nobody.

**For harvest map §6** (technical, items 208 and 243)
What lets others verify a capture stands in `intake/attestations`, over fetch and members' sign-ins; no request leaves from it. Its tables begin at their final shape, since nothing is installed; the tradeoff is that an older development copy keeps fetch's old tables, unread. Whether an archive is asked is settled by the act that brought each address in: where one arrival asked and another of the same bytes declined, only the first one's address is sent, and after a cut only one that asked is owed. A member's own later request overrides that for the address it asks for. The tradeoff is that a capture can stand with no archive's copy though an address is left; it then says why. A member's one request may reach the archive twice, for two addresses, where the first was cut back while it was asked: what was sent can't be taken back, and its copy isn't kept. `armAttestations` arms members' sign-ins first and answers for both. A capture fetched signed in that states a place naming no host throws on every route: the only place capture states is the one fetch itself opened. The words for why no archive is asked, and for what is owed, are the builder's, as technical wording. The tests copy the stand-ins of browser, internet and clock, as the other packages of intake do: one more copy to keep to `fleet/browser`'s contract. (All of this is the session's reading; nothing in it is Bob's word.)

**Left open**: `docs/engineering/slices/port/owed/w3-attestations.md`: `ui/document` shows `captureAttestations`; it and `ui/intake` ask for the words by `attestations` when next changed; and what the units that move `intake/member-sign-ins` and `intake/fetch` take on.

**Known faults of this unit**: none.

**Questions for Bob**: none.

**Open notices**
None is closed by this pull request. Those that `notices --below` names were read, and this branch doesn't touch what they are on: in most of these packages it changes only a tests' world.
- `intake/fetch` n5maxxv4s (`forgetMemberSignIns`): the mend comes with the code that destroys a browser, which moves to `intake/member-sign-ins` next.
- `kernel/provenance` nt24c0r7d (`recordReceipt`: two arrivals of one instant can't be told apart): mended in the pull request of the piece `intake/fetch`. Until then, what is kept here for each arrival can't tell two of one instant apart either.
- `slice/case-preparation` nhg82s7ke, nrqwadcb6, n6h98r47s, n1psj4xka, npg7vb2t8, ncq1cdkmv, n1ns85q53, nq3g8n7s6, nxvmjcb0z: its contract job of wave 13; here one comment.
- Item 556, a team's copy of two kinds (no source's table, export or put-back is changed here): n2ajsad55, n0fy78zga, nrf9g4mar, nb9q994hh, nbaka9n47, neqnpx95g, nc81j0dzq, npkpqvx27, ndm92jdry, nsrappgfp, n58cx2a6h, ndgrh5hw6, nz4zhhww6, nftb6qz2c, n5e0wt0r1, nayrfd9vb, npk5z4hcf, npf3wx2xw, ne3wdazfm, n3np5ve7y, nwjcac1yq, nzk02016z, nddaazns5, nth26ce81, ng9whkjat, n4hm1vaqs, nyrt5zb4p, nzc2vycb5, n3vnae3ns, nrpr2h3xh, n049b2t3n, nttfhpd3y, nrm72yf4t, nmdz5sztv, n6c5b8h02, n87qzr6va.
- Item 559, what an order names or what is unlawful to hold (nothing published or refused is changed here): np65r1p8t, ne7b6y98g, ne355a6s9, nhznt452y, njxj772mg, n2vk7fsz0, nacsc5zn1, n5cqa3wqb, nab5ntm9r, nj9dh2yzk.
- Item 558, arrivals of a response and a web archive's copy (new behaviour, not built here): naw8jef0m, ng6t9m0y6, nv5nq3h98, n37hemscx, n6xjtmxm3, n59vp8q4c, n881bme8q.
- `intake/capture` nee07ts06, n9n5sk9q0, njh20b4hs: its code of wave 4.
- `slice/docket` n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn: its code written anew in wave 10.
- `slice/following` n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p; `slice/inquiry` nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae; `slice/registers` n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y; `slice/contradiction` n0febwv3y: their contract jobs of waves 8 and 9.
- Tests that fail on a loaded machine: negpjgnty (`intake/file-safety`), n23gykytp (`slice/restore`): neither case is changed here.
- Packages only used: n5jmgdzwd, n7j9tkp30, nqk77h66s, njkw330j4, nsge677kq, n66wnxbqy, n8a83rg7f, ndr821k2t, n6a7ev269, nq7rqpe67, n1f8brdc2, n6kdt9e6v, nyxxf5yaz, nj4eqstbz, n7w8yvbcx, nrc1mh7ag, nycr84pmv, nn26qb5gn, nd769mwqm, npkrne1nr, n4n4mt5xs, nb42zqkk4, nhhkz177h.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
