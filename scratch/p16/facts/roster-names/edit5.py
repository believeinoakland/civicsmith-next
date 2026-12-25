exec(open('/tmp/claude-0/s/952222146101/scratchpad/facts/roster-names/edit2.py').read().split("a0=open")[0])
s=open('src/roster/lines.ts').read()
i=s.index("// Seven digits or more, with the marks"); k=s.index("/** A line whose words are kept, without any number long")
s=s[:i]+'''// Seven digits or more, with the marks a telephone number is written with. Years and dates are written so too, and so is
// a number before a term's two years, "Local 107 17-19".
const LONG_NUMBER = /(?<![\\p{L}\\d.,$/])\\+?\\(?\\d(?:[\\s()–-]{0,2}\\d){6,}(?!\\d|[.,]\\d|\\p{L})/gu;
const YEARS =
  /^(?=.*\\b(?:19|20)\\d\\d\\b)(?:\\d{1,2}|(?:19|20)\\d\\d)(?:[\\s–-]+(?:\\d{1,2}|(?:19|20)\\d\\d))*$|\\s\\d\\d[–-]\\d\\d$/;

'''+s[k:]
open('src/roster/lines.ts','w').write(s)
sub('src/roster/staff-roster.ts',[
('''    if (left && surnameFirst(rw, right))
      return {
        rows: [{ line: t, why: "may_be_surname_first" }],
        paired: false,
        named: hasNameSpan(rw, right),
        surnameFirst: titleSpans(titles, left).length ? "titled" : "beside",
      };
''','''    // More words after another comma make a list, "Departments: Finance, Human Resources, IT", unless a title is there.
    const opening = left ? surnameFirst(rw, right) : null;
    const isTitled = titleSpans(titles, t).length > 0;
    if (opening && (opening.whole || (isTitled ? isSetOff(rw, right, opening.end) : /^\\s*[;(]/.test(right.slice(opening.end)))))
      return {
        rows: [{ line: t, why: "may_be_surname_first" }],
        paired: false,
        named: hasNameSpan(rw, right),
        surnameFirst: isTitled ? "titled" : "beside",
      };
'''),
])
sub('contract.ts',[('''stand beside its staff title or follow its colon: a''','''stand beside its staff title or are all that follows its colon: a''')])
