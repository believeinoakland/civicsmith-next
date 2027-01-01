# br-lasting-key, reading 4: of 9adb36c7eb alone (31 December 2026)
Read in the code it stands in, against Cloudflare's saved update and get pages and npm `cloudflare` 4.5.0's own types (unpacked). No call to Cloudflare or an AI. Types of dist/installer pass. No test was run: the one case changed is dist/installer's, which is ci's.

## Mended (nobody but its writer has read it)
**A secret with quotes in it stood in sight.** `#without` in `packages/dist/installer/src/cloudflare/call.ts` looked for a secret only as it is. Where Cloudflare repeats the JSON it was sent, `Zq"81\dR"7x` comes back as `Zq\"81\\dR\"7x`: neither the whole nor any 8 characters in a row are found, and all of it was shown. Each secret is now looked for as JSON writes it too. A case in `test/calls.test.ts`, walked by hand; it would fail on the code before. A key, token or drawn secret of letters, digits, `-` and `_` was never open to this: only a text the team set at its gateway.

## Found right
- The order: the long ones, longest first; then the look for a part; then the short ones. A short text no longer takes a long secret apart. The cut to 300 characters comes last, so it cuts no secret into view.
- The keyholder drops all that Cloudflare says and keeps the status alone, so no pasted key, lasting key, smaller key or gateway's setting can be in its refusals.
- `account_id` and `account_tag`: the client has both, required, in `AIGatewayGetResponse`. The update page has `account_id` as a step of the address and neither in the body or the answer. Leaving them out is right.
- The PUT: every field of the page's body that the get answers is sent back; the store alone is left out by the installer ("Omit on update to keep the current store"), and the keyholder sets it. `fedramp_level` and `fedramp_mode` are answered and not taken by the update, so they can't be sent; the page doesn't say what a PUT does to them.
- The cases: names true, wire forms as the pages say; both stand-ins catch an id sent back. "up" is in both made-up secrets, so the case of the refusal fails on the old code.

## Left, not mended
- Fewer than 8 characters of a secret in a row aren't known as a part (older than this commit). So up to 7 characters of a shortened one can be shown, also where a shorter secret stood inside a longer one that Cloudflare cut (an address, and the same with a key after it).
- A secret encoded otherwise (percent, base64) is caught only where 8 characters in a row stay as they were. Nothing sent to Cloudflare is encoded so, and none of its pages shows an answer that does it.
- Only texts are hidden: a number, or the name of a field, in a setting that this build doesn't know could be shown if Cloudflare repeated it.
- A text of one or two letters is hidden inside words too, and Cloudflare's words are dropped whole where they name an `https://` address and the team has a collector. The step is still told, and that Cloudflare refused.
- The comment in `put/gateways.ts` that Cloudflare says of `authentication` that one left out stays is more than its page says ("Once enabled, authentication cannot be disabled"). It is sent back anyway, so nothing hangs on it.
