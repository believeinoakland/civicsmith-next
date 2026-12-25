import re
def sub(p, pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:80])
        s=s.replace(a,b)
    open(p,'w').write(s)
sub('observed.ts',[
('''/** A digest of all that a receipt would state of an arrival but its instant: one that states nothing else than an
 *  earlier one has no receipt of its own. */
export const saidOf = (filing: C.DocumentFiling, by: Actor | null): string =>
  sha256(canonicalJson([filing.observed, filing.evidence, filing.letter, by] as unknown as JsonValue));
''','''/** A digest of all that is stated of an arrival but its instant, whether its bytes came unprotected with it, which no
 *  receipt states and its letter goes by: one that states nothing else than the latest receipt has none of its own. */
export const saidOf = (filing: C.DocumentFiling, by: Actor | null, unprotected: boolean): string =>
  sha256(canonicalJson([filing.observed, filing.evidence, filing.letter, by, unprotected] as unknown as JsonValue));
'''),
('''/** Whether an address, or one within it however often encoded, carries a user name or a password. */
function carriesLogin(address: string): boolean {
  let text = address;
  for (let i = 0; i < 4; i += 1) {
    if (/:\\/\\/[^/?#\\s]*@/.test(text)) return true;
    try {
      const plain = decodeURIComponent(text);
      if (plain === text) return false;
      text = plain;
    } catch {
      return false;
    }
  }
  return false;
}
''','''/** A text with what is encoded in it decoded once, and what can't be left as it is. */
const decoded = (text: string): string =>
  text.replace(/(?:%[0-9a-f]{2})+/gi, (run) => {
    try {
      return decodeURIComponent(run);
    } catch {
      return run;
    }
  });
/** How often an address may be encoded within another and still be looked for. */
const ENCODED_MOST = 4;
/** Whether an address, or one within it however often encoded, carries a user name or a password: its own, with a scheme
 *  before it or none and with any number of slashes; or that of one within it, which a colon and a slash show. */
function carriesLogin(address: string): boolean {
  if (/^\\s*(?:[a-z][a-z0-9+.-]*:)?[\\\\/]*[^\\\\/?#]*@/i.test(address)) return true;
  let text = address;
  for (let i = 0; i <= ENCODED_MOST; i += 1) {
    if (/:[\\\\/]+[^\\\\/?#&]*@/.test(text)) return true;
    const plain = decoded(text);
    if (plain === text) return false;
    text = plain;
  }
  return false;
}
'''),
])
