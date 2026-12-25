`intake/attestations` and `intake/member-sign-ins` get their declaration, start and handle, and every package that calls one of their functions by a handle takes the new one. Nothing a member meets changes, and no code moves: each start gives back `intake/fetch`'s own handle, so old and new are one type, and the rest of both contracts is passed on from `intake/fetch` as before.

**What it does**
- `intake/attestations`: `AttestationsStart`, `ATTESTATIONS_PACKAGE` (no table yet), `startAttestations`, `Attesting`; passes on `cutAddress` too.
- `intake/member-sign-ins`: `MemberSignInsStart`, with `lastDeparture` of `kernel/members`, `MEMBER_SIGN_INS_PACKAGE` (no table yet), `startMemberSignIns`, `MemberSignIns`.
- `intake/capture` takes `attesting` and `signIns` beside `fetching`; only its start and the handle at each call changed. `slice/docket` and `slice/network` take `attesting` in place of `fetching`.
- `app/plane` starts fetch, member-sign-ins, attestations, then capture, has both in its list of packages, and gives the handles on (the door takes `signIns`). What `startFetch` takes is unchanged.
- The tests' worlds that start capture start the two before it; `tools/world` has a starter for each.

**How it was checked**
`pnpm typecheck`, whole, and `pnpm check` of every changed package, before `main` was merged in; after it, which had no conflicts, `pnpm check` of the four packages that both sides changed (`app/plane`, `intake/capture`, `slice/content`, `slice/restore`). Biome on the changed files; the key lists are in step. No test was added: the compiler proves that each handle is given, and `app/plane`'s own test that each package is started.

**Contract changes, and who must act**
- `CaptureStart`, `DocketStart`, `NetworkStart`: nobody; the composition root and the worlds, which alone start them, are in step.
- `intake/attestations` and `intake/member-sign-ins`, the new items: nobody; the handles are the same type as before.

**For harvest map §6** (technical, items 208 and 243)
The two upper pieces of fetch's family are started before their code moves, so that each piece then lands without touching a user again. A start returns fetch's own handle, and `Attesting` and `MemberSignIns` are that type itself: until the code moves, the compiler can't tell a caller that gives fetch's handle from one that gives the right one. That is the tradeoff; brands of their own would have needed a cast around a handle, which `rzqj80` forbids. A start takes at once all that its paper says, though it uses the handle alone, so no world changes again. It is typed to refuse nothing, and its refusals widen the type when it first registers something; every caller already reads an outcome. `cutAddress` is passed on by `intake/attestations` now, so capture takes it where the paper puts it. `lastDepartureReader` is taken, since `kernel/members` lands before this. `ATTESTATIONS_READINGS` waits for the tables that it reads. (All of this is the session's reading; nothing in it is Bob's word.)

**Left open**: what the units that move the code owe, in `docs/engineering/slices/port/owed/w3-fetch-users.md`.

**Known faults of this unit**: none.

**Open notices**
Closed by this pull request, asking nothing of the code (the fold for this split): n6yfm99cx, nqravg87p, njdm40nh2, nsswkhgnh, n2my9c2kt, nfn8vnh0q.

The others that `notices --below` names were read, and this branch doesn't touch what they are on: it changes only which handle is given, and in most of these packages only a tests' world.
- `intake/fetch` n5maxxv4s (`forgetMemberSignIns`): the reader that its mend needs is now given to `intake/member-sign-ins`; the mend comes with the code that destroys a browser, which moves there next.
- `kernel/provenance` nt24c0r7d (`recordReceipt`): mended in the pull request of the piece `intake/fetch`.
- Item 556, a team's copy of two kinds (no table, export or put-back is changed here): n2ajsad55, n0fy78zga, nrf9g4mar, nb9q994hh, nbaka9n47, neqnpx95g, nc81j0dzq, npkpqvx27, ndm92jdry, nsrappgfp, n58cx2a6h, ndgrh5hw6, nz4zhhww6, nftb6qz2c, n5e0wt0r1, nayrfd9vb, npk5z4hcf, npf3wx2xw, ne3wdazfm, nhpxr1xvy, n3np5ve7y, nwjcac1yq, nzk02016z, nddaazns5, nth26ce81, ng9whkjat, n4hm1vaqs, nyrt5zb4p, nzc2vycb5, n3vnae3ns, nrpr2h3xh, n049b2t3n, nttfhpd3y, nrm72yf4t, nmdz5sztv, n6c5b8h02.
- Item 559, what an order names or what is unlawful to hold (nothing published or refused is changed here): np65r1p8t, ne7b6y98g, ne355a6s9, nhznt452y, njxj772mg, n2vk7fsz0, nacsc5zn1, n5cqa3wqb, nab5ntm9r, nj9dh2yzk.
- Item 558, arrivals of a response and a web archive's copy (new behaviour, not built here): naw8jef0m, ng6t9m0y6, nv5nq3h98, n37hemscx, n6xjtmxm3, n59vp8q4c, n881bme8q.
- `intake/capture` nee07ts06, n9n5sk9q0, njh20b4hs: its code of wave 4.
- `slice/docket` n0hpsbvde, n94a77hjq, nyfgf1s8y, ng4reptpa, nc2c5ew9c, nw64wzkr0, ng4vytzhb, n74nm8zmk, nrfdfpwrn: its code written anew in wave 10; here one handle changed name.
- `slice/following` n115fsra4, n78qx3m7p, nakhwgshs, nvxazjeqv, npsqh258p; `slice/inquiry` nwzbapbnm, nwn652cc4, nmrthqe10, n0x4kyta4, nsebscrpg, nh6bnf90p, nc31fb0qs, nb2csc3hn, nv84d3xgn, nhcsqv9qm, n67v3w6ae; `slice/registers` n5xgxk5p4, neef2n7at, new10q472, nrn5g6s3d, n2363re3q, nz270fskv, n1h7danhm, nxtynbw0y; `slice/contradiction` n0febwv3y: their contract jobs of waves 8 and 9; here only a tests' world.
- Tests that fail on a loaded machine: negpjgnty (`intake/file-safety`), n23gykytp (`slice/restore`): neither case is changed here.
- Packages only used: n5jmgdzwd, njkw330j4, nsge677kq, n66wnxbqy, n8a83rg7f, ndr821k2t, nq7rqpe67, n1f8brdc2, n6kdt9e6v, n7w8yvbcx.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
