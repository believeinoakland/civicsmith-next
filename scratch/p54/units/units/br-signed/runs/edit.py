import sys
def sub(p,a,b):
    s=open(p).read(); assert s.count(a)==1,(p,a,s.count(a)); open(p,'w').write(s.replace(a,b))
g='packages/slice/docket-documents/src/going.ts'
sub(g,'''  const goingOf = states ? fileGoing(state, ctx, asked, copy) : null;
  const [prints, kind] = await Promise.all([
    printsOf(state, ctx, [asked], new Map()),
    goingOf === null ? null : kindOf(state, ctx, document, goingOf),
  ]);
''','''  const [prints, kind] = await Promise.all([
    printsOf(state, ctx, [asked], new Map()),
    states && as !== "reaction" ? kindOf(state, ctx, document, fileGoing(state, ctx, asked, copy)) : null,
  ]);
''')
sub(g,'''/** The file that would go of a document: its own, or the copy made of it; `null` where none does, or can now. */''','''/** The file that would go of a document: its own, or the copy made of it; `null` where none can now. */''')
sub(g,'''  const file = as === "reaction" ? null : captureOf(state, ctx, document);
  if (file === null) return null;
  if (!goes''','''  const file = captureOf(state, ctx, document);
  if (file === null) return null;
  if (!goes''')
sub(g,'''  // That it couldn't be read just now is said where nothing else stands in the way, and never passes for not being told.
  const isUnread = weighed.kind === "not_now" && bars.length === 0;
''','')
sub(g,'''    ...(isUnread ? [{ bar: "kind_not_read" } as const] : []),
''','')
sub(g,'''  return what === null ? { may: false, why: [{ bar: "document_gone" }] } : { may: true, ...what };
''','''  if (what === null) return { may: false, why: [{ bar: "document_gone" }] };
  // That it couldn't be read just now is said where nothing else stands in the way, and never passes for not being told.
  return weighed.kind === "not_now" ? { may: false, why: [{ bar: "kind_not_read" }] } : { may: true, ...what };
''')
k='packages/slice/docket-documents/src/kind.ts'
sub(k,'''/** Reads what kind of file would go, from the few bytes that say it. */''','''/** Reads what kind of file would go, from the few bytes that say it; of none that can go now it isn't known now. */''')
sub(k,'''  { copy, bytes: size }: Going,
): Promise<KindKnown> {
''','''  going: Going | null,
): Promise<KindKnown> {
  if (going === null) return "not_now";
  const { copy, bytes: size } = going;
''')
sub('packages/slice/docket-documents/src/state.ts','file would go (`kindOf`), `null` too where none does. */','file would go (`kindOf`), `null` too where none is to. */')
sub('packages/edge/words/src/words/outside/entry-screens.ts','Nothing in this file says what kind of file it is.',"This entry doesn't say what kind of file it carries.")
sub('packages/ui/published/src/docket.ts','''/** What kind of file an entry carries, as it was read in the file's own bytes, or that nothing there says so. It is no way
 *  to the file''','''/** What kind of file an entry carries, as it was read in the file's own bytes, or that the entry doesn't say. It is no way
 *  to the file''')
sub('packages/ui/published/test/docket-kind.test.ts','or that nothing in it says so, and neither','or that the entry does not say, and neither')
sub('packages/tool/case-checker/src/specification.ts',"gives the words for it, unless a machine alone read them. Where","gives the words for it. Words that a machine alone read give no day in either. Where")
c='packages/slice/case-facts/contract.ts'
sub(c,"a row by its sheet's number, or","a row by its number in its sheet, or")
