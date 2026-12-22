# `found/signatures` and `found/jurisdictions`: what the slices' level 0 contracts need

The rows of `contracts/integration-contracts-l0.md` ("Left open") for the two packages. All additive; no earlier signature or promise changed.

## Done

1. **The instant a token states**: `timestampInstant(token)` answers UTC to the millisecond, in the form of `kernel/grammar`'s `Instant`. It walks the token by its structure, so dates in the authority's certificate are never taken for it.
2. **A check of the nonce**: `checkTimestampNonce(token, nonce)`, new code `wrong-nonce`, given also when the token echoes none.
3. **The list of AIs**: namespace `NS_AI_LIST` (`civicsmith-ai-list`), verified with `verifySshsig` over the list's text as UTF-8, and `AI_LIST_KEYS`, apart from `RELEASE_KEYS`. **`AI_LIST_KEYS` is empty: no such key exists yet.** Until its public line is added every list is refused `unknown-key`, so no listed AI is offered.
4. **The phrases**: five new kinds in the language's shared list, `verdict_phrases`, `threshold_phrases`, `inference_block_phrases`, `scrutiny_phrases`, `pattern_phrases`, read through `languageWords`. A profile may add to them like any other kind.
5. **Procedure guides** in the Oakland and Alameda profile for five kinds of action: records request, grand jury, public comment, records petition, Brown Act demand (19 routes, each cited).

**Met only in part.** Ten kinds have no guide, because no source held here states their routes: State Controller referral, media, litigation support, request for comment, other, party participation, and the four of Tier 3 (assessment challenge, taxpayer action, consent decree motion, constitutional claim). `slice/guides` answers none for them. The public comment guide covers agendas and notices only: no provision on speaking is held.

## Tests

- `found/signatures`: 75 run, 72 pass, 3 skipped (`ssh-keygen` is not on this machine; `ci` decides them). 5 added, 3 extended (a live openssl reply, whose instant and nonce agree with openssl's own reading; the namespaces; purity). A token made by openssl is pinned.
- `found/jurisdictions`: 222 pass. 4 added. One assertion replaced: the first profile "has no procedure guide" is now a test of the guides, that every citation is one the profile holds and every period is its deadline's.
- Old `bias` tests, only what bears on phrases: the sentences of R5, R6, R20 and R31 kept as tables; the rest (sets, ops, rows, limits) is `slice/bias`'s. Old `tsa` tests came with the first port; none was left.
- Both packages and all their dependents type-check; biome is clean. One comment was re-wrapped after the run.

## Contract changes and their users

- `found/signatures`, added: `timestampInstant`, `checkTimestampNonce`, `NS_AI_LIST` (also in `Namespace`), `AI_LIST_KEYS`, `TimestampInstant`, `NonceEchoed`, `WrongNonce`. Users to come: `intake/fetch` (instant, nonce), `slice/ai-accounts` (its `listKeys`, filled by the composition root). `slice/case-document` uses the package and is unaffected.
- `found/jurisdictions`, added: the five kinds in `languageWordKinds`; doc comments of it and `LanguageWord`. User to come: `slice/bias`. `found/recognisers` and `found/readers-civic` ask for kinds by name and are unaffected.
- For `intake/fetch`: `AttestFailure` has no code for a replayed answer. `unreadable` would be untrue; it should gain one when built.

Notices taken: none were open on either package (`5m423h`, `xcvweq`).

## Decisions (technical), each with its tradeoff

- **Two functions, not a new argument to `parseTimestampResponse`.** A token already held can then be read. *Against:* a caller can forget the nonce; the doc comment names the check.
- **A fraction finer than a millisecond is cut off**, never rounded to a later instant. *Against:* up to a millisecond is lost; the token keeps it.
- **A leap second (`:60`) is refused as malformed**, since `Instant` cannot hold it. *Against:* one second in years reads as an unknown instant.
- **A token in BER with indefinite lengths is refused**, as the response already was.
- **The signature on a token is still not checked** (as before); the instant is what the token says.
- **An empty list of keys**, not a made-up key: a private half made in a session would be no key at all.
- **Phrases carry their own boundaries and are tested whole against a sentence**; the other words are composed into a reader's pattern.
- **Changed from the old phrases.** Added: "X lies" and "lies about", which `v3j2jh` names and the old patterns missed. Narrowed: `vet`, which also found "veto" and "veterans". Dropped: `required_strength`, a field's code and not English; `slice/bias` refuses the field itself (`mj223e`).
- **The order of judgment** (threshold, verdict, inference, then scrutiny unless a pattern) is `slice/bias`'s; the old order is in its old `biasInhale`.
- **Guides restate only law whose text or citation the profile or its fixtures already hold**, and are marked not yet re-read (`wenq8a`). The sites of the codes are closed to this session, so nothing was read afresh. *Against:* fewer kinds and thinner guides.
- **`after` uses a correspondence's outcomes** (`23vax9`), "none stated" written `none_stated` as in the test profile.

## Questions

1. `t1np75` (technical). It names three kinds of key. *Recommend* folding in a fourth, the list key: it signs the list of AIs only, its public half is in the release, its private half is held by the list's service (`37103q`), and it can never sign a release. Built so.
2. `t1np75`, `ryhj7v` (for Bob, an act more than a question). **The list key must be made, and its public line added to `AI_LIST_KEYS`, before a release that ships a list.** "Bob alone acts on the keys for now." *Recommend* he makes it when the list's service is set up.
3. `vh1bas` (for Bob). **Should he read the five guides before a team sees them?** They are legal information in Civicsmith's name; the old project kept such texts for his review (`build/plan/next.md`, N858), while the canon asks approval only of templates (`mnvwe4`). *Recommend* yes, once, before the first release. They are in the profile meanwhile, and nothing is installed.
4. `vh1bas` (technical). "A guide for each kind of action" cannot be met for media outreach or "other", which follow no procedure. *Recommend* "for each kind whose routes a source states", with the rest shown as having none.
