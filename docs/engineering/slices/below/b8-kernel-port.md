# The kernel's rows of what levels 4 and 5 ask

Branch `claude/s-b8-kernel`: every row of `../contracts/integration-contracts-l45.md`, first and second stage, that names the kernel, but `kernel/provenance`'s. Nothing pushed, no fold.

## Made
- **`kernel/ops`, `kernel/credentials`** (`xrdpye`, `ync1qf`, `1y40v2`): a context for one member who is away. `awayCredentials` makes an object no request can carry; `admitPackageCaller` turns it into a context marked `away`, with that member's sight as it stands. Ops refuses it every op, looks included, and offers it none; the record throws on a write under it; `kernel/work` starts no run for it.
- **`kernel/authority`**: `activeProjectReader`; `ownMatterReader` (`wg6fqw`), on the judgment `rescueProject` already used; the words of `WatchPause`. `positionReader` answers a member away.
- **`kernel/record`**: a passage reader may answer `NotCitable`: `not_citable_yet`, or `observation_withdrawn`. `readPassage` refuses it. `cascade` takes a bundle the caller sees in another team-wide scope.
- **`kernel/store`**: derived files lie in a space for each package that makes some (`openFiles`, `fileKey`, `fileKeeperOf`).
- **`kernel/grammar`** (item 318 (a)): `frontMatterCarries`. **The ids:** nothing to change. The grammar takes any prefix, and each owner declares its own; `slice/operations` and `slice/following` already do. None of the five prefixes is taken.
- **Comments:** credentials' `QuestionCheck`; `kernel/dimension` says a slice may declare rows to a search (`m3hdz1`).

## Tests
Each changed package once, all passing: grammar 63, store 159, ops 75, authority 118, credentials 132, record 191, dimension 60, work 48. Biome is clean. The whole tree type-checks (72 of 72), with work's change made after and checked alone.
- **Old tests:** one behaviour is about these rows, that a standing question runs under its author's sight at that moment (`answers/standing`, `standingfind`). Kept, as authority's case of a member away. The rest of those files is the standing question itself, for the package that keeps it. "Never joined by another" was ported with the rescue.
- **Added 11:** grammar 1, ops 2, authority 3, credentials 1, record 3, store 1. Extended: store's two of file keys, and work's of who starts a run. No assertion was weakened.

## Contract changes and their users
| Item | Change | Users |
|---|---|---|
| ops `CallContext`, `ResolvedCaller` | `away`; optional on the second | whoever takes a context; nothing to change to compile |
| ops `SessionRequired`, `RefusedWhy` | words | none |
| credentials `AwayCredential`, `AwayCredentials`, `awayCredentials` | new | the package that keeps standing questions |
| authority `ActiveProjectReader`, `OwnMatterReader` and their makers | new | `slice/operations`; `slice/inquiry`, whose own type has the same shape |
| record `PassageReader` | may answer `NotCitable` | `slice/content` |
| record `readPassage`, `DocumentNotInUse` | `heldFor` may be one of the two new words | analysis, contracts, money, norms, obligations, organisations, ties, time, bias |
| record `cascade` | takes more sources | `slice/inquiry` |
| store `openFiles`, `fileKey` | **not additive:** `derived` needs the package | no code yet; `intake/capture`, `intake/file-safety`, `slice/content` when built |
| store `fileKeeperOf`; grammar `frontMatterCarries` | new | the same three; `slice/inquiry` |

## What others must do
- **The composition root:** open the derived files once for each package; give `awayCredentials` to the keeper of standing questions alone; bind the package in file safety's `keyOf`.
- **`intake/capture`, `intake/file-safety`, `slice/content`:** their comments speak of one derived store. At startup each may check `fileKeeperOf`.
- **`slice/content`:** `passageReader` answers `NotCitable`; its comment still says a document not read is undetermined.
- **`substrate/analysis`:** `judgePassage` asks again why a document is held, through `heldAndVisible`, and so loses the new words. It should pass on `heldFor` as answered.
- **`slice/find`:** `not_for_a_member` is for a context with neither a session nor `away`.
- **The coordinator:** `a7ncz0` could name standing intent (watches, named requests, sweeps, follows) among the opaque ids. `../BELOW.md` was left as it was.

## Notices, ready to close with this branch
Authority `n472pcbkz`, `n5kbb27x2`, `n5x1v553s`, `nf6x596ck`; credentials `navgbwebr`, `nekmbm6a2`, `nkpxvqtza`, `ns2yxry16`, `nthfhdd7f`; record `n5ytsdy0r`, `npgzwcef0`, `nrygpzp4b`, `nv860efzf`; store `n7031zdk1`, `nvtqc6pts`: read, already met by the code merged with them. Dimension `nr8cvsqf4`: the comments above. **Left open:** credentials `nwdqaaj8p` (`1yvbjm`), whose every site is in the sealed secrets.

