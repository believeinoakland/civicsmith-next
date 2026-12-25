Members' own sign-ins at a source have their package. The code was in `intake/fetch` and is moved, behind the contract written first (`docs/engineering/slices/splits/ORDER.md`, wave 3; harvest map §6 items 525, 528, 529, 531 to 535).

## What it does

- **`intake/member-sign-ins`** keeps the browser of each member, the places remembered in it, openings and what is to be forgotten, which document came through which place, hand-overs from a member's own browser, and the consumer `forget-sign-ins`, with seven tables.
- **`intake/fetch`** asks it by a slot, `registerMemberPlaces`, and promises `loginDirected` and `signInOversight`. Its start takes no `scheduler`.
- **A member who left** (flaw `n5maxxv4s`): a browser drawn before their latest deactivation is used for nothing, also once they are back, and every way of forgetting reaches it. `forgetMemberSignIns` opens its own transaction and arms the alarm; `app/plane` gives it to `registerDepartureWatcher`.
- **`ownBrowserName`:** a member's session asks the name of its own browser. `edge/words` has its words; all other wording is unchanged.
- **Two faults mended on the way:** an address cut back wasn't found inside an archive's address whose host is in capitals (`pv4be6`); `withdrawSourceLogin` and `forgetSavedPassword` didn't keep the member's browser where none was drawn.
- The `scheduler` line is out of `startFetch` in 18 test worlds and in `tools/world`.

## How it was checked

A blind check found one defect and three gaps, all mended: what is to be destroyed says whose it is; the contract says that `armMemberSignIns` is called after `browserOwner`; `closeSourceSignIn` asks every browser of the member's; a `standsFor` that throws is refused as `not_remembered`. The tests moved with what they prove, with new cases for the slot, for a browser left behind and for the alarm. `pnpm check` of the 23 changed packages passed, and of both packages of the split again after the last mends. Not tested: that the two acts keep the browser where none was drawn. `ci` runs the rest.

## Contract changes, and who must act

New: `intake/member-sign-ins`, as its paper but for two comments. Changed: `intake/fetch`, from which all that moved is gone. **Must act: none**; every user is brought into step here (docs/engineering/slices/port/owed/w3-member-sign-ins.md). `canon merged --dry-run` raises no contract notice.

## Technical decisions, as the text of a harvest map §6 item

> **A browser kept from before a member left is used for nothing, and every way of forgetting reaches it** (25 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; none of it Bob's words). (1) After a return, withdrawing a sign-in or a saved password destroys the whole browser left behind, not one place of it. *Tradeoff:* none to the member, since all of it was owed since they left. (2) A browser drawn in the very millisecond of the deactivation counts as drawn before it. *Tradeoff:* one drawn in that instant after a return is drawn again. (3) `forgetSavedPassword`, refused because the browser can't be asked, still writes that its destruction is owed. (4) `ownBrowserName` has the ground "machinery", since a page asks it before an act of the member's. (5) The tables begin at their final shape, as nothing is installed. *Tradeoff:* a development copy made before is made anew. (6) Fetch's slot is filled last in the start, so that a refused start leaves nothing in it. (7) `loginDirected` refuses whatever is no active member's session as `fetch_not_callers`. (8) The tests' stand-ins of the browser, the internet and the clock are copied. *Tradeoff:* one more copy to keep to the contract of `fleet/browser`.

## Left open

- `ui/intake` takes its browser's name from `ownBrowserName` when next changed; `ui/entry` and `ui/intake` then ask for some words by `member-sign-ins` in place of `fetch`. The words are the same until then.

No known fault. No question for Bob.

## Notices

Met, to be closed by this pull request: `n5maxxv4s`.

Left open, on flaws and rules this branch doesn't touch:

- The two kinds of a team's copy (item 556), not built yet; the seven tables here never leave the team in either kind: `n049b2t3n`, `n0fy78zga`, `n2ajsad55`, `n3np5ve7y`, `n3vnae3ns`, `n4hm1vaqs`, `n58cx2a6h`, `n5e0wt0r1`, `n6c5b8h02`, `nayrfd9vb`, `nb9q994hh`, `nbaka9n47`, `nc81j0dzq`, `nddaazns5`, `ndgrh5hw6`, `ndm92jdry`, `ne3wdazfm`, `neqnpx95g`, `nftb6qz2c`, `ng9whkjat`, `nmdz5sztv`, `npf3wx2xw`, `npk5z4hcf`, `npkpqvx27`, `nrf9g4mar`, `nrm72yf4t`, `nrpr2h3xh`, `nsrappgfp`, `nth26ce81`, `nttfhpd3y`, `nwjcac1yq`, `nyrt5zb4p`, `nz4zhhww6`, `nzc2vycb5`, `nzk02016z`.
- What a court order or an unlawful document reaches (item 559), in packages of which at most a test world changes here: `n2vk7fsz0`, `n5cqa3wqb`, `nab5ntm9r`, `nacsc5zn1`, `ne355a6s9`, `ne7b6y98g`, `nhznt452y`, `nj9dh2yzk`, `njxj772mg`, `np65r1p8t`.
- The docket's entries, written anew in wave 10; only its test world changes here: `n0hpsbvde`, `n74nm8zmk`, `naw8jef0m`, `ng6t9m0y6`, `nrfdfpwrn`, `nv5nq3h98`, `n94a77hjq`, `ng4reptpa`, `nyfgf1s8y`.
- How a link's version is shown (item 558), in capture, following and operations; only their test worlds change here: `n37hemscx`, `n59vp8q4c`, `n6xjtmxm3`, `n881bme8q`.
- The entries divided for organisations' family (#521), a package this branch doesn't change: `nazrznpts`, `nej92tr68`, `ngmkenz6e`, `nm137bbve`, `nr47v0j2q`, `nt0mpfpkd`.
- Tests that fail on a loaded machine, in `intake/file-safety` and `slice/restore`; one line of their test worlds changes here: `n23gykytp`, `negpjgnty`.
- Known flaws of code this branch doesn't change, each with its wave: `n0febwv3y`, `n0x4kyta4`, `n115fsra4`, `n1f8brdc2`, `n1h7danhm`, `n210vpge2`, `n2363re3q`, `n3vszsy56`, `n4n4mt5xs`, `n5jmgdzwd`, `n5k65h8yj`, `n5xgxk5p4`, `n66wnxbqy`, `n67v3w6ae`, `n6a7ev269`, `n6tqctckp`, `n78qx3m7p`, `n7j9tkp30`, `n8a83rg7f`, `n9n5sk9q0`, `nakhwgshs`, `nb2csc3hn`, `nb42zqkk4`, `nb4vpjd8x`, `nc2c5ew9c`, `nc31fb0qs`, `nd769mwqm`, `ndr821k2t`, `nee07ts06`, `neef2n7at`, `new10q472`, `ng4vytzhb`, `nh6bnf90p`, `nhcsqv9qm`, `nhhkz177h`, `njh20b4hs`, `njkw330j4`, `nmrthqe10`, `nn26qb5gn`, `nn3xdjanm`, `npkrne1nr`, `npsqh258p`, `nq7rqpe67`, `nrc1mh7ag`, `nrn5g6s3d`, `nsebscrpg`, `nsge677kq`, `nt24c0r7d`, `nv84d3xgn`, `nvxazjeqv`, `nw64wzkr0`, `nw93zrhr5`, `nwn652cc4`, `nwzbapbnm`, `nxtynbw0y`, `nycr84pmv`, `nyxxf5yaz`, `nz270fskv`.
- What a stage of the calendar states, in `substrate/time`, which this branch does not change: `nj4eqstbz`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
