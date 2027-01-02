# P2, unit L2: the third reading (e78b1f8b6b, c4448a6285; 2 January 2027)
**No test was run.** Type checks of found/lawyer-file and edge/words, and biome, pass after the mends. Nothing was opened in a browser. Held against the contract, `91ph0h`, 1424, 1363, l1-l2.md, fingerprint.md, noble.md, and slice/held-copies at 09f7b88db3 (by git show).

**Found: nothing of weight 1, three of weight 2, four of weight 3 or 4. All mended** in c5bf93abd7 (words and contract) and 225bdf9887 (CLAUDE.md). **Nobody but me has read these two.** No key, type or code changed: only sentences, comments and CLAUDE.md. No flaw notice was raised.

## What is claimed, against what the code does
| Claim | Where | Holds? |
|---|---|---|
| The fingerprint comes out quite different if anything in the file was changed | `check.fingerprint` | yes: SHA-256 of every byte, the page's script among them; every writing has another, as each page is sealed with a half of its own |
| Handed over by somebody the lawyer knows, nothing else is needed | `check.handed`, contract | **no: finding 1** |
| Who could have changed the page: somebody "on its way" | `cannot.changed`, contract | **too narrow: finding 1** |
| If every character fits, the passphrase can be typed "here" | `check.differs` (by what it left out) | **no: finding 2** |
| A changed page looks the same and takes the passphrase and all that is in here; the page can't show it | `cannot.changed` | yes. The policy stands in the same file and goes with the script |
| Disconnecting the device is "safer" | the same | yes, and says no more: a changed page could keep the passphrase on the device and send it when it is opened again |
| The steps themselves may have been changed; a fingerprint that a page or a message shows proves nothing | `check.wrong` | yes; the page shows none of itself |
| It shows nothing against whoever can change what the members' screen shows, or the file before it is given out | contract | yes; a member who reads out another one was missing, now said |
| Opening proves neither who made it nor that it is true | `cannot.maker`, contract | yes: whoever has the lock can seal |
| The page sends nothing | `nothing_sent`, `lawyersShell` | yes for the page as made: no call that reaches a network stands in the bundle, and the policy refuses loading |
| A changed, cut, swapped or missing page shows nothing | `fails.not_whole`, contract | yes: the seal, the bound text (taking, part, number, writing), the last page's counts. Not against who has the lock, which the contract says |
| A file that differs was damaged "where Civicsmith kept it" | `file.damaged` | **more than the page can tell: finding 4** |
| "This touches nothing else in here" | `file.damaged` | **nothing in the code shows it: finding 4** |
| Why a dispute or a reason isn't told | `hold.unsaid`, contract | **a cause was missing: finding 3** |
| Parts belong together only if they have the same mark | `part.making` | yes: L1's text runs over the taking, each thing in its order and its part. That it says "only if" is right: the same mark doesn't prove it |
| "No copy in this part names these files" | `files_alone.why` | **not always: finding 5** |
| Copies were made from {from}; put back from a copy on {from} | `hold.copies`, `hold.copies_later` | yes. Put back on the very day of the hold nothing is said of it, and `hold.unchosen` ("that Civicsmith still had") stays true |
| In a browser nothing but noble's code opens it; a program that only writes carries none | contract, CLAUDE.md | yes, seen in a bundle (below) |
| The licences of the three packages are kept in the script | CLAUDE.md | **not that of `hashes`: finding 6** |

