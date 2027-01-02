# `fl22-f`: once a document is expunged, time removes what it read out of it, and tells of each date that moved

The flaw notice `ntw3924qd` (`substrate/time`), met whole.

## Met

- `substrate/time` `eventDateHeld`, with `intake/withholding`: an expunged document leaves what time read from it, and takes an event's date from every reader with no cascade.

## Decided

- `substrate/time`: it learns of an expunging from the record's feed of cascades in the corpus (`gated_deletion`), and takes the ground, the member and the time from the record's history of the document. So `app/plane` fills no slot, and nothing else changes. The consumer is `when-expunged`, due at every firing, since a wake has no context to read the feed by; each expunging leaves the alarm at hand (`documentsGone`). *Tradeoff:* one bounded read of the feed at each firing.
- `substrate/time`: what moved is told first, in one transaction with a mark that the document is gone (`gone_document`), and the rows go after, so a hold never delays the telling. An act on an event that rests on such a document marks it and tells first.
- `substrate/time`: beside the rows under the document, an expunging takes the passage of each attestation of it, but for the document's id, without which the attestation would be seen again through a dated fact of another document; the id of each dated fact of it wherever another row names it, since that id is a digest of what the fact said; the place and the vote stated in its words; each proposal not decided that cites it; and, of one decided, what was proposed and what the member took up instead, each only where it cites the document itself; who decided, when and how stay. The mark goes by an expunging too, so a tombstone stands for each document of which anything was removed, a proposal alone too. *Tradeoff:* what a member stated by codes and ids (an event's kind and status, who took part, what it concerns) stays, resting on an attestation nobody sees.
- `substrate/time`: the place in the feed doesn't travel in an export. *Tradeoff:* a copy put back reads the feed once from its start. A copy taken before time had told of an expunging tells of it itself, at its first firing or before the first act on such an event.
- `substrate/time` `seenOrGone`: once the rows are gone it still asks the record whom the expunged document was limited to, so what was told of it is shown to nobody more.

## Owed by others

What each keeps of an expunged document is in a flaw notice of its own; none of it waits for this unit.

- `substrate/people` (`nh6ngtmtb`), `substrate/organisations` (`nr991nqsq`), `substrate/ties` (`nyf25jxyw`), `substrate/norm-binding` (`nm0cjpkhb`), `substrate/money` (`nbpt7z43f`), `substrate/money-sums` (`n8zddmx2v`), `substrate/obligations` (`npgyc4c6c`), `substrate/datasets` (`n3j4w5ps3`, whole tables cell by cell), `substrate/analysis` (`n0yvv2abf`): it is kept and shown to nobody.
- `substrate/entities` (`nnkv475yw`): an identifier's value read from the document is still shown, without its passage.
- `substrate/norms` (`nk29qkpb8`): a norm's citation, issuer, period and detail are still shown, without its passages; what `substrate/policies` and `substrate/standards` read stands there too, since they keep no table.
- `substrate/judgments` (`n6x6sw42v`): a proceeding's number and description are still shown, without its caption.
- `substrate/calendar` (`na311530b`): an overdue stage raised before is still told to whoever could see the document, with the day it was counted from.
- `substrate/contracts` (added to `nmk948zbq`): a contract is still shown by its other parts, without the passages.

## Must act

- `substrate/time` `startTime` -> none: it registers one consumer more, and is given what it was given.
