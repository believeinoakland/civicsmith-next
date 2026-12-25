import re,sys
R='/home/user/w3-ai-use/'
P=R+'docs/engineering/slices/splits/contracts/'
def bind(paper,out,impl):
    s=open(P+paper).read()
    imps={}
    def f(m):
        name,ty=m.group(1),m.group(2)
        if ty.startswith('Op<'):
            v=f'OPS.{name}.op'; imps.setdefault('./src/declare.ts',set()).add('OPS')
        else:
            v=name+'Impl'; imps.setdefault(impl[name],set()).add(f'{name} as {name}Impl')
        return f'export const {name}: {ty} = {v};'
    s=re.sub(r'export declare const (\w+): (.*?);(?=\n(?:\n|$|/\*\*|//))',f,s,flags=re.S)
    assert 'declare const' not in s
    lines=''.join('import { '+', '.join(sorted(v))+f' }} from "{k}";\n' for k,v in sorted(imps.items()))
    # after the last import
    i=[m.end() for m in re.finditer(r'^import .*?;\n|^\} from ".*?";\n',s,flags=re.M)][-1]
    s=s[:i]+lines+s[i:]
    open(R+out,'w').write(s)
D='./src/declare.ts'
bind('slice-ai-accounts.ts','packages/slice/ai-accounts/contract.ts',{
 'AI_ACCOUNT_ID':D,'AI_ACCOUNTS_PACKAGE':D,'AI_PROGRAM_LOAN_PURPOSE':D,'AI_PROGRAM_SIGN_IN_PURPOSE':D,
 'gatewayKeys':'./src/gateway-keys.ts','openingStatement':'./src/openings.ts','AI_ACCOUNTS_READINGS':'./src/readings.ts',
 'startAiAccounts':'./src/start.ts','suggestionsReader':'./src/start.ts','accountsHeld':'./src/start.ts','registerUseOfAccounts':'./src/start.ts'})
bind('slice-ai-use.ts','packages/slice/ai-use/contract.ts',{'AI_USE_PACKAGE':D,'AI_USE_READINGS':'./src/readings.ts','startAiUse':'./src/start.ts','accountsForWork':'./src/start.ts'})
