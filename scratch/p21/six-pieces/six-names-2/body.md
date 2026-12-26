The names job of `slice/filings` and `slice/escalation` (`docs/engineering/slices/port/owed/six-filings-contracts.md` and `six-escalation-contracts.md`, "In what order", 1 of each). No code: every item of the three contracts is declared and none is bound.

**What it does**

- `slice/filings`: its paper is its contract. 89,510 bytes, reckoned at some 91,900 bound to its code, which was let stand. `src/phrasings.ts` stays as it is.
- `slice/counsel-packets`: a new package with a contract alone, above it: the packets that brief counsel, and the theories proposed for them. 32,802 bytes.
- `slice/escalation`: its paper is its contract, with the two endings, "restored" and "no breach". 65,714 bytes.
- The tests of types: those of packets move to `slice/counsel-packets`; the others name what the new contracts have.
- `edge/words`: it takes the packets' types from the new package, `OutgoingShown` for `TextShown`, the words of `stake` in a face line; the two `propose` codes and `pointing_stands` go.

**How it was checked**

- Every item of another package that the three contracts import or name, 198, was looked up on `main` and compared by script with what it said when the papers were written. All are there but two of `slice/import`, which the page of the contracts asks for before the code (`registerPublisherWordsCopied`, `workNamed`); fifteen read otherwise, and none contradicts the papers.
- `pnpm typecheck` passed whole; `slice/plans` compiles as it is. `main` was then merged in, which brought documents alone.
- `pnpm check packages/edge/words` passed, since codes in contracts changed. Biome and the key lists are clean.

**Contract changes, and who must act:** none must. What moved or was renamed is used by `edge/words` alone, brought into step here; `slice/plans` is a contract alone and compiles as it is. `docs/engineering/slices/port/owed/six-names-2.md` has the statement, and `canon merged --dry-run` raises no notice.

**Technical decisions, as the text of a harvest map §6 item**

> **`slice/counsel-packets` is a package above `slice/filings`, and an escalation says which ending it had** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). The three contracts that Bob's answers agreed to (items 598 (b), 763, 765 and 766) stand in their packages, with no code yet. (1) A member's reason for expunging, in `expungeFromFilings`, `expungeFromPackets` and `expungeFromEscalation`, is refused as `text_malformed` where it begins with a web address, since nothing could cut it later (`pv4be6`; items 769 (e) and 790). Every other text a member writes in the three goes by those acts, and is taken as it is. *Tradeoff:* a word before the link. (2) `edge/words` reads the refusals of `slice/counsel-packets` though it has no code yet, as it did while the packets were `slice/filings`'. So five new codes have their words now and not with the code: `text_withheld`, `words_removed`, `packet_moved`, and why a blank is open, `not_for_all` and `expunged`. *Tradeoff:* a new code there needs its words at once. (3) `slice/filings` stands some 1,900 bytes past the size at which a package is cut again, so nothing is added to it without as much taken out, and its page says so. *Tradeoff:* a promise that has to be added brings a cut first.

**Left open**

- The code of the three packages, and before that of `slice/filings` the two items of `slice/import`. The comment of `registerBundleAction` in `slice/litigation-holds` names `slice/filings` for packets too; the page tells it.
- No question for Bob.

**Known faults:** this change adds none. The flaws that have a notice are listed next.

**Notices**

- Met: `nb4mabxc9`, `n5vtqatjy`, `nzpfq9kgn` (`slice/filings`), `n55hsd0ts` (`slice/escalation`).
- Open for the code of the three packages (the page says which is whose). The contracts have the words for them; there is no code yet to make them true. `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `npkrne1nr`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `ny5y1n583`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `n8hfsx3v3`, `n6gg5r8h0`, `ne97yxsmq`, `npaewvjgj`, `n71yx1faq`, `ncp3tfywf`, `ncvmgtagf`, `nda0r8wpa`, `ngbd0v77z`, `nkqygqs1w`, `nsmqwa96x`, `n962bj657`, `nc47n2mad`, `njp6e954h`, `nw465shyz`.
- On packages beneath or beside, which this doesn't touch and which are other jobs': `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/content`: `n344h1a9j`; `slice/determinations`: `ndts44z8h`, `nh8xqa8bv`, `nmv8bna9w`, `np71q4whx`; `slice/guides`: `nbz7kvd21`; `slice/inquiry`: `nt8wx8g3m`; `slice/public-read`: `nkj0kn8ec`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `tool/case-checker`: `nht6agymd`; `slice/case-document`: `nv96jkexf`; `slice/question-keeping`: `nhz76abt1`; `substrate/analysis`: `n6pntc9rk`, `nn4vka7ja`; `intake/sources`: `nw38hr10m`; `slice/contradiction`: `njjmwtr9r`, `nwkk2zgnv`; `slice/network`: `nhznt452y`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `slice/understanding`: `ngk368b6t`; `substrate/datasets`: `n8a1e7ft1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5ejo7mHJp7qf4ztwgAs
