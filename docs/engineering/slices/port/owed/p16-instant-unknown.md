# `p16-instant-unknown`: when an archive took a part, told or stated as unknown

The flaw notices `n64q7711z` (`kernel/provenance`) and `nckq250j3` (`fleet/browser`), both mended. A page's part that an archive served without saying when it took it is stated as `not_told`, and its hop to its publisher then has no instant and says so in its evidence. The browser gives the `memento-datetime` header of each load's answer, and `intake/fetch` reads the load's instant from that alone.

## Met

- `fleet/browser` `Load`: the `memento-datetime` header of a load's answer, from `p16-fetch-archived.md`, "Owed by others".
- `kernel/provenance` `ServedWithPage`: a value of `archivedAt` for a part whose instant isn't known, from the same.

## Owed by others

- `fleet/browser`: its image built again at the next release, as `OWED.md` says already: its container's program and its client changed together, and the new client refuses a load told of without the header's value.

## Must act

- `kernel/provenance` `ServedWithPage` -> `intake/gathering`: a load of an archived page that was made a document states `not_told` where `RenderLoad.archivedAt` is `null`, and never `null`, which is refused as `observation_malformed`, nor the page's own instant. It goes in with claude/w4-capture-family.
- `intake/fetch` `RenderLoad` -> `intake/gathering`: `archivedAt` is now what the archive itself said beside each load, however many are loaded at once, and a copy of a source's refusal has its instant too: `null` for a load of an archived page that something answered means that the archive said none. It goes in with claude/w4-capture-family.
- `fleet/browser` `Load` -> none: `intake/fetch` alone reads a load, and is brought into step here, as are the stand-in browsers of the tests of `intake/attestations`, `intake/capture`, `intake/file-safety`, `intake/member-sign-ins` and `intake/sources`.
- `kernel/provenance` * -> none: `Hop`'s comment now says when `at` is `null`, and where a chain tells that an archive gave no instant, which is as the code does; `ObservationMalformed` says the same of a part whose instant isn't known; `intake/capture` never states `not_told`, and its rendering is replaced by that of `intake/gathering`; nobody reads the instant of a hop but as one that may be absent.
