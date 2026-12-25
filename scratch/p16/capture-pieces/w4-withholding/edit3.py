exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-withholding/edit.py').read().split("sub('src/limiting.ts'")[0])
s=open('src/cutting.ts').read()
import re
s=s.replace('''  const isIt = isAddress(cut);
''','''  const isIt = isAddress(cut);
  // The host stands in every spelling of the address but an international one, and few rows hold it.
  const host = /^https?:\\/\\/([^/?#]*)/i.exec(cut.address)?.[1]?.toLowerCase() ?? "";
  const word = host.includes("xn--") ? "" : host;
''')
s=s.replace("removal FROM ${CANDIDATE}`","removal FROM ${CANDIDATE} WHERE instr(lower(removal), ${word}) > 0`")
s=s.replace("removals FROM ${REDACTION}`","removals FROM ${REDACTION} WHERE instr(lower(removals), ${word}) > 0`")
s=s.replace("ON r.redaction = a.redaction`","ON r.redaction = a.redaction WHERE instr(lower(a.reason), ${word}) > 0`")
open('src/cutting.ts','w').write(s)
