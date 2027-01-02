// A file's fingerprint as a member reads it aloud (the contract's rule: the file's fingerprint).

// canon:91ph0h — `found/lawyer-file`: the sealed file for a lawyer, and the page that opens it
export function fingerprintGroups(fingerprint: string): readonly string[] {
  if (!/^[0-9a-f]{64}$/.test(fingerprint)) throw new Error("the fingerprint of a lawyer's file has another form");
  return fingerprint.match(/.{4}/g) ?? [];
}
