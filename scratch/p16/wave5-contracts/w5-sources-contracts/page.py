import re
S='/tmp/claude-0/s/952222146101/scratchpad/wave5-contracts/w5-sources-contracts/'
store=open(S+'store-words.ts').read().strip()
page=open(S+'page.md').read().replace('@@STORE@@',store)
open('/home/user/w5-sources-contracts/docs/engineering/slices/port/owed/w5-sources-contracts.md','w').write(page)
