# A policy that one project keeps to itself (fourth report of `nzt3s5hmb`)

H: the policy, limited to project A (`restrictedTo`), its paper open. R: a rule. B: a project that may not see H.

## Firm or not: YES, it could make an outcome firm in B. The notice was wrong there.
Read in the code at c46d11361; no run. All in `slice/norm-answers`, which has no guard by the project's own sight:
1. **"In force", firm, by a repeal after the act.** R states no end, so B's papers leave it open. H repeals R from 2028. `uncountedOf` names nothing, since the repeal's letter and H's text are open papers; norms then reads R's end as "not before 2028" (`relationEnds`, `boundedAt`) and answers "in force" for 2026; `aloneOn` takes it. The outcome goes from "not known" to "followed" or "not followed".
2. **"Not in force", firm, by a repeal before the act.** The same; `answerCounts` asks the repeal's document alone, and `aloneCounts` says yes.
3. **"Binds", firm, by an adoption whose act is H.** `boundOn` counts the adoption by its document and H by its text, `saysHere` finds H in force: `bindsWithout` answers "binds".
4. **By H itself as the rule**, named in B by a member of both projects.
Only "not known" came of a later version or an override by H: each leaves something open.
**A leg of a case was never firm by it:** `boundOver` (`src/bound.ts`, `slice/case-checks`) holds each answer to the project's own sight (`boundTo`), and there H is absent. It read "undetermined" where B's record says "binds".

## The mend
What counts is asked by the project's own sight of the *norm* (`normOf`), beside the papers. `keptOf` (`src/kept.ts` in both packages) gives each norm kept from the project and each relation, override and adoption that names one; all go into what counts for nothing, before any document is asked of.

**Not by the notice's letter, since that is unsound.** "What `mayEndBy` doesn't name in the project's own sight counts for nothing" would also drop (a) a repeal whose letter B sees and whose event it doesn't: norms shows no relation with an unseen event, and R would read "in force", firm, against B's own paper (item nb0k0387x, ruling 1); (b) an event that H names and a visible adoption too. So it is asked of the norm, and of a fact by the norms that it names.

**Imposing and taking in** need nothing: only policies and commitments can be limited (`substrate/policies`, `restrictable`), they never impose, and only a law takes a norm in, and only a standard (`substrate/standards`). If such a one came to lead to a norm it would count for nothing by the same.

## The states
Act on 3 March 2026. "Kept": H limited to A. "Shared": to A and B, or released. Paper limited to A: nothing of H counted before either.

| H does to R | H's day | R in B, before | Kept, paper open or opened since: now | Shared, paper open; and in A |
|---|---|---|---|---|
| later version | before the act | not known | as without H | not known (two cover the day) |
| later version | after the act | as without H | as without H | as without H |
| repeal | before | **not in force** | as without H | not in force |
| repeal, R's end stated | after | in force | in force | in force |
| repeal, no end stated | after | **in force** | not known | in force |
| override | before | not known, or overridden once H binds the office | as without H | the same as before |
| override | after | in force | in force | in force |
| adoption of R by H | before | **binds** | as without H | binds |
| adoption by H of another edition | any | not known whether the first holds | as without H | not known |
| H is the rule | any | firm | not known, no outcome (`words_unread`) | firm |

A leg: each "as without H" was "undetermined" and is now what B's own sight says. Where the whole record tells otherwise, 1304's conflict stands beside it by itself, since `rule-apart.ts` compares the two sights.
A repeal whose event alone B may not see still leaves R open, by its letter: unchanged.
