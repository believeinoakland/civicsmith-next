The contract of `intake/fetch` divided on paper into four: `intake/addresses`, `intake/fetch`, `intake/member-sign-ins` and `intake/attestations`. Wave 3 of the splits. Documents only: four papers in `docs/engineering/slices/splits/contracts/`, and the page of what is owed, `docs/engineering/slices/port/owed/w3-fetch-contracts.md`. No package changes.

**What it does**

- `intake/addresses` (pure, beneath fetch): what a public address is, and the words for what a source answered. `intake/fetch`: asking a source, under its mandate and its pace. `intake/member-sign-ins`: a member's own browser and sign-ins at sources. `intake/attestations`: the timestamps and archive saves that let others verify a capture.
- The papers divide the contract on `claude/p10-capture` (#400), not the one on `main`. Each of its 204 items stands in one paper, but `ConsumerUnregistered`, which the two upper pieces each have. Fetch passes on the 20 items of `intake/addresses` for good, so no user changes for them.
- The drawing had three pieces. With all that fetch was asked to promise it measured 91,137 bytes, over the 90,000 past which a contract is cut again, so the coordinator approved a fourth.
- Sizes in bytes, as a paper and once bound to code: addresses 9,839 and 10,106; fetch 82,155 and 84,325; member-sign-ins 26,371 and 27,906; attestations 31,288 and 32,684. Fetch needs two checkers. After the mends below, the bound sizes are the measured ones plus the bytes added in comments.

**What the papers newly promise**

- Fetch: a mandate is told whether a page is to be read or captured (`FetchPurpose`), and may say why it refuses an address (`whyNot`, `NotCoveredWhy`). The slot that member-sign-ins fills (`registerMemberPlaces`), and what the two pieces above need: `loginDirected`, `signInOversight`, `askAttestor`, `keepIndexRows`, `forgetIndexRows`, `namesAddress`, `cutFetchedAddress`.
- Member-sign-ins: the op `ownBrowserName`, for `ui/intake`; `forgetMemberSignIns` opens its own transaction and arms the alarm.
- Attestations: the op `captureAttestations`, for `ui/document`; `cutAddress` is here, as the one door.

**How it was checked**

A script places the items and shows where each stands. The four papers type-check together, with the paper of `kernel/members`. The checker's only two errors are in the sources of `fleet/browser` and `found/jurisdictions`; they are put down to the settings of the scratch copy and were not looked into. A blind check had seven findings, all real. Six are mended; the seventh, that the plan of the splits still gives three pieces, is answered by the exact corrections in the page. The mends were not checked blind a second time. No test ran, since no code changed.

**Contract changes, and who must act**

None on `main`: the papers are documents, and the dry run of the contract notices raises none. When the code lands, these act, each as the page says under "Owed by others" and "Owes": `intake/capture`, `slice/docket`, `slice/network`, `slice/assistant`, `app/plane`, `edge/words`, `ui/intake`, `ui/document`, and the test worlds of seventeen packages, of `slice/network` and of `tools/world`. The code of `kernel/members` lands before that of `intake/member-sign-ins`.

**Decisions, for a §6 item** (number to be given)

> **`intake/fetch` is divided into four, and an address is covered to be read more widely than to be captured** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). `intake/addresses` stands beneath fetch, which passes its items on for good. A run covers an address its owner found word for word; one that its member showed it is covered to be read and never captured; one the assistant composed is covered for neither. A purpose left out means a capture, the stricter. Why an address is refused is told only in the run's own call, so that no team-wide state says that a confidential document holds it. A redirect is covered while the run is open, unless only a confidential document shows it. A browser drawn before its member's latest deactivation is used for nothing from that moment. *Reading of `pv4be6`:* an address asked is taken out of the attempts only when a paid or account-gated result's address is cut, and then for everyone; expunging a document doesn't reach it. *Tradeoff:* a capture that the scheduler makes later says only that the address isn't covered; each signed-in fetch costs one comparison more; and seventeen packages' test worlds must start two more pieces.

Smaller ones: `ownBrowserName` is authored and no look, since the first asking draws the name. Fetch's part of the cut has another name than the door, so a caller of the old one fails to compile. The code lands with `addresses` first, then `attestations`, `member-sign-ins` and `fetch`, since fetch can't lose an item before the piece above holds it.

**Left open**

- `ORDER.md`, `README.md` and `fetch.md` of the splits still give three pieces. The coordinator corrects them before the first piece of this family starts; the exact changes are in the page.
- The canon's words are in the page and not folded: a new entry for `intake/addresses`, and changes to `1hxbsq`, `ybn987`, `41cj6g` and `g5ypmw`.
- Row 32 of `faults-now.md` (`kernel/provenance`) stays with the unit that moves fetch's code.

**Known faults**

None known in the papers. This pull request closes no notice.

No question for Bob.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
