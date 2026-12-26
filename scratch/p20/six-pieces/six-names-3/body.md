The names job of `slice/plans` (`docs/engineering/slices/port/owed/six-plans-contracts.md`, "In what order", 1). No code: every item of the two contracts is declared and none is bound.

**What it does**

- `slice/plans`: its paper is its contract. 87,733 bytes, reckoned at 89,984 bound to its code, 16 under the size at which a package is cut again.
- `slice/plan-replies`: a new package with a contract alone, above it: what is proposed for a plan, the runs a reply starts, a plan's line of time and what stands beside its legal options. 29,598 bytes.
- `slice/assistant`: `ReplyRuns` comes from `slice/plan-replies`, whose `start` is given the request with what it asks. Three comments name the right package. Its own paper takes its place with its code.
- The test of types of `slice/plans` is divided between the two.
- `edge/words`: `slice/plan-replies` among the packages it is tested with, as its own test asks.

**How it was checked**

- Every item of another package that the two contracts import or name was looked up as it stands on `main` or under this branch and compared by script with what it said when the papers were written, 186 with what the page counts on. All are there; twelve read otherwise, six of them for their code alone, and none contradicts the papers.
- `pnpm typecheck` passed whole, the tests of types among it. An import that nothing used was then taken out of `slice/plan-replies`, and that package and `slice/assistant` were type-checked again.
- `pnpm check packages/edge/words` passed, since codes in contracts changed. Biome and the key lists are clean.

**Contract changes, and who must act:** none must. What moved is used by `slice/assistant` alone, brought into step here; `slice/plan-replies` is new; no contract imports `slice/assistant`. `docs/engineering/slices/port/owed/six-names-3.md` has the statement, and `canon merged --dry-run` raises no notice.

**Technical decisions, as the text of a harvest map §6 item**

> **`slice/plan-replies` is a package above `slice/plans`, and the assistant takes the runs at a reply from it** (26 December 2026, decided by the session that built it, under Bob's delegation, items 208 and 243; readings, and none of it Bob's words). The two contracts drawn by item 692, whose cut Bob agreed to (item 766 (e)), stand in their packages, with no code yet. (1) A member's reason for expunging, in `expungeFromPlan` and `expungeOptionProposal`, is refused as `text_malformed` where it begins with a web address, since nothing could cut it later (`pv4be6`; items 769 (e) and 790). Every other text a member writes in the two goes by those acts, and is taken as it is. *Tradeoff:* a word before the link. (2) When a phase starts stands as Bob answered (item 718, `ztvdcy`): by what happens, with no act that starts one. (3) `slice/plans` stands 16 bytes under the size at which a package is cut again, by reckoning, so the words of (1) were made up for by fewer in the same comment, and nothing is added to it without as much taken out. *Tradeoff:* a promise that has to be added brings a cut first. (4) `edge/words` names `slice/plan-replies` among what it is tested with, and gets its words with its code. *Tradeoff:* none of its codes is worded until then.

**Left open**

- The code of the two packages, `slice/plans` first.
- The comments of `ReplyFollower` and `registerReplyFollower` in `slice/action-dates` still name `slice/plans`. No type is wrong. This branch doesn't open that package; the notice `nzg03wq9j` holds it for its code.
- No question for Bob.

**Known faults:** none in the two contracts. The comment just named is one that this cut brings in `slice/action-dates`, and has its notice. The flaws noticed before are listed next.

**Notices**

- Met: `ny1ws3e3g` (`slice/assistant`), `nvbf86gk6` (`slice/plans`).
- Open for the code of the two packages (the page says which is whose). The contracts have the words for them; there is no code yet to make them true. `nemag8xpe`, `n4tscx3jk`, `np8r8egk5`, `nxm14zc0f`, `n2t9pdhcp`, `ntyfccyqs`, `n81m164bb`, `n8r7adkta`, `nvj42kkrp`, `nkg5p4ppm`; and `n4y7ew6m4`, which is `slice/plan-replies`'.
- On `slice/assistant`, for its own paper and code, which this doesn't touch: `nkvnce66w`, `nc8yv90eh`, `ndqvncn7g`, `n62nveayj`, `n6ymnv4nf`, `nzmj9vjs0`, `nny38n1pz`, `n6pdrxsvh`, `ntgwkbxrk`, `nrrhvfa0r`, `ntjhppxat`, `nxt23dkpr`, `n9em5y4f9`.
- On packages beneath or beside, which this doesn't touch and which are other jobs': `slice/action-dates`: `nzg03wq9j`; `slice/case-facts`: `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd`; `slice/determinations`: `ndts44z8h`, `np71q4whx`; `slice/escalation`: `ncp3tfywf`, `ngbd0v77z`; `slice/filings`: `nycr84pmv`, `nn26qb5gn`, `nd769mwqm`, `n4n4mt5xs`, `nb42zqkk4`, `nhhkz177h`, `n04wdshqh`, `nt6ptzn01`, `n0eydwcsg`, `ntgfk1rjj`; `slice/guides`: `nbz7kvd21`; `slice/inquiry`: `nt8wx8g3m`; `slice/question-keeping`: `nhz76abt1`; `slice/public-read`: `nkj0kn8ec`; `tool/case-checker`: `nht6agymd`; `slice/case-judging`: `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj`; `slice/case-document`: `nv96jkexf`; `intake/sources`: `nw38hr10m`; `slice/understanding`: `ngk368b6t`; `slice/content`: `n344h1a9j`; `slice/contradiction`: `njjmwtr9r`, `nwkk2zgnv`; `slice/docket`: `nc2c5ew9c`, `nw64wzkr0`, `ng4vytzhb`, `ne7b6y98g`, `nmkxs8sep`, `nwmx1y059`, `nftkqxdkn`; `slice/network`: `nhznt452y`; `slice/publication`: `nh4r66rgp`, `nn0bvdwv0`; `slice/registers`: `n5xgxk5p4`, `new10q472`, `nrn5g6s3d`, `n2363re3q`, `nz270fskv`, `n1h7danhm`, `nxtynbw0y`, `ndq3mkvfv`, `nkd028mj3`, `ns51gq5c6`, `ncfd20abg`, `nae866m3v`; `substrate/analysis`: `n6pntc9rk`, `nn4vka7ja`; `substrate/datasets`: `n8a1e7ft1`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
