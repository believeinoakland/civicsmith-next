A pasted AI key is never put in Cloudflare's store: the one request the keyholder makes doesn't store it. Read in the code and in Cloudflare's reference on 31 December 2026; nothing was run and no account was asked.

The code: `giveToStore` (src/key-store.ts) sends `{ alias, provider_slug, default_config, secret }` to `POST .../ai-gateway/gateways/{gateway}/provider_configs`, and takes a success for the key being stored.

Cloudflare's reference of that request (https://developers.cloudflare.com/api/ai-gateway/gateways/providers/methods/create/): "The key must already be a secret in the Secrets Store configured on the gateway"; and of `secret`: "This request does not store the key: create the secret first, under the name the response's `secret_name` gives. The request fails if the secret's value differs." The guide says the same (https://developers.cloudflare.com/ai-gateway/configuration/bring-your-own-keys/, "API").

What it breaks: `beginKey` promises that the key is kept at its place. By that page every pasted key would be refused, and the member told `store-refused`. The stand-in in test/workers/keys.cases.ts stores the key itself, so the cases pass.

To mend: read the gateway first (its `store_id`, `secret_name_format` and `secret_name_prefix`); give it the account's store where it has none; create the secret by the gateway's naming, for the service `ai_gateway` alone; then the provider's key without `secret`; and take the secret away again if that fails. The stand-in is made to refuse as the page says. It goes with the unit for item 1301.
