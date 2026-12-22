# `intake/fetch`: the port

22 December 2026, branch `claude/s-fetch`. Every item of the contract is bound. The package type-checks, Biome is clean, and its tests pass. The four packages whose contracts import it type-check. After that run one unused constant was removed from `hand-over.ts`; the package was type-checked again and not tested again.

**Not tried against the real thing:** no live archive, timestamp authority, Google Drive or browser was asked. The browser's driver is ported from the old one, which ran, and tested against a stand-in of the binding. The first installed copy should try one page, one Drive link, one archive fallback and one timestamp.

## Tests
- **Now 156:** 144 cases in workerd over the real store, ops, authority, credentials, record, provenance and scheduler, and 12 in Node. The network, the browser and the authorities are stand-ins; waits run on a clock of the cases' own, so none depends on load.
- **Kept, by behaviour (about 105 of the old 222, triaged by title, so an estimate):** the governor, Drive, Memento and the index, the browser's driver, logins, timestamps and archive saves, the team's key. The old acquisition tests of redirects and the fallback were read and written afresh.
- **Dropped (about 115):** sentences and wording, routes and field declarations, refusal numbers, the Worker's adapter, one instance per storage, hop texts (provenance builds them), the render record's block (capture's), project scope, administrators' sight and the user-agent kind of login.
- Every refusal code has a case but two: `fetchPart`'s address codes, which the fence keeps from arising, and `op_not_owned`, which is ops' own.

## Contract changes
No code uses these items yet, and no other contract names them.

| Item | Change | Reason | Users to tell |
|---|---|---|---|
| `oweAttestations` | takes the call's context | which route an arrival came by is provenance's to say, and it asks for a context | `intake/capture` |
| `armAttestations` | new | the alarm can be armed only after the commit (`9pt351`) | `intake/capture` |
| `openVisit` | takes the page's earlier visit; may refuse `visit_over` | without it, parts taken up later for an archived page would be asked of the publisher (`hq1y65`) | `intake/capture` |
| `archiveFolder` | new | item 322 (d) gives fetch the addresses beside a held document (`0jk819`) | `intake/capture` |
| `cutAddress` | new | item 322 (h): a paid result's address loses its query wherever it is kept (`pv4be6`) | `intake/capture` |
| `forgetDocument` | new, in the shape of `DocumentForgetter` | a document's timestamps, saves and receipts outlived its expunging, and are exported (`2tmbhk`) | `intake/capture`; the composition root names fetch in `CaptureStart.forgetters` |
| `FETCH_READINGS` | new | `slice/export` needs one from each package whose rows travel | the composition root |
| `archiveRows` (promise) | read from the archive's index of captures, not from Memento's list | only the index states the status and digest `cevn43` asks for. Copies are still read by Memento, and its gate stands in when the index does not answer | none |
| `FetchBounds.mostBytes` (promise) | bounds the whole document, what was taken up before included | it could be read two ways | `intake/capture` |
| `FETCH_PACKAGE` (promise) | the team's public keys are exempt from purge too | what was signed must stay checkable | none |

**Notices:** none was open on `1hxbsq`. Every citation has its entry's present title.

## Decisions, with tradeoffs
1. **Two allowances on a host with a service:** one for all requests and one for documents. *Cost:* two rows for a host. Without a service they are the same.
2. **The index is asked first, then the gate.** *Cost:* one large answer, against trying copies that turn out to be errors.
3. **A time read in the index is never read again,** as `d06ah1` says. *Cost:* a copy the archive lists late, for a time already read, is missed; the next copy is found.
4. **A copy is tried up to four times back,** other routes up to five. *Cost:* an older usable copy may be missed.
5. **A body that breaks off or passes its bound adds a second attempt** after `served`. *Cost:* a reader of the feed must take the later one.
6. **A cut address also drops an archive's copy and a signed receipt that name it.** *Cost:* that capture loses its co-attestation.
7. **A timestamp is asked before the archive save of the same capture,** ten askings a run.
8. **A member's own failed asking is not retried by itself;** one held by our pace is.
9. **A browser that gives no session now answers `render_waits`, a minute on;** one that stops answering is `source_failed`, `no_answer`.
10. **A signed-in answer's address headers are left out** (`location`, `link` and the like), since they may hold a session's key.
11. **A visit is known for thirty days,** so an interrupted page can be taken up again.
12. **All tables but the setting's history are mutable,** so that `forgetDocument` can reach them. *Cost:* the store does not itself guard them as append-only.

## What a member meets that the canon does not state
Beside the limits in `fetch.md`: a login's statement of charge holds 2,000 characters; a name with a colon cannot be used in one (the web's sign-in ends the name there).

## What waits on Bob, and where to change it
- **`http` addresses** (level 0, question 5): `readPublicAddress` in `src/address.ts`.
- **A browser tool of Civicsmith's own** (question 2): nothing; `takeHandOver` takes its means already.

## Questions (technical; the recommendation is followed)
1. `f79d4s`: an archived page of an old `http` site names its parts by `http` addresses, and the fence refuses them all, though the archive would serve them over `https`. *Recommend:* let `intake/capture` plan an archived page with a fence that reads an `http` address as its `https` one. *Cost:* one more item here, `fenceOf` for an archived page. Until then such a page keeps its text and loses its pictures.
2. `d06ah1`: should a stretch of the index be read again once, some weeks on, for copies listed late? *Recommend* no.

## Left for other packages
- **`intake/capture`:** call `armAttestations` after its commit; give `fetchPart` its plan and `openVisit` the page's visit; keep the visit beside an unfinished page.
- **The composition root:** a network that follows no redirect, adds no browser header and undoes compression; `forgetDocument`, `FETCH_READINGS`, the signing key (PKCS #8, base64 or PEM).
