# The AI provider reference: where it stands, and how to finish it

**Finished on 22 December 2026, but for one step.** The reference is [`../../../PROVIDERS.md`](../../../PROVIDERS.md), and every verdict is in [`../VERDICTS.md`](../VERDICTS.md). The third reader's answers are in `round2/out-T`, the last blind reader's corrections in `round2/corrections.json`, the privacy checks and openings in `round2/out-P` by `PRIVACY.md`. `scripts/dock2.py`, `final2.py` and `report2.py` rebuild it all. *Left:* Bob runs the packet with names removed ([`BLIND-PACKET.md`](BLIND-PACKET.md), sent to him on 22 December; `KEY.json` says which packet is whose, and is not for that AI) through another company's AI; where it disagrees, reopen the verdict. What follows is how it stood before.

For harvest map §6 item 336. Written 22 December 2026 by the discussion session, for whoever goes on with it.

## What is done
- **Evidence.** `../<provider>.md`, 35 forms, about 4,500 quotations, in `../FORM.md`'s layout. It is the complete edition: the first pass, the documents the later-allowed sites held, the legal documents Bob supplied for Perplexity and xAI, and what a second search found that the first had missed (`OMIT.md`). Section L of each form says what is still not read.
- **Checks.** Every quotation was compared by script with its live page or the copy saved when it was read (`scripts/verify.py`). Open: 1 in Cerebras (a code sample, to drop), 1 in Fireworks, 1 in Z.ai, 1 in OpenAI, 4 in Meta (a blocked site), 2 in Tencent. Fix or drop each before publishing.
- **Round 1** (`round1/`): two readers on incomplete evidence, a third to settle. Superseded; keep it only to describe the method. The readers agreed on 777 of 1,017 answers (76%).
- **Why round 2.** The first forms had missed decisive sentences, among them OpenAI's: "App-server authentication has never been permitted for commercial or hosted services."

## Round 2, the one that counts
`round2/out-F` and `round2/out-G`: two fresh readers for each provider, by `README3.md`, `FACTS.md`, `DEFINITIONS.md`, `SETTLE.md`, and `kinds.json`. The packets (`packets/`) have names removed; `KEY.json` says which is which. A file missing from either folder means that reader had not finished: judge that packet again, by a new reader who sees no other answer. The readers' packets leave out sections H, J and K (`SECS=ABCDEFGIL`); numbering is the same.

## What is left
1. Settle `round2/POINTS-TO-SETTLE.md` once for all, and add the rules to `SETTLE.md`. Then compare F with G; send the disputed answers to a third reader, by `SETTLE.md` (`scripts/mkdock.py`, `dock.py`; both hold round 1's folder names and pairing table, which round 2 does not need, since kinds are fixed by `kinds.json`).
2. Judge the seven privacy checks (canon `x28xse`) from section H, and list openings from section K.
3. Write the document: Claude Docs, https://claude.ai/artifact/4UFu9iofy1TufNrBTq48S6. Only "Ways to connect" is written; the other sections are pending blocks. Put the same text on main as `../../PROVIDERS.md`, the porting session's reference. It replaces the first survey's findings on terms (`../../h-provider-programs.md`), its split of 17 and 12 included.
4. Give Bob the packets with names removed, with `FACTS.md`, `DEFINITIONS.md`, `SETTLE.md`'s facts and rules and the output form, in one file, to run through another company's AI. Not the key.
5. Rewrite the two viewer questions that rested on the first survey: `qbhbw454w` (on `wrnn3d`) and `qxd2kjm9m` (on `mcrxm7`).
6. Tell the porting session that its rows of providers may stop being provisional.

## What the document's method must say
- The readers are Claude models, made by Anthropic, one of the providers judged. An earlier session had held Anthropic to a stricter standard than its terms set; this method was made to correct that, in both directions.
- Hiding names worked only in part: readers often guessed the provider from the words left. Hence the packet for another company's AI.
- The fact sheet and definitions were completed after round 1, once, for every provider alike.
- The first evidence missed sentences; how that was found and put right.
- Perplexity's Terms of Service and Acceptable Use Policy are the versions that take effect on 1 January 2027. Perplexity's and xAI's documents were supplied by a person, since those sites refuse automated reading.
- A condition not met is split by who could meet it: the application, the group, or nobody by acting.

## Practical
- The page texts and the supplied PDFs are not here, since this repository is public. `scripts/` expect a work folder where they say `WORK`.
- The account's weekly usage was near its limit on 22 December; it resets on 26 December, about 11:00 UTC.
