import json
for l in open('t.log'):
    o=json.loads(l)
    if 'v1/' in o.get('req',''):
        try: j=json.loads(o['body'])
        except Exception as e: print('cut'); continue
        s=json.dumps(j.get('input') or j.get('messages'))
        print(o['req'].split('/')[-1], j.get('model'), [t.get('name') or t.get('function',{}).get('name') or t.get('type') for t in j.get('tools',[])], 'SYS', s[:150], '...', s[-200:])
