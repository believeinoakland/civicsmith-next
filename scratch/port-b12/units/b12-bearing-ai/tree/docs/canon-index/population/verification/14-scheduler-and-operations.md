# Verification: 14-scheduler-and-operations

**Verdict:** faithful on the whole. All 73 numbered rules, their lettered additions, every term, every How it works subsection, Who does what and every open point have a row. No why goes beyond what the source states, and no ids, dates or attributions appear in an entry. There are 6 findings: one same-as narrower than the source's scope, one lost clause, three rows whose keys do not carry the whole unit, and one record row that prejudges a raised contradiction.

## Findings

**1. Rules 23 and 24, same-as `hxwqwm`: the scope is narrowed.**
- Source (rule 23): "Every part of the system that runs unattended assumes it can be stopped at any instant, with no cleanup code running."
- Entry `hxwqwm`: "Every off-kernel component assumes it may be stopped at any instant, and relies on the order of its writes ..."
- What is wrong: the source covers every unattended part, the scheduler itself included (rules 17 and 18 apply it to the scheduler's own firings). The entry covers only off-kernel components. The map's note admits the difference ("says the same of every off-kernel component") but still marks the row same-as. Either widen the common-ground entry, with a note, or enter rule 23 in `5mwm51` and link it `see`.

**2. Rule 65, same-as `kdt899`,`zefg95`: a clause is dropped.**
- Source: "A knock writes one inbox row and its bytes, and changes nothing else. 'Its worst case is by construction a full inbox.'"
- Entry `kdt899`: "A knock changes nothing but the doorbell's inbox. Its worst case is a full inbox."
- What is wrong: the bound that a knock writes one row and its bytes is lost, along with "by construction". Neither key carries them.

**3. Rule 33b, same-as `rab5ae`: the key is narrower than the unit.**
- Source: "A publication set for a time does not go out while a litigation hold covers what it would publish."
- Entry `rab5ae`: "A litigation hold placed on the case or its project stops the scheduled publication while it stands."
- What is wrong: the source covers a hold on anything the publication would publish. The entry covers only a hold on the case or its project. `rtryvj` ("Nothing named in a hold is ... published on a schedule") carries the wider form and links to `rab5ae`, but it is not in the row's keys.

**4. Rule 69a, keys `by3gze`,`3w96wr`: the keys do not carry the whole rule.**
- Source: "... estimated by a sliding window and counted with the write. The bound is published together with its method ..."
- Entry `by3gze` holds the limits and the sliding window. `3w96wr` holds the telling of the knocker.
- What is wrong: "counted with the write" and "published together with its method" are only in `wphg6m`. The note names `wphg6m`, but the keys column leaves it out.

**5. How it works › The doorbell's inbox, key `tgj7tp`: the keys do not carry the unit.**
- Source: "A team may enable a gatekeeper that dismisses obvious spam and flooding, labelled as machine work. Pulling a knock admits its material to the record as a capture at collected, names the knocker as an unnamed source by the knock's receipt, and names the member who pulled it as the capturing actor."
- Entry `tgj7tp` holds only the inbox's look and sorting.
- What is wrong: the note says the gatekeeper (`xs06z7`) and pulling (`t9mq2k`, `5ybmez`) were already entered, but those keys are not in the row. "Flooding" is not in `xs06z7`, which says only "obvious spam".

**6. Rule 59, `6jk15z` (provisional, challenge `q1k9vm2cj`): a record row prejudges the raised side.**
- Map: "Raised: entered provisional with challenge q1k9vm2cj. Bob's routing ruling ... against the later order in tasks R1 ..."
- Record (`canon sources 6jk15z`): "INBOX-GRAMMAR.md Routing, exactly as RULED: project manager, then administrator (superseded)".
- What is wrong: under the brief, "(superseded)" marks the earlier side only when the recency screen settles the conflict. Here the screen did not settle it, and it was raised to Bob. The source row therefore declares superseded the very ruling the challenge asks him about.

## Inferred rather than confirmed

- Finding 1 assumes that "off-kernel" excludes the scheduler. The spec's architecture section places it in `kernel/scheduler` (a proposal). If the canon's "kernel" means something narrower, the finding reduces to the scope wording.
- `t9mq2k` says pulling admits the material "as a held capture". This spec says "as a capture at collected". I took "held" and "collected" to be the same state, as worded by spec 02, and did not raise it.
- `canon questions answered` lists `q1k9vm2cj`, yet `6jk15z` is still provisional with no fold applying the answer. I did not read the answer. Whether the entry should now change is for the coordinator to check.
- I judged `y0cd3w` (an administrator fallback with no visibility condition) to be refined by `2jcqrs`, not contradicted by it, as the map says.
