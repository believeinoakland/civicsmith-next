# Container outbound header test, 22 December 2026

**Result:** a request sent directly from a container carried no header naming or marking us: only the
headers our client sent arrived, plus those Cloudflare's edge adds for any caller. A Worker's `fetch()`
carried `cf-worker: SUBDOMAIN.workers.dev`. **So did a container's request once interception passed it
through a Worker's `fetch()`.** Interception is off unless our code turns it on.

## Method
- Receiver Worker: echoes method, headers and connection facts; stores nothing. Container Worker: one
  `lite` container from Cloudflare's managed image `cloudflare/debian-trixie` (no image pushed), Node in it
  writing raw requests. Both needed a random path token. One to three requests for each case.
- Every request sent: `Host`, `User-Agent: header-test/1`, `Accept: */*`, `X-Probe: one` (the raw container
  requests also `Connection: close`).
- SUBDOMAIN is the account's workers.dev subdomain; addresses are redacted.

## Headers as they arrived (beyond the ones sent)
| Request | Edge's own headers (*) | `cf-worker` | Caller's network |
|---|---|---|---|
| This machine, HTTPS (control) | yes | none | not Cloudflare |
| Worker `fetch()`, HTTPS (control) | yes | `SUBDOMAIN.workers.dev` | AS13335 Cloudflare |
| Container direct, HTTPS over HTTP/1.1 | yes | **none** | AS13335 Cloudflare |
| Container direct, HTTPS over HTTP/2 | yes | **none** | AS13335 Cloudflare |
| Container direct, plain HTTP | yes | **none** | AS13335 Cloudflare |
| Container, interception on, HTTPS | yes | `SUBDOMAIN.workers.dev` | AS13335 Cloudflare |
| Container, interception on, plain HTTP | yes | `SUBDOMAIN.workers.dev` | AS13335 Cloudflare |

(*) The same names in every row: `accept-encoding`, `cf-connecting-ip`, `cf-ipcountry`, `cf-ray`,
`cf-visitor`, `x-forwarded-proto`, `x-real-ip`, and `connection: Keep-Alive`.

- **Names and order:** for the direct HTTP/1.1 and plain HTTP requests, Cloudflare's own record of the
  names received (`cf.requestHeaderNames`) reads `Host, User-Agent, Accept, X-Probe, Connection`: what was
  sent, in that order, and nothing else. The receiver's header list itself comes sorted and lowercased.
- **Outside Cloudflare:** one plain HTTP request from the container to httpbin.org came back showing only
  `Accept`, `Host`, `User-Agent` and `X-Probe`. It did not show the `Connection` header we sent, so that
  service does not report everything.
- **TLS:** direct HTTPS met the receiver's public certificate (Google Trust Services), so nothing was seen
  opening it on the way. With interception on, the certificate came from Cloudflare's intercept CA.

## Conclusion
Requests sent directly from a container are not marked with the team's name or domain by any header seen.
To keep it so, sources must be fetched with interception off (no `interceptOutboundHttp`,
`interceptAllOutboundHttp` or `interceptOutboundHttps` handler that forwards them by `fetch()`).

## Limits
- The address still says Cloudflare: it is in Cloudflare's published ranges (AS13335), and the outside
  service saw the same one. A source can tell the request came from Cloudflare's network, not whose it is.
- The receiver is on Cloudflare, so it cannot show for certain what a source elsewhere gets. The only
  outside evidence is one plain HTTP request to one service; outside HTTPS was not tried.
- One container, one day, one image. Cloudflare's docs do not promise this, so it could change.
- Node's TLS and HTTP habits, not a browser's, were tested; how a source fingerprints them was not.

## Clean-up
- Deleted by exact name or id: `civicsmith-header-test-recv`, `civicsmith-header-test-box` (its Durable
  Object namespace went with it) and container application `civicsmith-header-test-app`
  (51a8bed933d745c0909c1b0b4b63fda1). Both containers were stopped first. No image was pushed.
- Listed again, identical to the before-list: 31 Workers, 31 Durable Object namespaces, 11 container
  applications. Registry images could not be listed from here. Both test addresses answer 404.
- Cost: not reported by any call. Two `lite` containers ran for about a minute or less.