## Decisions, each with its cost
1. **A space for each package, not a removal that asks all** (`kernel/store`). *Cost:* the same bytes made by two packages are stored twice, and expunging removes each copy apart. Asking all needs a registry in the store, and an unready or failed answer would keep files forever or remove one still named.
2. **A member away is marked on the interface's class, not given a class of its own.** Reads then answer as for that member, with no change in the packages that ask the class. *Cost:* code outside an op that takes a member's act by class alone, with no session asked, would take this context: `keepSecret` and `expungeDocument` are such. Only the keeper of standing questions holds one, and it depends on neither. A class of its own would also have needed an edit to the sealed secrets, which lists every class.
3. **"Not citable yet" and "withdrawn" are refused as `document_not_in_use`, with the word in `heldFor`.** Nine packages then refuse such a citation at once and say why. *Cost:* the code's name is wider than file safety, so the screen's words must go by `heldFor` first. A code of its own would have broken all nine, norms included, which this branch may not edit.
4. **A reason the record does not know is read as not citable yet,** never as undetermined. *Cost:* a fault in the reader refuses citations until mended.
5. **For an id that names no project,** `activeProjectReader` answers no and `ownMatterReader` yes: work stops, and nothing opens to the team. *Cost:* a wrong id is not told apart.
6. **A cascade is kept in the feed of the scope that set it off,** not of its source. *Cost:* one withdrawal may stand in two feeds.
7. **`frontMatterCarries` also refuses half of a surrogate pair,** which writing does not. *Cost:* none a member meets.

## Questions
None, for Bob or technical.

## Fixes
After `b8-kernel-verify.md`. Record 193 and work 49 tests pass, run once; ops changed in a comment alone and was not run again. Biome is clean on the three.

- **V1, fixed.** `cascade` refuses every source, as `bundle_unknown`, through a hold on a project the caller does not see. That now includes a row of the hold's own package's kind, which was let through before this branch too: the flag would still be written in the hidden project and its id answered (`yw3b6b`). New test.
- **V2, fixed in the contract.** The record cannot tell an event repeated from a later one of the same cause and source, which must flag again (`a7tmjt`; an old test holds it to that). So `cascade` now says that each call is a new event, that an event some feed holds is replayed and never set off again, and that one no feed holds is set off once, in the transaction that marks it done. A new test holds both sides. A guard in code would need the event's own key as an argument: not made, no caller needing it yet.
- **V3, real, not fixed here.** The four functions are in the sealed secrets, which another worker holds: listed below. `CallContext` no longer promises more than is enforced: it says that a package which keeps, changes or destroys something for a call must itself refuse one that is `away`.
- **V4, fixed.** `askForWork` under such a context throws, as the record does, and reaches no route. It is the asking package's defect, so no code was added to the answer. New test.
- **V5, real, not fixed here.** Checked by reading; `kernel/provenance` is held by others: listed below.
- **V6, fixed.** The comment is reworded.

**Contract changes**

| Item | Change | Why | Users |
|---|---|---|---|
| record `cascade` | words; refuses more, with the code it had | V1, V2 | `substrate/time` calls it; `slice/content` and `slice/inquiry` describe it |
| work `askForWork` | words; throws for a member away | V4 | `slice/bias` |
| work `RunNotMembers` | words | V6 | none |
| ops `CallContext` | words | V3, V5 | whoever takes a context; no type changed |

**What others must do**
- **Whoever holds the sealed secrets** (`kernel/credentials/src/sealed.ts`): `keepSecret`, `openSecret`, `replaceSecret` and `destroySecret` refuse, or throw for, a context that is `away`.
- **Whoever holds `kernel/provenance`:** the same in `broughtInBy` (`register.ts`), `ownAct` and the `own_browser` case (`chain.ts`), and `expungeDocument` (`expunge.ts`).
- **`substrate/ties`,** found while checking V5: its acts (`asserting.ts`, `evidenced.ts`, `themes.ts`, `rules.ts`, `derive.ts`) ask `ctx.class !== "interface"` and no session, where the other substrate packages ask both, and write to its own store. They must ask for the session.
- **`slice/inquiry`:** `inquiry-cascades` sets off a cascade for an edition only while no feed holds that event, and marks it done in the same transaction. Should `slice/publication` come to set one off itself, inquiry only replays it.
