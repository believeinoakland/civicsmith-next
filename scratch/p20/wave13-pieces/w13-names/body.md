The names job of the split of `slice/case-preparation` (wave 13; harvest map §6 items 525, 528, 529 and 678). Contracts alone: no package here has code.

**What it does**

- `slice/case-evidence` and `slice/case-checks` are packages with a contract alone, and the contract of `slice/case-preparation` is its paper. Every item is declared and none is bound. In bytes: 71,086, 87,888 and 49,750, where the one was 116,625. Nothing is passed on. The three papers leave `splits/contracts/`.
- `slice/case-signing` takes `CaseFault` and `CaseWant` from `slice/case-checks` and `ProjectUnknown` from `slice/case-evidence`; its comment on `CreditShown` names `slice/case-evidence`.
- The cases of the old test of types stand in the test of the package that has their item now.
- `edge/words`: its manifest names the two new packages, since its tests ask for every package.

**How it was checked**

- Every item of another package that the three import or name was looked up on `main`, and compared by script with what it said when the papers were written: 25 had changed text, most of them only bound to their code, and none contradicts a promise here.
- `pnpm typecheck` whole, the tests of types among it; Biome on the changed folders; `pnpm check packages/edge/words`, since codes were added; `canon package-keys --check --since origin/main`.

**Contract changes, and who must act**

None must: `slice/case-signing` alone used what moved, and it is brought into step here. Against the papers:

- Two lines of `slice/case-checks` are left out: the import of `DocketSigning`, and `docketSigning` in `CaseChecksStart`, since `slice/docket-signing` is no package yet. `claude/w13-case-checks` puts them back, and nobody calls `startCaseChecks` before that.
- Five comments say that a reason that begins with a web address is `text_malformed` (below).

**Technical decision,** for harvest map §6:

> **Where a case's own acts refuse a reason that begins with a web address** (26 December 2026, a session, under Bob's delegation, items 208 and 243; it applies items 769 (e) and 790, and nothing in it is Bob's words). A member's reason that nothing could cut later is refused as `text_malformed` where it begins with a web address (`pv4be6`). In the family that prepares a case that is why something is expunged, in `expungeFromEvidence`, `expungeMyCredit`, `expungeFromChecks` and `expungeFromPreparation`, since it stays with the tombstone; and the reason of `acknowledgeForCase` for a document that nothing confirms, since the case states it in public and a published edition doesn't change. *Reading:* the second can be expunged inside the team, and is refused all the same, because what was published can't be cut. Why a hold was ended and why a level of credit was chosen can be expunged and are published nowhere, so they are taken as they are. *Tradeoff:* a member puts a word before the link in five acts. With it: the contracts of `slice/case-evidence`, `slice/case-checks` and `slice/case-preparation` stand in their places with no item passed on, so `slice/case-signing` names three packages where it named one, and `slice/case-checks` lacks the handle of `slice/docket-signing` in its start until that package is on `main`.

**Notices**

- Closed by this: `n2vew06pb`, `ng0jzntfn`, `n6x14482q`. The comments name `slice/renditions` for `originalSeal`, `photoMarks` and `coveredText`.
- On `slice/case-preparation`, left open for the code of the three packages, which meets them: `nhg82s7ke`, `nqety7pt7`, `n457ejwd5`, `n99pzm20s`, `nrqwadcb6`, `n1psj4xka`, `npg7vb2t8`, `nq3g8n7s6`, `nf6xb9f2p`, `n7e1g96ge`, `nx91ycmhc`, `nnzwed7d9`, `njt9s1e25`, `nh7s4k1g3`, `n6538aa8d`, `nxvmjcb0z`, `n94ktr9yw`, `n6h98r47s`, `ncq1cdkmv`, `n1ns85q53`, `nd8qpwt1t`, `n87qzr6va`. The contracts already say what these ask, and the unit's page says which package each is now for.
- From the fold of this split, asking nothing of the code: `n90qcvydc`, `nbp3376gf`, `nharcm5p6`, `njfae2s9h`, `nnvay34ry`, `nvpd6wp8s`.
- On `slice/case-signing`, not touched, since this changes only where three types come from; its own contract job has them: `nczn60sdx`, `nfkf51p9g`, `n83t174zr`, `ndjefycm8`, `nnkqn7m54`, `n9wn4akjs`, `ntnnz63wk`.
- On packages that are only used here, not touched (Bob's rule on home addresses and phone numbers, item 756, each for its own package): `nk9v8h8fs`, `nkbsefffz`, `ns23mdbj0`, `nwygsmhfd` of `slice/case-facts`; `nh4r66rgp` of `slice/publication`; `n7aqs4ssz`, `n8jb54py3`, `ng7bjf55w`, `nhvjbqsyj` of `slice/case-judging`.

**Left open:** what the page [`w13-names.md`](docs/engineering/slices/port/owed/w13-names.md) lists, the two lines above among it, and comments of five other packages that name `slice/case-preparation` for what is `slice/case-checks`' now. No question is raised for Bob. No fault is known in what this changes.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emhh9YZu8pKScEPNya
