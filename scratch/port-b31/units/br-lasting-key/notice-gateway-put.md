An update of a copy may lose what a team set at its own AI gateway. Read in the code and in Cloudflare's reference on 31 December 2026; nothing was run and no account was asked.

The code: `putGateways` (src/put/gateways.ts) sets a gateway that is otherwise than the release says by `PUT .../ai-gateway/gateways/{id}`, with the release's settings and three that are restated as they stand (`RESTATED`). What else the gateway holds is left out of the request.

Cloudflare's reference of that request (https://developers.cloudflare.com/api/ai-gateway/gateways/methods/update/) says only of `store_id` that leaving it out keeps it, and its guide (https://developers.cloudflare.com/ai-gateway/configuration/authentication/) the same of `authentication`. Of the rest it says nothing: `spend_limits`, `guardrails`, `dlp`, `otel`, `logpush`, `retry_*`, `rate_limiting_technique`, `log_management*`, `byok_only`, `zdr`, `workers_ai_billing_mode`, `multiprovider_enabled`. A PUT may put each back to its default.

What it breaks: a team that set a limit on spending or a guardrail there may lose it at an update, untold. It happens only where one of the release's own settings differs at the gateway.

To mend: restate every setting that the update takes as it was read, and then the release's over them, as `giveStore` of fleet/keyholder (src/gateway.ts, branch claude/br-lasting-key) does.
