# Notices unit 14: every owner agrees before one signs; and unit 15

Read on `origin/main` at 9afd60058, `claude/br-10d` 7bc56d4d6, `claude/br-public` 9841e7cec, `claude/br-act-named` fb5fc42bb, and in the canon, 29 December 2026. Nothing was run, no code changed, no notice closed. Paths are under `packages/`; `c.ts` is a package's `contract.ts`. Readings are a worker's, none of them Bob's words.

**In short.** Bob: "All owners must agree on what goes into a case" (item 1090). A prepared case has one text for good, and a change to what it rests on makes it void (`4v8k5m`). So an agreement is given to a prepared case by its id, and ends with it. Agreements stand in `slice/case-preparation`; `slice/case-signing` asks for them in the turn in which it signs, and again in the turn in which it publishes. Today only the owner who prepared a case can sign it (slice/case-signing c.ts:16-18), and that stays: their signature is their agreement (`zsh6r9`, `tngehn`).

## 1. The states

*Asked* are the project's owners whose membership is active (`ProjectReader`, kernel/authority c.ts:332), but for the preparer. It is worked out at each read. Until it is published **the preparer** may prepare again, and **any owner** may prepare it themself, which takes its place, or end the hold.

| State | Who may do what | What each is shown | What ends it |
|---|---|---|---|
| **Drawn:** a draft, nothing prepared | Members with contribute write, and may ask the owners to sign; an owner checks and prepares | An owner: the check of the case as they would sign it. A member: the draft | An owner prepares it |
| **Waits for owners:** held, and somebody asked hasn't agreed | Each owner asked agrees, or doesn't and says what they object to. **Nobody can sign.** | Every owner who may see all of it: the text, disclosures and warnings, who has agreed and when, who is still asked, each objection. A member: the same but for warnings and objections. Whoever may not see all of it: that, and no text, as today | The last one asked agrees; or as below |
| **All agreed:** also at once, where nobody else is asked (a sole owner, or the others inactive) | The preparer signs. Any other takes their agreement back, saying why | The preparer is told that they can sign | The signature; an agreement taken back, or another owner: it waits again |
| **Signed, being published:** 24 hours at most | The preparer goes on. Any other may still take their agreement back | Owners and members: that it is under way, and until when | It is public; or it stops: an agreement was taken back, given again since or not; an owner came to be asked who hasn't agreed; the case is void; the hours are over |
| **Stopped** | As in the state the case is in now: if it is still held, it is signed again once all agree | Why (`owners_not_agreed` is new) | A new signature |
| **Can't be told** (`undetermined`) | The preparer settles it. Nobody agrees or signs; agreements stay, and can be taken back | That it can't be told | It is settled: held again, or void |
| **Void** | Prepare again | Why; who had agreed, as history. No text | Nothing. A new preparation asks everybody anew |
| **Published** | Nothing can be taken back; a new edition is agreed to anew | The public page, which names the publisher alone; inside, who agreed and when | Nothing |

**What each event does**

| Event | The case | Agreements given |
|---|---|---|
| A document or photo mark changed, a rule's list corrected, a bar, bias, credit, tie or source changed, an edition published | void, as today | end with it |
| The draft's words changed | held, and this is shown, as today | stand: the text agreed to is unchanged |
| An owner joins, or is active again | held | the others' stand; the new one is asked |
| An owner leaves, is removed or becomes inactive | held | theirs isn't asked for; the others' stand |
| *The preparer* leaves, is removed, or may not see all of it any more | void (`preparer_changed`), as today | end |
| An owner loses their key | held. Agreeing takes no key. If it is the preparer's: a new key, or another owner prepares | stand; or are asked anew |
| An owner doesn't agree, or doesn't answer | held, with no limit of time | the others' stand |
| The preparer is away or inactive | held | stand, until another owner prepares it |

**Never stuck for good.** An objection is met by a changed draft, or by its owner agreeing after all. An owner who stays silent or unwilling can leave, be removed by more than half of the owners (`bwh1tx`), or have their membership made inactive by an administrator. Where every owner is inactive, an administrator adds one (`wpe044`), but not to a member's own hidden project. *What remains:* of two owners, one unwilling one stops the case, since removing takes both. Bob was told this when he chose ("one owner who is away or unwilling stops every case").

**Nothing hidden is told.** All of it answers only who has joined the project; to everybody else it doesn't exist. An owner who may not see all of the case is told just that, as today (`unseen`), and can't agree (`case_unseen`), but can object. Who such an owner is, is told only to an owner who sees all of it, so that they can share what is missing or leave it out.

**No signature without all.** Whether all agree is asked in the very turn that signs or publishes, so nothing can come between.

