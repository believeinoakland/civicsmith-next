# `sm-b20-lasting`: the team makes the keyholder's lasting Cloudflare key

Item [1301](../../../../harvest/rulings/1301.md). An administrator makes one key to the team's own Cloudflare account and gives it to the keyholder by the keyholder's own form. By it alone the keyholder stores a pasted AI key and tells the gateway of an AI that isn't listed. What the trial installation must still show stands in [`OWED.md`](../OWED.md).

The notice `ndaa5cdqj` stays open for Bedrock, Google Cloud and Foundry.

## Must act

- `fleet/keyholder` `Keyholder`, `KeyGiveCode`, `KeyReturned` -> none: `slice/ai-accounts`, `slice/ai-catalog`, `slice/ai-use`, `edge/words`, `ui/ai` and `ui/shell` change with it. `fleet/agent`, `fleet/ai-tester` and `slice/web-search` take only acts that are as before: calls, tests, and the connection of a search service.
- `fleet/provider-programs` `ProgramFacts` -> none: its comment alone. What is new is told by its facts: Claude Code takes a key, on the row `anthropic-api` of `dist/ai-list`, and an account out of credit is told as a limit.
- `slice/ai-accounts` `KeyStore`, `ConnectCode`, `confirmKeyEntered`, `AiChange` -> none: `ui/ai` offers the new acts and says `key_store_not_set_up`, and `edge/words` has its words. `ui/entry`, `ui/home` and `ui/settings` use none of these.
- `slice/ai-accounts` `gatewayKeys`, `KeyNotFound`, `KeyStoreUnavailable` -> none: their comments alone.
- `slice/ai-catalog` `AtGateway` -> none: its comment alone.
- `dist/bundler` `InstalledValue` -> none: its comment alone. `dist/installer` changes with it.
- `ui/ai` `aiConnected`, `aiProviders`, `connectAi`, `testAi` -> none: their comments alone.
