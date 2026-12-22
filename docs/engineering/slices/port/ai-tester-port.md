# `fleet/ai-tester`: the program that runs the first test gate

22 December 2026, branch `claude/s-ai-tester`. The package did not exist on any branch, so its contract is written here too, from `6444ny`, `zt33tv` and `9wk9w4`. It type-checks, its tests pass and Biome is clean. **No real AI was asked, no image was built, no container of the platform's was started, and nothing is deployed.**

## What was done

One program for both uses. A team starts it on its own unlisted AI: it draws a set of its own, asks it, scores it with the gate, and seals the results. Civicsmith starts the same program on its own account for a listed AI (`OwnRun`: the secret of the set in use, the names the AI answers under, the adapter's settings). This gives gap B6 of `contract-gaps.md` a program; it still needs an account, money and someone to deploy it.

- **The Worker** judges a request, gives each test a container of its own, lets that container reach the AI's host and Civicsmith's service alone, and keeps the last thing it said.
- **The container** makes the askings, four at a time, through one of three adapters: OpenAI's Responses form, the chat completions form, and Anthropic's Messages form.
- **The ceiling** holds before each call, at the most the call can cost.
- **`sealed`** is a standard JWE of exactly `holds`. It was opened once by hand with an independent library (`jwcrypto`), and each run opens it with a decoder written apart from the sealer.

**Tests.** The old repository's main has no test of an AI at all. Of its model caller's 33 tests (`agent-model`), 5 carried over in substance, rewritten to this contract: the key's own header and address alone, a secret echoed by the provider, usage never stated as zero, the most a call can cost, a refusal and a bad body told apart. 28 dropped (the sign-in runner, one provider's prompts, tools and prices). Of `agent-runner`'s container tests, 1 carried over (the hosts it may reach); the rest test one provider's program. New suite: 72 tests in Node, two of them on the image's own program, and 4 cases in workerd.

**Notices taken:** none were open on this package. **Contract changes elsewhere:** none made.

## Not proved without a live account or platform

1. The way out: that a container with no internet reaches an allowed `https` host through the Worker, on a port other than 443 too, and that the image trusts the platform's certificate.
2. Each adapter against its provider. They follow the providers' documented forms.
3. That a test of hours outlives the platform's moves. A container lost loses the test, since the key is nowhere else.

## What `slice/ai-accounts` must change (`claude/s-ai-routes`)

| Item | Change | Why |
|---|---|---|
| `TestFound.parts`, `PartResult` | The gate's own type | Already planned; a part may be `not_rated` |
| `TestFound.sealed` | May be `null`, with `unsealed` | No key to seal to exists yet, and a run without a challenge can't count |
| `AiTester.start` | Four more codes: `adapter_unknown`, `address_refused`, `prices_unstated`, `test_malformed` | A person must be told which |
| `AiTester.read` | A fourth state, `unreachable`; `failed` carries `because` and `spent` | `readTest` takes `null` for a lost test and would fail one still running |
| `AiTester.stop` | Answers whether the tester was reached | A test not stopped goes on spending, to its ceiling |
| `startTest` | Refuse without prices, before the password | See the first question for Bob |
| `OWN_AI_TEST` | Keep `sealed` and `holds` outside the row, or in pieces | One row holds 2 MB. A stand-in's full test holds 0.4 MB; a wordy AI's could pass 2 MB |
| `sendTestResults` | Takes whether to name the team, before the test (`TestAsked.team`) | The results are sealed as the test ends, so a name can't be added later |

Every package that uses this contract: none yet. `slice/ai-accounts` can't import it into `AiTester` until it takes the gate's types; the two shapes are otherwise alike.

## What others must do

- **Coordinator:** `sppjdb` says "for one run an administrator starts" and `6444ny` "in which a team tests an AI that is not listed"; both need Civicsmith's own runs added.
- **`dist/ai-list`:** nothing. The opener of results needs `RESULTS_KEY`'s private half, and `TestResults` for its shape.
- **`fleet/agent`:** owns the adapters once written (`CLAUDE.md`).
- **`app/plane`:** binds the tester and fills `reach.tester` with `aiTester(binding)`.

## Decisions (technical)

| Decision | Tradeoff |
|---|---|
| The three adapters live here for now | They may move to `fleet/agent`; without them no first measuring run is possible |
| Sealed as a JWE (X25519, AES-256-GCM, deflated) | Any JOSE library opens it. It proves that nobody changed it since, not that a team's container was untouched: the team controls its account, and Bob's words are "can't (easily)" |
| `RESULTS_KEY` is configuration, and with none a test runs unsealed | A team sees its result before Bob makes the key; it can't send that one later |
| A test without a challenge from the service still runs | The service being down never stops a team; that result can't be sent |
| Each call is weighed with a byte as a token, a picture as 30,000, and all it may write | A test stops a little early near its ceiling, against ever passing it |
| A call broken off counts as if charged the most | The same |
| Four askings at once; eight tries over about three minutes; four unreached in a row end the test; a day at most | Slower than a provider would allow, against tripping its limits |
| An asking not reached is made once more at its part's end | A few more calls, against a whole part left unrated |
| A part whose request the provider refuses as malformed is left out, "not tested" | An AI with no tools or pictures is not failed for it; one odd refusal also drops a part |
| An answer is cut at 20,000 characters | Longer than any item asks for; it keeps results a size that can be sent |
| The key goes only to the address given, by `https` and a name, and no redirect is followed | An AI at a bare number can't be tested |
| What a test found is kept 30 days in the tester | It is the main program's to keep |

## Questions

1. **For Bob, `jg6v82`: must an administrator state prices before testing?** Without them no ceiling can be kept, so the test is refused. *Recommended and followed:* yes, and zero for an AI that costs nothing. The other way: a ceiling in tokens.
2. **For Bob, `pc2n6f`: the words of the first statement to a provider's AI.** They are in `container/run.ts` (`DISCLOSURE`), drafted here. *Recommended and followed:* as drafted, until he changes them.
3. **Technical, `mwzw51` against `6444ny`: the key passes through the main program on its way here.** `mwzw51` says Civicsmith's software never has access to a token; `6444ny` has the tester hold it for one run. *Recommended:* the tester holds it, and the browser hands it over by a route of its own, as `fleet/keyholder` takes one, built with the same change for pasted keys (`i-openai.md`, point 9). *Followed meanwhile:* `start` takes the key, as `AiTester` states.
4. **Technical, `37103q`: who opens and scores what is sent.** Still no package (integration report, question 1).
