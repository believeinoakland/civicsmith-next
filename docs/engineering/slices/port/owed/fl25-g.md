# `fl25-g`: before signing, what the archive of a cut file lacks is asked for again too

Mends the flaw notice `nbaa98nsp`: `retryAttestations` now has the caller it was made for.

The gap was real. By `5amcbs` a file cut from an archive carries that archive's co-attestation, and by `mxjzg3` the system retries a failed one before signing. `readyEvidence` asked for the file alone, so an archive whose own copy had failed was never asked for again once the consumer's tries were spent.

`readyEvidence` now has `retryAttestations` ask for the archive's, and `retryAttestations` stays as it is. What the file itself lacks `readyEvidence` still asks for by itself: a case may need another timestamp though one is held, or one by a member's own act, and `retryAttestations` asks for neither.

## Owed by others

- `slice/case-evidence`, `slice/case-facts`, `slice/case-judging`, `slice/case-document`, `slice/case-checks`: a case still tells a cut file as co-attested by the file's own timestamp alone, whatever its archive lacks. Told by the flaw notice `nzj77bag1`.

## Must act

- `slice/case-evidence` `readyEvidence` -> none: it asks for more, and answers as before.