## 2. What is asked: 25 notices, five requirements

| | Requirement | Notices (14) |
|---|---|---|
| **R1** | Each owner agrees to the prepared edition by an act of their own, takes it back, or says what they object to; it is in the record who agreed and when | `n75yfta4w` `n1xykp2kn` |
| **R2** | No signature and no publishing before all have agreed, asked again at the last moment; taken back, it stops | `nesq20sf9` `n3gjw62td` `npjh2vqbm` `nmvnje1z7` `nt3m7c9rt` `nqcm91cz4` |
| **R3** | They see what the signer sees, and how far a hidden project's thinking opens | `nhgkhejbg` |
| **R4** | The ceremony shows who has agreed and who is asked, and lets them | `n48ej0jmx` `n4tsh6yh6` `nhb9ja7tv` `n2fg3tvxe` |
| **R5** | The words: "An owner prepares the case and signs it" is wrong | `nebxk0z4n` |

`nqcm91cz4` is of publishing at a set time, which isn't built and comes after the beta by Bob's item 82. Here `ownersAgreed` is made to need no session, so that it can be asked then.

**11 fall away.** To be closed with the unit, by whoever opens it:

- `n0694nm29` (`v3y5jf`): a case is held while the other owners look at it: any owner is given text, warnings and documents (slice/case-preparation src/shown.ts:101-119).
- `n16kgeqdc` (`hcfewr`): the choice is told to everybody who has joined (`opens`, slice/case-preparation c.ts:394; ui/case src/ceremony-prepare.ts:193).
- `naeq9p6v8` (`hcfewr`), `n3rj1rahw` (`50fjkk`): slice/case-signing only passes the choice on; the thinking stands apart and is labeled (slice/case-document src/words.ts:576, src/content.ts:2138).
- `nmwff5egd`, `n8hch75c9` (`rab5ae`): both cite it for the warning that material came in today, which is unchanged (slice/case-check-forms c.ts:655; slice/case-checks src/notices.ts:197).
- `n0kpky5dx`, `nnztek7rx` (`v3y5jf`): only an example was added; neither package holds a case.
- `nnjbgs8dw` (`ybm701`): cited for who writes the account of the bias, an owner, as before (slice/case-drafts src/drafting.ts:194).
- `n0p9zqa7s`, `n65asyv7n` (`cg6zej`): no agreement belongs in either package. **But the notices of `cg6zej` ask for three other things too:** opinions that seem to make a claim, what is held against a claim, and which act is meant. So these two, with `n1xykp2kn`, `nmvnje1z7` and `n4tsh6yh6`, close only once units 12 and 13 and `act-named` are in; and so, for the first two things, do `nt3m7c9rt` and `nhb9ja7tv` (`tngehn`).

## 3. The design

**slice/case-preparation** (c.ts 56,097 bytes)
- `agreeToCase {project, preparation}`: an owner's session, the case `held` and seen whole. Refusals: `not_held`, `case_unseen`, and `agrees_by_signing` for the preparer. It asks no password and no key: the case isn't published by it.
- `withholdAgreement {project, preparation, objection}`: not to agree and to take back are one act, and the words are required (`zsh6r9`). `agreeToCase` ends it.
- `PreparedShown.owners`: each owner asked, with `agreed`, `objects` or `asked`, and when; `seesAll` only for who sees all. `readPrepared` gains, for owners, `objections`, and `bar` and `weighed`, the findings against it, as judged over this very text: today the page takes both from `checkCase`, which is of the case as the *reader* would sign it.
- `ownersAgreed(preparing, project, preparation, since)` answers at once, without a session: whether all asked have agreed, and none took it back after `since`.
- Two tables: `agreement`, a row for each act, never changed, exported; `agreement_words`. `expungeFromPreparation` reaches the objections too: its text widens, not its form.
- Items: a To-do `agreement_asked` to each owner who hasn't answered; a Status `owner_objects` to the other owners; a To-do `all_agreed` to the preparer, which no notice asks for, but nothing else tells them. Each leaves with its state.

**slice/case-checks:** `maySeeCase(checking, member, pins)`, from `maySeeAll` (src/seen.ts:38), for `seesAll`.

**slice/case-signing** (54,494 bytes)
- `owners_not_agreed` in `PublishRefused`, and so in `StoppedBy`; told to all who have joined. `ownersAgreed` is asked in `stillStands` (src/road.ts:125) with `null` as the case is signed, and with the time of signing as it is published; and in `mayGoOn` (src/carrying.ts:65) and `reasonToStop` (src/consumer.ts:32): no further file is carried, and the stop is written within the hour.
- `ToSign` gains `awaits`, who hasn't agreed, and is `ready` only where that is empty.
- `openRequests {project, preparation}`, a look for any owner: today only the preparer is shown the requests for comment still open (c.ts:388).

