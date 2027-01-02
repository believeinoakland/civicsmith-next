# Notices unit 14a: every owner agrees before one signs

`slice/case-preparation`, `slice/case-signing`, `slice/case-checks` (`maySeeCase` alone) and `edge/words`, to item [1090](../../../../harvest/rulings/1090.md); decided and read in item 1247. The screens are unit 14b.

## Owed by others

- `ui/case`, unit 14b: a section with the project's owners, by which one agrees or says what they object to; `awaits` of `whatToSign`, for which "Sign" says only that the case can't be signed now; an owner who didn't prepare the case shown its strengths, warnings and requests for comment from `readPrepared` and `openRequests`; and the sentence "An owner prepares the case and signs it" (`nebxk0z4n`).
- Unit 12a: an owner can't agree while an AI's suggestion against a claim, or its other answer to the question, that they may see is undecided (items 1239 and 1244). It adds one refusal to `agreeToCase`, in `agreeRun` of `slice/case-preparation`, and lets an agreement given before read `asked` again meanwhile, in `standsBy` there. Nothing of `PreparedShown.owners` or of `slice/case-signing` changes: `asked` never says why.
- Publishing at a set time (`rab5ae`), which isn't built: it asks `ownersAwaited` with the time of signing, which needs nobody signed in.

## For the canon

In the pull request's description.

## Must act

- `slice/case-preparation` `PreparedShown`, `readPrepared`, `CASE_PREPARATION_ITEMS` -> `ui/case`: show where each owner stands (`owners`, `objections`, `bar`, `weighed`), and offer `agreeToCase` and `withholdAgreement`.
- `slice/case-signing` `ToSign`, `PublishRefused`, `CASE_SIGNING_ITEMS` -> `ui/case`: say by `awaits` whose agreement is still awaited, and show each owner `openRequests`.
- `slice/case-preparation` * -> none: whoever starts it gives it `owners`, which this change does everywhere; `PreparedWithheld` and `PreparedCase` are `slice/case-signing`'s alone.
- `slice/case-signing` * -> none: the other items say what an agreement that is missing does.
- `slice/case-checks` * -> none: `maySeeCase` is new.
- `edge/words` * -> none: words are added.
