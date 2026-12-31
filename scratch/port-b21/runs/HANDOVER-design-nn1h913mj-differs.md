# What differs from the page of 17:06 (option B), after Bob's "option 2" (item 891)

- `norm_reads_otherwise` stays, told by going through the changes; and **`NormShown.changed`** is new: `fgqh1e` wants the mark beside the norm.
- One type, `ChangesSeen`, once in `substrate/time`; items in time, norms and norm-binding. **Organisations needs none:** `officesAsHeld` tells every call the acts on an office. Only a sentence of `officesReadFor` changes.
- Kept anew: attestation ids on the feed rows of norms and norm-binding, for facts naming an event; time's row for each move. Withdrawn, deleted and expunged can be judged later without more. What was purged is seen by nobody.
- **A gap found:** once a document is deleted, what it bore of a norm (a period, a relation, an override) goes, and norms tells of it nowhere. Norm-binding does since `sm-22-l`. Norms has to tell it too.
- A look settles only what the member was shown: norm changes and the flag's events alike, by name.
- Two units: time alone, now; then norms, norm-binding, organisations, determinations, success-records.

## Bytes (`wc -c`; limit 100,000)
time 90,209 + 1,986 = 92,195. norm-binding 41,171 + 412 = 41,583. organisations 97,373 + 80 = 97,453. determinations 89,918 + 758 = 90,676. **norms** 98,396 + 546 = 98,942; but with `keptTexts` of `sm-22-s`/`-v` it is **100,346 before this unit**, 100,892 with it. Importing its 44 names as `import * as`, as `intake/text` does, gives 99,480; eight comments told shorter, 99,038. No fact goes.
The "120 bytes under the limit" for organisations I could not find: `sm-22-j` stands at 97,497. Texts written out: `design/w/{time,norms,binding,org,det}2.ts`, `ns.ts` (norms joined, new imports), `both.ts` (and shorter comments). Not compiled.

## The new texts (each under its `// canon:` lines, `8vc2p7` and more)
```ts
/** How a package answers who may be told of changes that its feed, or the record's, tells of with no sight: it takes
 *  its handle, the call's context and changes, and answers of each, in the order given, `seen` where the call may be
 *  told that it happened, or `withheld`, of which nothing is said to the call, not even that something is withheld. A
 *  change is told to whoever may see all that it was on, as things stand now, so that what was released since is told
 *  then. What was withdrawn since is judged as it was; a document deleted or expunged since, by who could see it as it
 *  went; one that was purged is seen by nobody; and a change that the package doesn't know is `withheld`. */
export type ChangesSeen<Handle, Change> = (handle: Handle, ctx: CallContext, changes: readonly Change[]) => readonly ("seen" | "withheld")[];
/** Answers, as `ChangesSeen` says, of cascades that time set off (`CascadeReach`), each by its source, an event or a
 *  participant, and its instant. A moved date is seen by whoever read another day before than after, by what they alone
 *  see; a corrected participant, by whoever sees the attestation that named them. Of several at one instant one is
 *  enough. One brought to another scope by a replay is asked by `at` of its `CascadeSetOff`. */
export const eventMovesSeen: ChangesSeen<Time, { readonly source: Id<string>; readonly at: Instant }>;
/** Who may be told of these changes, each by its position: by the norm; or by every norm, passage and event the fact names, as `withdrawFact` finds it. */
export const normChangesSeen: ChangesSeen<Norms, NormsPosition>;  // and `did` of a norm gains "expunged"
/** Who may be told of these changes, each by its position: whoever may see everything the fact names (the head's rule). */
export const bindingChangesSeen: ChangesSeen<NormBindings, BindingPosition>;
```
## To be decided
1. 891's reading (3), "until somebody looks again, whoever that is", against Arch's "a look settles only what that member was shown". I followed Arch; the reading must be changed.
2. Norms tells of an expunging, against `sm-22-k`'s "nobody is told". It counts towards a determination's fall, as norm-binding's does. If K is still open, K could take it.
3. Whoever joins last of `sm-22-k`, `-s`/`-v` and success-records must change norms' imports, before unit 2.
**Not checked:** nothing was run, compiled or measured in time; the costs are by reading.
