sp-2: the flaw nw503j0v2 is mended. Branch claude/sp-2, commit aa19ac619, on claude/sp-1 (its pull request 759 was not merged when I began). Not pushed, no pull request.

WHAT WAS DONE
- Acts of substrate/norms that keep a member's own reason: declareNorm (superseding a norm is declaring one), recordForce, recordKnownThrough, writeRelation, writeOverride, withdrawFact (all four kinds of fact), releaseNorm; and takeUpInNorms, which runs the first, second or fourth. The package has no UPDATE or DELETE at all, so nothing in it cuts or expunges any of these. holdPortion keeps no reason.
- All now read it by one function, memberReason in /home/user/sp-2/packages/substrate/norms/src/shapes.ts, which refuses one that begins with a web address (text_malformed, field "reason"), as releaseNorm did. A reason that merely contains an address is taken.
- (d) No caller in product code gives norms a reason the program wrote: law, standards, policies, judgments and norm-binding each hand on the member's argument. What policies passes on is untouched. slice/content has nothing of these refusals (it refuses its own, words_malformed), and is untouched.
- edge/words: one pair of words, used for norms, law, standards, policies, judgments and norm-binding, whose acts pass the refusal on. The policies words named opening a policy alone. In test/read.ts, substrate/norms leaves the list of packages that share the general sentence, since it has its own.
- Test: one case in test/workers/relations.cases.ts, over the six acts besides release, which had its own.
- docs/engineering/slices/port/owed/sp-2.md; one line in the package's CLAUDE.md.

CHECKS
- `pnpm check packages/substrate/norms packages/edge/words`: passed, 159 tasks, 0 failed. Biome clean on both. Key lists up to date.

CONTRACT
- TextMalformed: its comment alone (every reason kept here, not a release's only), and it cites pv4be6. 91,265 bytes. Users: edge/words (changed here), ui/find, judgments, law, norm-binding, policies, standards. Must act: none; `canon merged --dry-run` raises no notice.

NOTICES
- To close with the pull request's number: nw503j0v2 (mended); n5sep5vrt (nj9e72) and nn163337z (2hwcny), which ask nothing here: both are about figures and amounts, which norms doesn't hold, and neither is cited in the package.
- Raised: nrw7nje68 on substrate/norm-binding (recordAdoption): its own adoptions, impositions, benchmark declarations, withdrawals and proposals set aside keep such a reason. Seen in the code, not run.

LEFT, NOT DONE
- Twelve more substrate packages keep members' reasons and none asks beginsWithAddress: analysis, calendar, datasets, entities, interest-checks, judgments (a proceeding's facet), money, obligations, organisations, people, ties, time. Found by a search alone; I did not judge whether any of them cuts or expunges a reason later, so I raised no notices. By rule 7 each one where nothing does is owed a flaw notice: somebody must look. It is in owed/sp-2.md.

TECHNICAL DECISIONS
- One refusal, not told apart: the facts name the field, not which cause. Tradeoff: the member reads all the causes in one sentence; in return no new code, and it is as releaseNorm does.
- The words for norm-binding and judgments name the cause for all their acts, though their own reasons aren't refused yet (norm-binding: nrw7nje68; judgments: above). Tradeoff: until then the sentence lists a cause those acts don't have; without it, a refusal passed on from norms would go unexplained.
- A place searched, a records request's reference and a citation are not reasons, so an address there is still taken: the notice and pv4be6's refusal speak of reasons. Tradeoff: an address typed as a place searched stays as typed.

QUESTIONS FOR BOB: none.
