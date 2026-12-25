exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('src/cutting.ts',[
('''  const isIt = (text: string, base?: string): boolean => {
    const whole = URL.canParse(text, base) ? new URL(text, base).href : text;
    return normalizeAddress(whole) === normal;
  };
''','''  const isIt = (text: string): boolean => normalizeAddress(text) === normal;
'''),
('''  return { varied, led, told: routed || [...sent, ...headers].some(({ value }) => isIt(value, servedFrom)) };''','''  // A source may name itself by its path alone.
  const told = [...sent, ...headers].some(({ value }) =>
    isIt(/^\\/(?!\\/)/.test(value) ? `${siteOf(servedFrom)}${value}` : value),
  );
  return { varied, led, told: routed || told };'''),
('''/** What of a row at another address keeps''','''/** The scheme and host of an address, as it is written once read. */
const siteOf = (address: string): string => /^[^:]*:\\/\\/[^/?#]*/.exec(normalizeAddress(address))?.[0] ?? address;
/** What of a row at another address keeps'''),
('''  // What was observed of a fetch names each host as an address is written once read.
  const host = URL.canParse(address) ? new URL(address).host : address;
''','''  // What was observed of a fetch names each host as an address is written once read.
  const host = siteOf(address).replace(/^[^:]*:\\/\\//, "");
'''),
])
