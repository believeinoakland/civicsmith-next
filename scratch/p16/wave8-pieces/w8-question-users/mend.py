import re
def sub(p,a,b,n=1):
    s=open(p).read(); assert s.count(a)>=1,(p,a); 
    if n==1: assert s.count(a)==1,(p,a,s.count(a))
    open(p,'w').write(s.replace(a,b))
I='packages/slice/inquiry/'
sub(I+'src/life.ts','import { hiddenIn, standingNow } from','import { hiddenIn, isHunchHere, standingNow } from')
sub(I+'src/life.ts','''  | C.LegUncitable
  | FalsifierUnaccounted
  | FalsifierMalformed
  | C.TextMalformed;
''','''  | C.LegUncitable
  | C.HunchUncleared
  | FalsifierUnaccounted
  | FalsifierMalformed
  | C.QuestionOver
  | C.TextMalformed;
''')
sub(I+'src/life.ts','''  if (version.legs.length === 0) return refuse("version_legless");
  if (held.state !== "accepted") {''','''  if (version.legs.length === 0) return refuse("version_legless");
  // canon:crekvg — Clearing a hunch means the case still holds without it
  if (version.legs.some((leg) => !leg.hunch && isHunchHere(question, leg.target))) return refuse("hunch_uncleared");
  if (held.state !== "accepted") {''')
sub(I+'src/life.ts','''  const made = writeQuestion(state, tx, ctx, question, next);
  if (!made.ok) return refuse("text_malformed");
  if (accepted !== held) {''','''  const made = writeQuestion(state, tx, ctx, question, next);
  if (!made.ok) return refuse("question_over");
  if (accepted !== held) {''')
sub(I+'src/versions.ts','import { grouped, hiddenIn, isReadable, oweCited','import { grouped, hiddenIn, isHunchHere, isReadable, oweCited')
sub(I+'src/versions.ts','''  const legs = sets.value.legs.map((leg): Leg => (leg.by.by === "machine" ? { ...leg, by: byMember(ctx), at } : leg));
''','''  // One on what the question holds as a hunch, or withdrew as one never cleared, is written as a hunch.
  // canon:crekvg — Clearing a hunch means the case still holds without it
  const legs = sets.value.legs.map((given): Leg => {
    const leg = given.by.by === "machine" ? { ...given, by: byMember(ctx), at } : given;
    return !leg.hunch && isHunchHere(question, leg.target) ? { ...leg, hunch: true, stated: {} } : leg;
  });
''')
C=I+'contract.ts'
sub(C,''' *  longer: it is held as a hunch, and `clearHunch` says how it is cleared. */
''',''' *  longer: it is held as a hunch, and `clearHunch` says how it is cleared. Or a version to be concluded on has such a
 *  leg as none, being older than the hunch: another is written from it (`writeVersion`), in which it is a hunch. */
''')
sub(C,''' *  comes as it stands there, a hunch as a hunch, and is judged again as cited now. One taken from the machine's version
 *  becomes this member's, its role with it. A leg they may not see is not taken, and `legLeftBehind` says so. Rung:
 *  reversible, since it can be rejected and hidden. */
''',''' *  comes as it stands there, a hunch as a hunch, and is judged again as cited now. One on what the question holds as a
 *  hunch, or withdrew as one never cleared, is written as a hunch, a letter stated on it coming off. One taken from the
 *  machine's version becomes this member's, its role with it. A leg they may not see is not taken, and `legLeftBehind`
 *  says so. Rung: reversible, since it can be rejected and hidden. */
// canon:crekvg — Clearing a hunch means the case still holds without it
''')
sub(C,'''export type ConcludedElsewhere = "concluded_elsewhere";
''','''export type ConcludedElsewhere = "concluded_elsewhere";
/** The conclusion would make the question longer than the record holds of one. The member says in fewer words what would
 *  overturn it, or divides the question. */
export type QuestionOver = "question_over";
''')
sub(C,''' *  again as cited now. No strength, bar, hunch or project stands in the way: what is enough depends on what is to be
 *  done with it. It moves no project's stance, and no project's conclusion moves it. It never reverts by itself. Rung:
 *  reasoned; no machine concludes. */
''',''' *  again as cited now. No strength, bar, hunch or project stands in the way: what is enough depends on what is to be
 *  done with it. Only a version that has as evidence what the question holds as a hunch is refused (`hunch_uncleared`),
 *  accepted before or not. It moves no project's stance, and no project's conclusion moves it. It never reverts by
 *  itself. Rung: reasoned; no machine concludes. */
''')
s=open(C).read()
for start in ('export const concludeQuestion: Op<','export const concludeFor: ('):
    i=s.index(start); t=s[i:]
    t=t.replace('  | LegUncitable\n','  | LegUncitable\n  | HunchUncleared\n',1).replace('  | FalsifierMalformed\n','  | FalsifierMalformed\n  | QuestionOver\n',1)
    s=s[:i]+t
open(C,'w').write(s)
sub('packages/slice/citing/contract.ts','export type { ClaimMissing, ConcludedElsewhere, VersionNotAccepted } from','export type { ClaimMissing, ConcludedElsewhere, QuestionOver, VersionNotAccepted } from')
D='packages/slice/contradiction/contract.ts'
s=open(D).read()
i=s.index('/** The conclusion would make the question longer'); j=s.index('export type QuestionOver = "question_over";\n')+len('export type QuestionOver = "question_over";\n\n')
print(s[i:j]); s=s[:i]+s[j:]
s=s.replace('  HunchUncleared,\n  QuestionOpener,\n','  HunchUncleared,\n  QuestionOpener,\n  QuestionOver,\n',1)
open(D,'w').write(s)
A='packages/slice/contradiction-acts/contract.ts'
sub(A,'  QuestionOver,\n','')
Q='packages/slice/contradiction/src/questions.ts'
sub(Q,'''type ConcludeCode =
  | Extract<ReturnType<typeof concludeFor>, { readonly ok: false }>["code"]
  | HunchUncleared
  | "person_unacknowledged"
  | C.QuestionOver;
''','''type ConcludeCode = Extract<ReturnType<typeof concludeFor>, { readonly ok: false }>["code"] | "person_unacknowledged";
''')
sub(Q,'  type HunchUncleared,\n','')
