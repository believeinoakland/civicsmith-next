s=open('src/observed.ts').read()
i=s.index("/** A text with what is encoded in it"); j=s.index("/** How often an address may be encoded")
s=s[:i]+'''/** A text with each sign of it that is encoded written plainly, once; letters beyond ASCII part no address. */
const decoded = (text: string): string =>
  text.replace(/%([0-7][0-9a-f])/gi, (_, code: string) => String.fromCharCode(Number.parseInt(code, 16)));
'''+s[j:]
open('src/observed.ts','w').write(s)
