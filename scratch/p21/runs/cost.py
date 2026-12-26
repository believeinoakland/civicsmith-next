# this session's own context: tokens of its last request
import json,glob,os
f=max(glob.glob('/root/.claude/projects/-home-user-civicsmith-next/*.jsonl'),key=os.path.getmtime); t=0
for l in open(f):
  try: u=json.loads(l).get('message',{}).get('usage')
  except Exception: continue
  if u: t=u.get('input_tokens',0)+u.get('cache_read_input_tokens',0)+u.get('cache_creation_input_tokens',0)
print(t)
