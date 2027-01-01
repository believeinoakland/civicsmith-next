import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('packages/slice/understanding/src/dimension.ts',("  neighbours: neighbours(state),\n","""  neighbours: neighbours(state),
  // A hypothesis is a member's own, and stays with what it names as that stood when it went (`Look.sees`).
  // canon:tnxf4b — The removal of cited material is never silent
  removed: () => [],
"""))
sub('packages/slice/question-reading/src/start.ts',("    find: questionsFound(state),\n","""    // A hunch is a member's leg, seen still by how what it names stood when that went (`targetsSeen`).
    // canon:tnxf4b — The removal of cited material is never silent
    removed: () => [],
    find: questionsFound(state),
"""))
sub('packages/slice/contradiction/src/dimension.ts',
("import { type Candidate, candidateRead, isNoConflict, seesWhole, standingOf } from","import { type Candidate, candidateRead, isNoConflict, removedSeen, seesWhole, standingOf } from"),
("""import { PACKAGE_NAME } from "./names.ts";
""","""import { sidesWent, togetherOf } from "./given-way.ts";
import { PACKAGE_NAME } from "./names.ts";
"""),
("""/** The candidates one thing is an end of that a call may walk. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
function* walked(eyes: Eyes, node: string): Generator<Candidate> {""","""/** The candidates one thing is an end of that a call may see, dismissed ones apart: each that it may walk, or, with
 *  `lost`, each a side of which is held no more. */
// canon:f5jk3n — A connection the machine proposes carries only the grade the record earns from how the link is established
function* walked(eyes: Eyes, node: string, lost = false): Generator<Candidate> {"""),
("if (isNoConflict(one) || !seesWhole(eyes, one) || !eyes.isHeld(one.a) || !eyes.isHeld(one.b)) continue;",
"""if (isNoConflict(one) || !seesWhole(eyes, one)) continue;
    if ((eyes.isHeld(one.a) && eyes.isHeld(one.b)) === lost) continue;"""),
("""// canon:fhtf5y — There is one read across""","""/** What the call is told went of the conflicts at a thing that join it to nothing any more, a side having gone with a
 *  letter's file. */
// canon:tnxf4b — The removal of cited material is never silent
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function tensionsRemoved(state: ContradictionState, ctx: CallContext, node: string): readonly RemovedNote[] {
  if (bundlesGaveWay(state.given.record, ctx).size === 0) return [];
  const eyes = new Eyes(state, ctx);
  return togetherOf(
    [...walked(eyes, node, true)]
      .filter(({ id, at }) => sidesWent(state, id, at))
      .map(({ id }) => removedSeen(eyes, id)),
  );
}

// canon:fhtf5y — There is one read across"""),
("  rederive: (ctx","  removed: (ctx, { node }) => tensionsRemoved(state, ctx, node),\n  rederive: (ctx"),
("""import { sql } from "@civicsmith/kernel-store";
""","""import type { RemovedNote } from "@civicsmith/kernel-passages";
import { bundlesGaveWay } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
"""))
# test fakes
import subprocess,glob
for p in ['packages/kernel/dimension/test/support.ts']:
    sub(p,("neighbours: read, ...extra","neighbours: read, removed: () => [], ...extra"))
