exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding/edit.py').read().split("sub('src/limiting.ts'")[0])
sub('src/cutting.ts',[
('kept === publicOf(address) ? address','normalizeAddress(kept) === normalizeAddress(address) ? address'),
('([^/?#]*)/i.exec(cut','([^/?#:]*)/i.exec(cut'),
])
sub('src/values.ts',[('''/** How much a value takes where it is kept as JSON. */
export const bytesIn = (value: unknown): number => new TextEncoder().encode(JSON.stringify(value)).length;
''','''/** How many bytes a value takes where it is kept as JSON, in UTF-8. */
export function bytesIn(value: unknown): number {
  let bytes = 0;
  for (const character of JSON.stringify(value)) {
    const point = character.codePointAt(0) ?? 0;
    bytes += point < 0x80 ? 1 : point < 0x800 ? 2 : point < 0x10000 ? 3 : 4;
  }
  return bytes;
}
''')])
