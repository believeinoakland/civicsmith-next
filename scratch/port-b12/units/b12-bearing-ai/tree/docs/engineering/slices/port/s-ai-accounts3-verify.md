# Unattended work on every plan, and keys and nine more programs: blind verification

23 December 2026, commit `171cfb00` on `claude/s-ai-accounts3`, against `origin/main`. Judged against the canon, the contracts, the standards, the task, `ARCH7-ACCOUNTS.md`, `PROVIDERS.md` and `UNATTENDED-RESULT.md`. The packages' tests were not run. Two new probes were: one of the list's reader, one of how a key reaches a program. No provider was called.

**Not wholly blind:** the builder's report was read before the code, and the pages and sources the builder had saved were used to look for where facts came from. No finding rests on the report's reasons.

4 defects, 4 gaps, 2 on the standards. V1 to V3 matter most.

**Found sound.** A plan that leaves `unattended` out, for itself or for one of its ways, is refused. Only `ruled_out` refuses work, at the choice and at each call, in the provider's words. `not_clear` refuses nothing and is off until switched on. No provider is named in `slice/ai-accounts`' code. A key goes by the keyholder's form and `curl` into a file of the program's user. It is in no argument, output or log, and the host reads neither the file nor a program's environment. It is in the environment of the program and so of whatever that starts, which is how these providers take one. No state between requests, lost promise, foreign SQL, old id or open-work mark was brought. What the adapters for Step Code, MiMo Code and Oz assume of commands, output and files agrees with those programs' saved source wherever it was looked up, but for V5.

## V1 (defect) `packages/slice/ai-accounts/src/list.ts:192`, `isSignInFor`, and `:261`, `planAt`

A later list can make this release refuse the whole list. The reader checks a plan's ways against what *this release's* catalog says a program can do. Where a program known here gains a way later (Kilo a key, Junie a sign-in), a list that says so is `list_malformed`, not one unread plan. Every copy not yet updated then keeps its old list, for all providers, and isn't told that a newer one is out (`newer_unread` is set only for an unknown format).

*Evidence.* Probe, `readAiList`: a plan with `ways: ["program_key"]` in program `kilo` gives `{ok: false, code: "list_malformed", at: "plans[0].signIn"}`; the same in `junie` with `["program"]`. A program this release has never heard of leaves out that plan alone, as it should. The two ways of the keyholder's rows were checked so before this change; the two of programs are new, since until now every program had the one way.

*Breaks.* `qwxs1r` (the latest catalog is reachable whatever the release schedule); contract, `UnreadEntry` ("it says something the release does not know").

## V2 (defect) `packages/slice/ai-accounts/src/loans.ts:30`, `isApi`

A member can't lend an API account whose key is given to a provider's program. `qbsdjh` lets a member open "an API account of their own" to any project they have joined, and excepts only a personal subscription. Here a plan of kind `pay_per_use` connected by `program_key` is `not_lendable`, and reconnecting one so ends its loans. The citation above the line, `g9d4dd`, is about subscriptions and does not carry this. The report asks it as a question and recommends "later"; the task has nothing the canon calls for put off by a session.

*Evidence.* By reading: `kind === "pay_per_use" && way !== "program" && way !== "program_key"`.

*Breaks.* `qbsdjh`; the task.

## V3 (defect) `packages/fleet/provider-programs/src/programs.ts`, rows `kimi-code` and `opencode` (`words: []`)

Kimi Code is offered without its provider's words of doubt. The provider says "Don't use Kimi Code for non-interactive automation Kimi Code subscriptions are for personal interactive use only." `PROVIDERS.md` has the plan "with nobody present: unclear", as it has Mistral's and Tabnine's, and both of those rows quote their words. `doubtfulWords` answers nothing for Kimi, so a member connects untold. OpenCode's program is of the same class in `UNATTENDED-RESULT.md` ("two meanings": "any processes that run or are activated while you are not logged into the Services"). The list's `unattended` tells it only beside the switch for unattended work, after connecting.

*Evidence.* The rows; `UNATTENDED-RESULT.md`, Moonshot and OpenCode; `test/client.test.ts` ("a plan whose provider's words leave a doubt...") fixes the providers with words at the five there were, so it would fail if they were added and says nothing while they are missing.

