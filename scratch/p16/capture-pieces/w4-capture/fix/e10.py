exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
s=open('src/observed.ts').read()
i=s.index("/** Whether an address, or one within it however often"); j=s.index("const isPlace")
s=s[:i]+'''/** The user name or password of an address itself, with a scheme before it or none and any number of slashes; and of one
 *  within it, which a colon and a slash show. */
const LOGIN = /^\\s*(?:[a-z][a-z0-9+.-]*:)?[\\\\/]*[^\\\\/?#]*@|:[\\\\/]+[^\\\\/?#&]*@/i;
/** Whether an address, or one within it however often encoded, carries a user name or a password. */
function carriesLogin(address: string): boolean {
  let text = address;
  for (let i = 0; i <= ENCODED_MOST; i += 1) {
    if (LOGIN.test(text)) return true;
    const plain = decoded(text);
    if (plain === text) return false;
    text = plain;
  }
  return false;
}
'''+s[j:]
open('src/observed.ts','w').write(s)
