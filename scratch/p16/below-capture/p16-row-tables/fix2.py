B='/home/user/p16-row-tables/packages/found/row-changes/'
def sub(f,*prs):
    s=open(B+f).read()
    for a,b in prs:
        assert s.count(a)==1,(f,a[:60],s.count(a)); s=s.replace(a,b)
    open(B+f,'w').write(s)
sub('src/table.ts',('''/** Words in little room, the same for the same words in any reading. */
const NOTHING: Pair = { high: 0, low: 0 };
const written = ({ high, low }: Pair): string => `${high}.${low}`;
const digestOf = (words: string): string => written(numberOf(words, NOTHING));
''','''const NOTHING: Pair = { high: 0, low: 0 };
const asText = ({ high, low }: Pair): string => `${high}.${low}`;
/** Words in little room, the same for the same words in any reading. */
const digestOf = (words: string): string => asText(numberOf(words, NOTHING));
'''),('words: written(words)','words: asText(words)'))
sub('contract.ts',(''' *  other table has them; or, where both have the same such words or none, by its place among as many tables with the
 *  same headings, the others of them unchanged, or, where its headings changed, among as many tables, the others with
 *  the headings and such words they had.''',''' *  other table has them; or, where both have the same such words or none, by its place: among as many tables with its
 *  headings and such words, the others of them unchanged; or, where its headings changed, among as many tables, the
 *  others with the headings and such words they had, and any with its own, old or new, unchanged.'''))
sub('CLAUDE.md',('holds counts and names only','holds counts, names and digests only'))