## Findings
1. **Weight 2, overclaim.** "Then you need nothing of what follows", of a file handed over. By 1363 neither of the two members is to see the contents: the asker has the file, the administrator the passphrase. The asker, or a program on their device, can change the page before handing it over; it then takes the passphrase. Hand-over shuts out only whoever is on the way. fingerprint.md says so itself ("on the asker's device too"). Mended: handed over stays the safest way, with what it doesn't cover; the warning names anybody who had the file before; the lawyer is to ask somebody other than whoever gave them the file, where they can. In the hold's case that is the administrator, who also gives the passphrase.
2. **Weight 2, a gap.** The fingerprint tells of the file compared, not of the page already open: a message can hold the right file and a link to a false page. Nothing told the lawyer to go from one to the other. Mended: if all is the same, close this page, open the very file compared, and type the passphrase there.
3. **Weight 2, a false statement to a lawyer.** `holdDispute` also answers `null` for a hold from before the sentence was asked for. The page would have said that it was removed or can't be read. Mended: "It may never have been written down, or ...". **The same two causes stand in L1's contract at `HeldAbout`** ("each `null` once removed, or where ..."): for L1's worker, not touched.
4. **Weight 3.** The page knows only that the bytes differed when they were sealed, not where that happened. Now: "already damaged or changed when it was locked in here", and "Any other file in here that differs from its fingerprint says so too", which the code does for each.
5. **Weight 4.** In L1 a file stands alone where its first row fell into the part before; a later copy of this part can name it as well. Now: "These files stand here apart from the copies."
6. **Weight 3.** No file of `hashes` 2.4.0 has a comment of the kind that the bundler keeps; `ciphers` and `curves` have one line each. MIT asks for the text. CLAUDE.md now says that whoever builds the page puts the three in whole; also in left-l2.md for J.
7. **Weight 3.** Which file to take, and that a telephone may not be able to, stood in the step for the Mac alone. Moved to the step that everybody reads.

## The versions
- **Lockfile and node_modules:** one each of ciphers, curves and hashes, all 2.4.0; curves asks for hashes 2.4.0 and is linked to it. `opening.ts` alone imports them; no other package of the workspace does.
- **The same bytes:** I fetched the three tarballs: their SHA-512 are those in the lockfile, and the installed folders equal them file by file.
- **The bundle:** unit J hasn't built the page yet, so I bundled it in the scratch folder as left-l2.md tells it (esbuild 0.28.2, `iife`, minified): all its third-party code is from those three folders. 52.7 KB, 20.6 KB compressed (not the 62.6 KB of before). No `</script`, `<!--` or carriage return, and nothing that makes code at run time. What only writes has 2.7 KB and nothing of noble.
- **noble.md's reasons, by reading:** curves 2.3.0 and 2.4.0 have the same `montgomery`, `curve`, `modular`, `ed25519`, `utils`, and `edwards` differs in one line where a message is signed; 2.3.0 is the audited one by its README. SHA-256's rounds are those of 1.0.0. `ctr32` differs as told. AES and SHA-256 of the newest are generated, unrolled code. X25519's only change of substance afterwards is `P + u`. `decrypt` compares the proof before it deciphers; `getSharedSecret` refuses points of small order. I did not compare the S-box, key schedule and GHASH line by line.
- **Advisories:** npm's list, asked again: nothing for the three, and answers for lodash 4.17.0. GitHub's own and osv.dev weren't reached; noble.md says so, and it stays.

## What L1 gives (09f7b88db3)
`HeldAbout` with `team` is `LawyersAbout` of `hold`, field by field; `HeldCopy`, `HeldFileBytes` and `HeldLeft` fit; the name `files` with an empty row is the same on both sides; `LTAKE-...` passes the form of an id; a part that breaks off gives no `left`, so that the writer throws and the page shows nothing. **Not there yet,** as left-l1.md would have to say: what fingerprint.md asks of L1 (`download`, `gaveWhole`, each download's part and fingerprint).

## The cases, traced by hand
account-l2-2.md's table holds against c4448a6285 and after my mends, which touch no key. Besides: `deepEqual` of `about` has the same fields on both sides; page 2's byte 100 lies in what is locked; the texts at "altered.pdf", "file.damaged", "files_alone", "good.pdf", "hold.unsaid", "hold.copies_later " and the mark come once each; the groups of the digest of `abc` are right; `check.fingerprint` comes before the label. In edge/words the placeholders are unchanged, and no new sentence has an avoided or a British word, by eye.
