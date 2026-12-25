exec(open('/tmp/claude-0/s/952222146101/scratchpad/facts/roster-names/edit2.py').read().split("a0=open")[0])
sub('src/roster/lines.ts',[
('''/** Whether a string is one name printed surname first, or opens with one that a mark sets off, and is no unit's label:
 *  a person's line, which names no organization. */
export function isSurnameFirstLine(rw: RosterWords, s: string): boolean {
  if (isUnitLine(rw, s)) return false;
  const opening = surnameFirst(rw, s);
  return opening ? !!opening.whole || isSetOff(rw, s, opening.end) : !!givenAfterLongSurname(rw, s);
}''','''/** Whether a string may be one name printed surname first, or open with one that a mark sets off: a person's line,
 *  which names no organization, as "Parks, Recreation Commission" does. */
export function isSurnameFirstLine(rw: RosterWords, s: string): boolean {
  const opening = surnameFirst(rw, s);
  return opening ? !!opening.whole || isSetOff(rw, s, opening.end) : !!givenAfterLongSurname(rw, s);
}'''),
])
sub('src/roster/staff-roster.ts',[(''' before
 *  a mark, unless a kind of unit ends it. */''',''' before
 *  a mark. */''')])
