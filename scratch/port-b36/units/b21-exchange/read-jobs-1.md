# Reading of `found/ai-exchange` (6f743c426c, 8c959b6dd8) and of `found/ai-jobs`
SOUND, both, after the mends. The coordinator reads the two commits; no other reader.
## A. The exchange (8cdccb660c)
Mended, each a reply read as other than what it says:
1. `{"for":[..],"not_for":[..]}`: the other side was taken as empty.
2. Another answer within an answer (`"corrected":{"against":..}`), or under "R1 corrected", was passed over.
3. "accounts: no", "aligns - nein, ..." were read as "accounts" and "aligns".
4. `[{"id":"R1","not":"aligns"}]`; `[{"id":"P2","nothing":true}]` as "accounts"; `{"nothing":{"P2":"yes"}}` as "accounts"; `{"against":{"P1":"none"}}` as neither.
5. `{"P1.1":"nothing"}` was read as the answer for P11.
6. A second answer that can't be parsed, or is cut, was passed over and the first taken.
7. Two answers that differ, or "not settled", with a sentence under `kept`, counted as holding to the former answer (left by 6f743c426c).
Held against the trial: 904 answers (stored replies, eight forms each), no difference between the trial's reader and this one.
Left: the same key twice to the letter; correction in words after the JSON; a longer remark that takes back in another language; "aligns, clearly" now costs a try.
## B. The jobs
- **Words:** both messages built from the trial's papers equal the stored ones to the letter, but for ids and `known` (script).
- **Doubt 1** (a side with only sentences that don't exist): right, no label. **Doubt 2** (120,000): right, but the sums' own lines weren't counted; mended. **Doubt 3** (no sum of a cut sentence): right.
- **Sums mended:** denied numbers, the end of a range with a dash, a sign that looks like a space (U+3164).
- **Faults:** `ways` would have shown a member "F4" (editions); mended in the base.
- **"Both" again** is one of the six; after six tries the paper stays both. A second answer with a fault, or without a word of the claim and two meanings, changes nothing.
- **`JOBS_OFFERED`** is empty, held by a test that names both conditions; no setting adds to it. Nothing drives a job yet: whoever builds the one that starts jobs asks that list (`paper-read.md` §7.4).
- **Limited papers:** a result, a refusal and counts speak of all that was handed in; the contract says who may be told. No other leak.
- **What a paper can still do** is talk an AI into a wrong list; its own sentences stand beside the label.
- **Base for the three jobs:** right, with `base-changes.md`.
## Run
Once each: twofold.test.ts, then `pnpm check found/ai-exchange found/ai-jobs`: passed. Not run: `packages/edge/words`.