**app/plane** gives `slice/case-preparation` the reader of owners that it has (src/compose.ts:1002). **ui/case:** a section "The owners of this project", with agreeing after the whole page and the choice on the thinking; objections; "Sign" says who is still asked; for an owner who didn't prepare, strengths and warnings are drawn from the prepared text. **edge/words:** all of this, and `owners-say`. `ui/home` and `ui/feed` aren't opened.

| | **14a: the agreement** | **14b: the ceremony** |
|---|---|---|
| Does | R1, R2; R3 beneath the page; the words of the new codes | R3, R4, R5 |
| Packages | slice/case-checks, slice/case-preparation, slice/case-signing, app/plane, edge/words | ui/case, edge/words |
| Size | about 1,250 lines, half of them tests; 330,000 tokens | about 600 lines; 220,000 tokens |
| On `main` first | nothing still to come. Beside unit 11 it meets little; not beside 12 or 13, which open the same packages | 14a, 10d (the same files), then 12b and 13, which draw on the same pages |

Between the two, a project with several active owners can publish nothing. That does no harm while publishing is on hold; **the handoff's table of holds should name this unit**, since until 14a one owner can publish alone.

## 4. Unit 15: a timestamp held over an archive (`n7jbxzpjs`)

**What is asked.** A file cut from an archive carries the archive's co-attestation unchanged (`5amcbs`). A case doesn't show a timestamp held over the archive, and calls the file self-attested until one of its own comes.

**The smallest design.** The archive's timestamp is shown **only where the archive travels with the case** (`travels.container`), and where the file has none of its own. The attestation gains `over: "file" | "container"`, and no new fingerprint enters the case. The page says: "This timestamp is of the archive that the file was taken from." A reader can then check all of it: the token against the archive, and the file inside the archive. The checker judges the token over the container's digest (tool/case-checker src/check.ts:102), and refuses `container` where none travels.

**Where the archive stays behind,** all stays as today, and the file's own timestamp is asked for. Its reasons are a picture, something covered, contents not known, or an archive nobody fetched (`ContainerCarried`, slice/renditions c.ts:661). By its plain fingerprint, which the token holds too, somebody could test what the case leaves out, and no reader could check that the file was in it. Copies and sealed files never travel with an archive, so nothing changes for them. *Cost:* such a file is still said to have less than the team holds.

**Packages:** slice/case-evidence, case-facts, case-document, case-checks, case-judging, tool/case-checker with its specification, ui/published, edge/words. About 450 lines, 180,000 tokens, one worker. slice/case-facts is at 96,217 bytes on 1204: measure first. **Where:** after 12b, which changes the same files, and before a first case is signed. Beside 14b it meets only edge/words; not beside 13.

## 5. Where two readings are possible

None is truly Bob's: an entry or his items settle each, or little hangs on it. So there is no `q-14.md`. Tell him 1, 2 and 5 as readings.

1. **An owner who may not see all of the case.** (a) They can't agree until it is shared with them or left out; (b) they agree to what they can see; (c) they are shown the text all the same. *Recommended: (a):* `zsh6r9` says "having been shown the same text". (c) opens limited material before it is published. *Cost:* somebody must share it first.
2. **Does an owner who agrees also say that they have no undeclared tie?** `ebenw9` asks "each publishing member". (a) Only the publisher; (b) every owner, inside the team: about 80 lines. *Recommended: (a):* the publisher is the one who signs (item 67), and the case names nobody else. The page reminds the others to declare theirs. *Cost:* an owner with a hidden tie has a say, and nobody asked them.
3. **Prepared again, with nothing changed that a reader would notice.** (a) All are asked anew; (b) agreements pass over where only the time differs. *Recommended: (a),* "any change". *Cost:* many small causes void a case, and each asks everybody again.
4. **Taken back after the signature, then given again before the case is out.** (a) It stops; (b) it goes on. *Recommended: (a):* "then stops". *Cost:* one more signature.
5. **The same findings published from another project,** where the unwilling owner is no owner. A member may fork a project and is the fork's sole owner (`qywyxp`). *Recommended: left as it is:* Bob spoke of the owners of the case's project. *Cost:* an owner's no keeps findings out of this project's case, not out of every case. An entry on a published case's docket is no edition, and is signed by one owner, as today.
6. **A new warning after somebody agreed, the text unchanged.** (a) The agreement stands; (b) it ends. *Recommended: (a):* some warnings turn on the day alone, and what bears on the case voids it. *Cost:* the signer may read a warning that another owner didn't.
