# `w3-keyholder`: the gateway is told of a team's own AI, by `fleet/keyholder`

`contract.ts` is the paper word for word, each function bound to its code, but for one half-sentence of `WorkerConfiguration`: without the store's credential the gateway is told of no AI either. `tellGateway` and `forgetAtGateway` are in `src/own-ai.ts`; the requests to Cloudflare that they share with the store of keys are in `src/cloudflare.ts`. Nothing was tried with a real credential.

## Met

- `fleet/keyholder`: all that `w3-ai-contracts.md` says "For the builder of `fleet/keyholder`".

## Owed by others

- `slice/ai-accounts`: the stand-in for the keyholder in its tests (`fakeKeyholder`, `test/workers/routes.ts`) lacks the two new methods, so its type-check fails, and `ci` with it, until they are there: `tellGateway: neverAsked` and `forgetAtGateway: neverAsked`, beside `dropKey`. It has to go into the same pull request. This unit was given no leave to change that package.

## Owes

- `slice/ai-catalog`: `gateway-unavailable` is also the answer where Cloudflare says that a name is taken and its list doesn't show it: it is asked again, as any `gateway-unavailable` is. Where Cloudflare answers "not found" to a taking away and the name still stands, the credential has no access to it, and the answer is `gateway-not-granted`.

## Must act

- `fleet/keyholder` `Keyholder` -> `slice/ai-accounts`: give `fakeKeyholder` of `test/workers/routes.ts` the methods `tellGateway` and `forgetAtGateway`, as "Owed by others" says.
- `fleet/keyholder` * -> none: the other items promise what they did. `KeyDoor` and `WorkerConfiguration` say more exactly who tells the gateway of a listed provider and how far the credential reaches; what `dist/installer` and `dist/bundler` owe for it stands in `OWED.md` and `w3-ai-contracts.md`. `slice/ai-catalog` asks the new items when it gets its code.
