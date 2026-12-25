The contracts, on paper, of the three pieces that `slice/ai-accounts` is divided into, and of what `fleet/keyholder` newly promises. Wave 3 of the splits. Documents only: four papers in `docs/engineering/slices/splits/contracts/`, and the page of what is owed, `docs/engineering/slices/port/owed/w3-ai-contracts.md`. No package changes.

**What it does**

- `slice/ai-catalog`: which AIs there are and may be used, the checks, and the AIs a team adds itself with their tests. `slice/ai-accounts`: whose accounts there are, how each is connected, lent and ordered. `slice/ai-use`: what calls use and cost, the limits, and the choosing of an account for a call.
- Each of the 262 items of today's contract of `slice/ai-accounts` stands in exactly one paper, and all 66 of the keyholder's stand in its own. Most are word for word; those that changed are listed below.
- Civicsmith itself tells the team's gateway of an AI that an administrator adds (item 534, `x25wvn`): `tellGateway` and `forgetAtGateway` of the keyholder, and `AtGateway` in the catalog.
- Connecting an account declares `asksPassword`, so the door asks for the password and it leaves the arguments (`7gsw18`).
- Sizes in bytes, as a paper and once bound to code: catalog 75,392 and 76,313; accounts 81,491 and 82,749; use 50,911 and 51,296; keyholder 47,007 and 47,490. The catalog and the accounts each need two checkers.

**How it was checked**

A script places the items and shows that each stands once. The type checker finds no error in the four papers; only comments changed after that. A blind check had nine findings, all real: eight are mended in the papers, and the ninth is a flaw of `kernel/ops`, raised as a notice (below). The mends were not checked blind a second time. No test ran, since no code changed. Nothing was tried at Cloudflare with a real key.

**Contract changes, and who must act**

None on `main`: the papers are documents, and the dry run of the contract notices raises none. When the code lands, `app/plane`, `edge/words` and the test of `slice/restore` act; what each does is in the page. What changes then:

- Accounts and use: `AiAccountsReach`, `AiAccountsStart` and `startAiAccounts` are divided; `keepAwayReader` and `accountsForWork` take their own piece's root; `connectAccount`, `reconnectAccount`, `beginSignIn` and `ConnectCode` leave the password to the door; `AiChange`, `ChangesAfter` and `aiChanges` join the changes of two packages.
- The catalog: `OwnAi`, `saveOwnAi`, `removeOwnAi`, `ListedPlan`, `Recipient`; and `AiAttention` in accounts.
- The keyholder: `KeyDoor` (item 535), `Keyholder` (two methods), `WorkerConfiguration`.
- Fourteen more items change only in naming the package that now holds what they speak of.

**Decisions, for a §6 item** (number to be given)

> **An AI that a team adds is told to its gateway under a name of its own, and taken away there only once its keys are out and no ask can still arrive** (25 December 2026, decided by the sessions that built it, under Bob's delegation, items 208 and 243; readings marked, and none of it Bob's words). The catalog draws a random name for each such AI; by that name alone the keyholder knows what Civicsmith made. On removal the gateway's entry goes once the accounts' keys are out (`keysGone`) and no ask to tell of it, made in the last five minutes, is out or unanswered. If the keys aren't out a day after the removal, the entry is left, and administrators are told once what to delete by hand. A name an administrator types isn't checked, since without the permission nothing can read it. *Readings of `x25wvn`, by which the lasting permission is used only as an AI is added or removed:* an AI that waits for a typed name isn't told again if the team grants the permission later; and whether an AI takes a pasted key is settled as it is added. *Tradeoff:* a team that grants the permission later types the name or adds the AI again; an AI whose host begins to ask for a key is added and tested again; two AIs at one host take two entries; and an entry that is left isn't tried again.

Smaller ones: `startTest` keeps its password argument, since it promises to refuse an AI without stated prices before the password is asked for. `answerExploring` and `NothingAsked` went to `slice/ai-use`, `CallCredential` and `OpenedSignIn` to `slice/ai-accounts`, unlike the drawing's list, each to where what it answers is kept. `aiChanges` goes by instant, then package, then order of writing.

**Left open**

- Not known from Cloudflare's pages: with what status it refuses a token that lacks the permission; whether `base_url` comes back as sent; whether two entries may share one; how many an account may have; what becomes of a key stored for a deleted provider. The page tells the keyholder's builder where each matters.
- Notices that the papers answer, open until the code lands: `nn00y8wa1` (catalog), `ne2r2j8zp` and `nnd1cd54m` (accounts), `nb9m3nd98` (use), `n98h2nca2` and `nzwaqfq47` (keyholder). This pull request closes none.
- The canon's words for `41ck40`, `yq0xme` and `kafe1f` are in the page, and are folded as the pieces land.

**Known faults**

None in the papers. One outside them, raised as notice `nh3xcx104`: the comment of `OpSpec` in `kernel/ops` leaves connecting an AI account out of the acts that ask for the password. It is true of the code on `main` until connecting declares `asksPassword`, so it is mended with the code of `slice/ai-accounts`.

No question for Bob: the two points that might have been one follow from `x25wvn`, as the readings above say.

🤖 Generated with [Claude Code](https://claude.com/claude-code)

https://claude.ai/code/session_01RAN5emDHMLoJeBT5yxNYfq
