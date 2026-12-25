# Verification: spec 02, Intake, capture and provenance

**Verdict:** I found 6 defects, none of them wholesale. Every numbered rule (1 to 160, with the lettered rules), every term and every section has a row. The entered entries match their sources closely, and none carries an old id, date or attribution. The defects are clauses that same-as keys do not carry, one dropped condition, one unnoted contradiction, and one incoherent reason on a common-ground key.

## Findings

**1. Map rule 31, key fc2wc8 (note cites japjnn): the hop's limit is not carried.**
- Source (rule 31): "What is inherited through a hop is the fact of publication, never the credibility of the content. A hop attests bytes, address and time."
- Entry fc2wc8: "... What is inherited is the fact of publication, never the credibility of the content." japjnn: "Each hop names who, what they assert, the evidence, and whether the assertion is cryptographically bound or merely stated".
- Problem: The second sentence limits what a hop can attest to bytes, address and time. Neither key says this. The note's reason, that it is "implied by the hop and its assertion", does not hold: japjnn leaves open what a hop may assert. Rule 114's reading in the spec rests on this sentence. It needs an entry, or a clause in fc2wc8.

**2. Map rule 32 (and 32a), keys svqks2, y0cd3w: "never guessed" is dropped.**
- Source (rule 32): "An undetermined authority becomes a task for a person; it is never guessed."
- Entries: svqks2 says "Content authority is determined or undetermined, and its basis is recorded and dated in both cases." y0cd3w says "An undetermined authority raises a task. ..."
- Problem: Neither entry, and no other entry (`canon find never guessed`), forbids guessing an undetermined authority. The same-as rows lose the prohibition.

**3. Map rule 32 and "open: mechanical determination of content authority", key z9awmb: a contradiction is not noted.**
- Source (rule 32): "becomes a task for a person; it is never guessed". Source (open): "Every capture with no asserted authority is undetermined by construction."
- Entry z9awmb (settled): "where it cannot, it is marked as needing a human or an AI".
- Problem: The spec sends an undetermined authority to a person. z9awmb allows an AI to settle it. The open row is mapped same-as z9awmb without a note. Both sides need dating and screening, and the result belongs in the note column, or in a challenge if the screen does not settle it.

**4. Map rules 122 and 152, keys p8n46s, 97q32s and 93fa8b: the key that carries a clause is named in the note but left out of the keys.**
- Source (rule 122): "A machine may assist the review freely." Source (rule 152): "No scan ever deletes or alters a capture."
- Entries: p8n46s and 97q32s say nothing about a machine assisting a review. 93fa8b says a scan never "delays, changes or refuses" a capture, but not that it never deletes one.
- Problem: The notes name gsqe8q and nnapet as the keys that carry these clauses, but the keys column does not list them. As mapped, the rows' keys do not carry the whole unit. Add gsqe8q and nnapet to the keys.

**5. Map "Who does what: a member" and "Who does what: the assistant": the keys do not carry some of the duties.**
- Source (member): "Names an address to capture; ... releases, sets aside ...; asks for a deeper check". Source (assistant): "may flag redaction candidates and assist a review. It never captures, never releases".
- Entries: dn5xhj is about the team's identification on a fetch, not a member naming an address; rrsk3k carries that duty and is not listed. No listed key says a member releases: 1kvxym says what a release asserts, while p8n46s and z6yaf8 carry the act and are not listed. 7e07pa describes a deeper check but not a member asking for one. For the assistant, rf0e22, sepgak, 9hp1m2 and jxjkb9 carry neither "assist a review" nor "never releases" (p8n46s and gsqe8q carry them).
- Problem: These are same-as rows whose keys do not carry the units.

**6. Map rule 129, key 2tmbhk: the entry's reason contradicts its own body.**
- Source (rule 129, superseded by harvest map §6 item 103, verified): the content is removed "never from the history or the manifest".
- Entry 2tmbhk: the body says expunging "removes the expunged rows from live state and from history and its manifest". The why says "History is append-only; but bytes unlawful to hold may then remain in history, which the earlier doctrine did not allow."
- Problem: The why argues the superseded side, and under the body it no longer holds. It was written in fold cessh9819 (Bob's answers), not by this worker. But the rule 129 row rests on this key, so the defect is reported here. The why should be emptied, or replaced by a reason a source states.

## Inferred, not confirmed

- Entries 3ztv17 (rule 10a), jgsbj4 (52), by3gze (54), 3w96wr (55), 84qp3v (56), 54cr6t (58) and gvzy32 (untrusted data) each carry clauses spec 02 does not state. Their histories show these clauses were added by later folds for specs 10 and 14, each with its own source row. I did not check those clauses against specs 10 and 14, so I have not counted them as defects here.
- I verified harvest map §6 items 103 and 104 (the recency settlements for rules 129 and 22a). I did not open items 7 and 8, which the capture-gate and catalogue rows cite.
- I did not check that every entered entry has its spec 02 `source` row. I checked only the keys listed above.
- I judged the later-wave disposition of "file safety crucial from the first beta member" defensible: it is about delivery order before the beta. I did not record it as a defect.
