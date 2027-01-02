On substrate/time `knownBy`, kind flaw. Weight 3, before any screen joins events (items 1400, 1418). Read in the code, not run; nobody reaches it until then.

Bo withdrew all that he saw of event A, as recorded by mistake. Somebody else reads A by another paper still, and A is joined into event B, which Bo reads. To Bo the two are two still. Then Carol, who knows A alone, records a payment of it. What she keeps is kept by A, so that it is hers still once the two are parted. But since the joining it is a payment of the one event.

Bo finds it on B's page, as he should: `knownBy(A, at, as B)` says yes for what was kept since the joining. Its event is then asked for by the kept id, A, which to him is withdrawn. So the payment that he reads on B's page has no day, "the event was withdrawn", while others read B's day. It is untrue, and it lets him guess that A and B were joined.

Where: every package that asks `eventOf` and then `eventWithdrawn` by the id kept, and `knownBy` beside it: money `eventTold` (src/facts.ts), norms and norm-binding `seesEvent` (src/state.ts), analysis and datasets `restSeen` (src/stated.ts), organisations (src/validity.ts), calendar `placedAs` (src/placed.ts), counsel-packets (src/eyes.ts).

Should: what was kept by an id since its event was joined is read as of the event that it was joined to, by whoever reads that one.

Why not in substrate/time alone: `eventOf` and `eventWithdrawn` are given no instant. And if `knownBy(A, at)` said no for what was kept since, Bo's own act on A after the joining would be kept from himself.

Proposed: one read of substrate/time that takes a kept id and its instant, and answers the id to ask by: the event that it was joined to, where the joining is earlier and the two are two to the call (`isOfOtherSince` and `sidesOf` of src/apart.ts judge that already), else the id itself. About ten lines there and some 500 bytes of its contract (98,604 of 100,000 are taken); then one line in each package named. What Bo himself keeps on A after the joining has to be walked first: it should go on reading as of A to him.
