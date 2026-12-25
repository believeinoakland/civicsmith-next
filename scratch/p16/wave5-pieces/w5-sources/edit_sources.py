import re
p='docs/engineering/slices/splits/contracts/intake-sources.ts'
s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
a=s.index('// On paper alone:'); b=s.index('import type {',a); s=s[:a]+s[b:]
r('''by whom and when, whose words
// stay behind in a reduced one.''','''by whom and when, whose words
// stay behind.''')
r('''the words that show it genuine, and why a member said so, travel in a complete copy as they are, being told to
 *  every reader of the document.''','''the words that show it genuine, and why a member said so, stay behind in every copy.''')
r('''as the member stated it; or, in a team's copy put back that left the
 *  words behind, by what kind of thing alone''','''as the member stated it; or, in a team's copy put back, which left the
 *  words behind, by what kind of thing alone''')
open('/tmp/claude-0/s/952222146101/scratchpad/wave5-pieces/w5-sources/paper.ts','w').write(s)