*Breaks.* `wrnn3d` ("Where those words leave a doubt, the plan is offered, and the member is shown them before connecting"); contract, `ProgramFacts.words` ("none where what was read of its terms leaves no doubt").

## V4 (defect) `packages/slice/ai-accounts/src/calls.ts:112`, with `src/account.ts:326`, `unattendedOf`

A step already chosen goes on, unattended, on a plan that a newer list rules out in an entry this release can't read. For a plan not in the catalog `unattendedOf` answers `not_read`, which serves. At a choice this does no harm, since an unread plan offers no AI (`planReasons`). `credential` has no such check, so a hold taken while the member was there still presents once they have gone.

*Evidence.* By reading: `stillServes` asks only `isRuledOut`; `Catalog.plan` is `null` for an unread plan; no test has one. The window is a hold's life. The answer for a missing plan was as lax before this change.

*Breaks.* Contract, `UnreadEntry` ("It serves nothing until the copy is updated"); `ListedPlan` ("`AccountsForWork` keeps to it, at the choice and at each call").

## V5 (gap) `packages/fleet/provider-programs/src/reach.ts:154`, `oz`; and `docs/engineering/slices/port/s-ai-accounts3-port.md`, "The programs"

Facts of the new programs have no recorded source. The report gives no address for any page or source file read, for the nine programs or for the four added keys, and marks three programs "read" without saying what was. `provider-programs-port.md` gave links. For Oz, `securetoken.googleapis.com` and `identitytoolkit.googleapis.com`, with their paths, are let out of a container, and neither name is in the pages or the source the builder saved, nor anywhere else in the repository.

*Evidence.* A search for both names through the repository and the builder's saved pages and sources finds `reach.ts` alone.

*Breaks.* The task ("say what was read"; no fact of a provider's program without a source); `3z91de` (no reach to any host but its provider's), as far as those two aren't shown to be needed.

## V6 (gap) `packages/slice/ai-accounts/test/workers/lending.cases.ts:87`, `:262`

No test shows what lending does with a program's key. `program_key` is in `list.test.ts` and one case of `signing-in.cases.ts` alone. The contract promises, of `lendAccount` and `reconnectAccount`, that such an account can't be lent and that its loans end; both would pass their tests with the new half of `isApi` taken out. Whichever way V2 is settled, that is what to test.

*Breaks.* `2nzkzj` (a contract's promise is what a test is for).

## V7 (gap) `docs/engineering/slices/port/s-ai-accounts3-port.md`, "Questions and what others owe"

The folds this change needs are not named. `1yvbjm` says that "a key goes to the store of the gateway that makes the calls", and `b0zwn2` that from the screen it goes "straight to Cloudflare's store". A key for a program now goes to the keyholder and is kept there. `rkzt3a` counts "two other keys" that the keyholder takes, which are now three, and `3z91de` knows only programs a member signs in to. `mwzw51` allows the thing itself.

*Breaks.* `rgtx4a` (every change leaves the package conformant); the task ("list what others owe").

## V8 (gap) `packages/slice/ai-accounts/contract.ts:443`, `ListMalformed`

The contract doesn't say that a plan naming a way twice is malformed, which `src/list.ts:260` now makes it. Whoever writes the list reads the contract; the report alone says it.

*Breaks.* `xh1y8s` (an item's doc comment, or its code's, carries its promise).

## V9 (standard) `packages/slice/ai-accounts/contract.ts:2588`, `chooseToExplore`

The comment still states the rule that was replaced: "An account whose plan's provider keeps it to the time its person is there explores nothing: `unattended_ruled_out`". The rule is now that the provider rules unattended work out.

*Breaks.* `xh1y8s`; item 376, which replaced `whilePresent`.

## V10 (standard) `packages/slice/ai-accounts/test/workers/unattended.cases.ts:29`, `:37`

Two comments tell of when the test was written: "no plan was judged to, when this was written" and "What OpenCode's terms said that day". Both will be read as facts of now.

*Breaks.* `253mer` (a comment never carries process or dates).
