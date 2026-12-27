# Written definitions for judging, the same for every provider

You judge only the quotations in the packet, against FACTS.md. Names are removed. Do not guess who a provider is; if you think you know, say so in `recognized`, and judge the words all the same. Use nothing you remember about any provider.

## What is judged
For each kind of account in the packet (personal subscription; team or business subscription; enterprise; API account), answer eight questions. For Q1, answer once for each route the packet shows to exist for that account (R1, R2, R3); where no quotation shows the route exists, write `no-route`.

- Q1 Connection: may the account be used through the application by that route?
- Q2 Server: may this happen on a server the person's group runs, and not on the person's own machine?
- Q3 Credential: may the credential be kept as FACTS.md says for that route?
- Q4 Who: may the people FACTS.md names for that kind of account use it?
- Q5 Unattended: may some requests run with no person watching?
- Q6 Subject: may the work be about named real people in public roles, from public records, and be published?
- Q7 Civic acts: may it help draft letters to officials, requests, complaints and like filings which a person reviews and sends?
- Q8 Approval: does the provider ask for a registration or an approval before this use?

## The verdicts (Q1 to Q7)
- `allowed`: words in the packet permit this, or permit a class of use that plainly includes it, and no words limit it.
- `conditions-met`: words permit it on stated conditions, or a limit is stated, and FACTS.md shows each condition is met.
- `conditions-unmet`: words permit it on a stated condition that FACTS.md shows is not met, or that FACTS.md does not show to be met. Name the condition.
- `not-addressed`: the documents were read and no words permit it or limit it. This is not a doubt and not a criticism.
- `barred`: words forbid this, or forbid a class of use that plainly includes it, and no words in the packet make an exception for it.
- `not-read`: the document that would answer was not read.
- `conflict`: words in the packet point both ways and nothing in it says which governs.

Q8: `none-needed` (words say so), `registration` (self-service), `approval` (someone at the provider must agree), `not-addressed`, `not-read`.

## How to read
1. A limit counts only for the kind of account and the service it is written for. Say which.
2. A limit covers this use only if its own words do. "Third party", "resell", "on behalf of", "commercial", "hosted service", "personal use" are read by their definition in the packet; with none, by their ordinary meaning, applied to FACTS.md. If two ordinary meanings give different verdicts, answer `conflict` and give both.
3. Words that permit count as much as words that limit. The more specific words govern over the more general. A later dated document governs over an earlier one of equal rank. A contract governs over a help page where they differ; where the contract is silent, the help page's words count.
4. Never raise a verdict because a term is usual, or lower one because the use seems worthy.
5. Do not add a condition the words don't contain. Do not advise asking the provider.
6. Every verdict other than `not-addressed`, `not-read` and `no-route` names the quotation numbers it rests on, at most four, those on both sides if both exist.
7. One plain sentence of reasoning, 30 words at most.

## Output
One JSON file for each packet: {"packet":"P07","recognized":null or "why","accounts":[{"kind":"API account","answers":[{"q":"Q1","route":"R1","verdict":"…","quotes":[12,31],"why":"…"}, …]}]}. For Q2 to Q8 leave "route" out unless the answer differs by route; then give one answer for each route.
