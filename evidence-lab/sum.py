import json,sys
for l in open(sys.argv[1]):
    o=json.loads(l)
    if 'req' in o:
        b=o.get('body','')
        extra=''
        try:
            j=json.loads(b); 
            if 'messages' in j or 'input' in j: extra=' MODEL '+str(j.get('model'))+' TOOLS '+str([ (t.get('name') or t.get('function',{}).get('name') or t.get('type')) for t in j.get('tools',[])] )+' SYS '+json.dumps(j.get('system') or [m for m in (j.get('messages') or j.get('input')) if isinstance(m,dict) and m.get('role') in('system','developer')] or j.get('instructions'))[:300]+' MSG '+json.dumps((j.get('messages') or j.get('input')))[-400:]
            else: extra=' '+b[:160]
        except Exception: extra=' '+b[:160]
        print(o['req'],'|',(o.get('auth') or '')[:22],extra)
    elif 'dns' not in o: 
        if 'unanswered' not in o: print(o)
