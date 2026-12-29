# Verification: the kernel's rows of what levels 4 and 5 ask

Read against the canon, the contracts of the eight changed packages and of their dependencies, and the four standards. The packages' own tests were not run again. New probes ran in workerd and in Node, under the scratch folder `b8-kernel` (`rec/p.cases.ts`, `cred/p.cases.ts`, `fuzz.ts`).

## Defects

**V1. A cascade set off through a hold on a hidden project, by a caller who does not see that project, writes in it and answers its id.**
`packages/kernel/record/src/cascade.ts:147` (`bundleSeen(hold, ctx.sight, source) !== null`).
Before this change a bundle source was looked for with `liveOf`, which first asks whether the caller sees the hold's own project. `bundleSeen` skips a project the caller does not see and goes on to the team-wide scopes, so a team-wide source is now accepted there. The line for a row (`:149`) still asks `visible(ctx.sight, reach.project)`; this one does not.
Evidence: probe `p1`. Bo sees project B alone; the hold is opened on A; the source is a team-wide note that a case in A cites. The answer is `ok`, `flagged: []`, `projectsRead: ["PRJ-2026-0001"]`, and the case in A carries the flag. The same call with a row as its source is refused in `test/workers/held.cases.ts:447`.
Breaks: `ckmj2n`, `yw3b6b` (a hidden project answers as an id that names nothing). The contract of `cascade` does not say that the hold's own project must be seen, and should. No test has it.

## Gaps

**V2. One withdrawal flags the same bundle twice, once more after its re-evaluation was recorded, and comes back to the scope it began in.**
`packages/kernel/record/src/cascade.ts:152` and `:40` (`keepCascade`); `packages/kernel/record/src/cascade-feed.ts:88-98`; contract at `packages/kernel/record/contract.ts:1818-1835`.
`cascade` on a source held elsewhere keeps a second entry, in its own scope's feed, for an event the source's scope may have fed already. A replay knows a cascade by its cause, source and instant, so the two are strangers to each other. `cascade` itself has no guard against being repeated.
Evidence: probe `p2`. The corpus sets off `upstream_retraction` on a note; it is replayed in meaning and flags a term; the term's re-evaluation is recorded; meaning then sets off the same event on the same source. The term is flagged again. Called once more, it answers the term as flagged once more. Replayed back into the corpus, meaning's entry reaches the corpus's own citer a second time (`later` holds the same event).
A further cost, read from the code (`citedAt`, `cascade-feed.ts:114`): what began to cite the source between the first cascade and the second is flagged as if it had been told of nothing.
Breaks: the intent of `replayCascade`'s promise ("not flagged again, re-evaluated since or not") and of `jhfs3f`; `aef3q8` (a flag comes of an event, and here there was one). The builder's report names two feeds as a cost (decision 6), but the contract tells no caller of it. `slice/inquiry`'s consumer `inquiry-cascades` is delivered at least once and does both: it replays feeds and flags for editions.
At the least, the contract must say when to replay and when to set off, and that `cascade` is not safe to repeat. No test sets off one event in both scopes.

**V3. A context for a member away keeps, opens, replaces and destroys the team's sealed secrets.**
`packages/kernel/credentials/src/sealed.ts:260` (`keepSecret`), `:324` (`openable`), `:369` (`replaceSecret`), `:413` (`destroySecret`).
Evidence: probe `cred/p.cases.ts`. With the context `awayCredentials` leads to, `keepSecret` with `member: null` is accepted and says `keptBy: "ann"`; `openSecret` reveals it; `replaceSecret` and `destroySecret` are accepted and say `replacedBy` and `destroyedBy` `"ann"`. A member's own secret is refused, since a session is asked for.
Breaks: `xrdpye`; the promise of `CallContext` (`packages/kernel/ops/contract.ts:100`) that such a context "only reads"; attribution, as Ann did none of it. The builder's decision 2 names `keepSecret` alone.
The file is another worker's: it is listed for them. Until it is changed, ops' contract should not say more than is enforced.

**V4. A member away can put work in the team's queue.**
`packages/kernel/work/src/kernel.ts:117` (`ask`), `:259` (`askForWork`).
The change refuses the hand-over to the assistant (`:147`) and not the asking: `askForWork` under such a context gives the request to the member's route, which keeps it durably. Shown by reading: `ask` never looks at `ctx.away`, and no test asks for work with `ctxs.away`.
Breaks: `xrdpye`; `CallContext`'s "only reads". Either refuse it, or throw as the record does.

**V5. `kernel/provenance` takes a member away for the member's own act.**
`packages/kernel/provenance/src/register.ts:78`, `src/chain.ts:389` and `:433`, `src/expunge.ts:47`: each asks `ctx.class === "interface"` with no session and no `away`.
So a registration, a receipt or an expunging under this context would be accepted as that member's own. Read, not run. The builder's report names `expungeDocument` and none of the others.
Breaks: `xrdpye`. The package was left out of the task, others being at work in it: it is listed for them.

## Standards

**V6.** `packages/kernel/work/contract.ts:231-232`: the doc comment of `RunNotMembers` ends in a line holding only `*`, left by the rewording. Breaks the form of a contract item's comment (`xh1y8s`).

## Looked for and not found

- An away context admitted from anything a request can carry, or reaching an op, a dry run, `needs` or `offered`: refused, and tested. It says what the member's session sees, custody included, at each admission; a deactivated member and an unknown handle are refused. `positionReader` asks again at each read.
- A write of the record that does not pass `writeReach`: there is none that takes a context.
- A passage cited where the reader answers `NotCitable`, by the live version or a named one: refused after the sight, so a hidden document is still `passage_unknown`. An unlisted reason refuses too.
- A source in another scope that the caller may not see: refused as unknown, and in no feed. A source written in the same transaction is still found (probe `p3`). One deleted is refused, its deletion being in the feed (`p5`).
- A derived file removed for another package: the key holds the package's name, whose form lets no two names meet.
- `frontMatterCarries` against writing and reading back: 300,000 random texts of quotes, marks, spaces and control characters, no disagreement; none of them was one it cannot carry, which the package's own test shows.
- `ownMatterReader` and `activeProjectReader`: as `wg6fqw`, `m9mq7p`, `c8ww8a` and `d43k4p` say.
- Citations added by the change: each has its entry's present title. No old ids, foreign SQL or TODOs.
