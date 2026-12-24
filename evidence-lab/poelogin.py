import pty,os,sys,re,time,select,urllib.parse
pid,fd=pty.fork()
if pid==0: os.execvp('sh',['sh','-c','stty cols 4000 -echo; exec poe-code login'])
out=b'';sent=False;t=time.time()
while time.time()-t<20:
    r,_,_=select.select([fd],[],[],0.2)
    if r:
        try: d=os.read(fd,65536)
        except OSError: break
        if not d: break
        out+=d
    m=re.search(rb'https://poe\.com/oauth/authorize\?\S+',out)
    if m and not sent and b'paste' in out:
        u=urllib.parse.urlparse(m.group().decode().split('\x1b')[0]); q=urllib.parse.parse_qs(u.query)
        a=q['redirect_uri'][0]+'?'+urllib.parse.urlencode({'code':sys.argv[1],'state':q['state'][0]}); os.write(fd,(a+sys.argv[2].encode().decode('unicode_escape')).encode()); sent=True
_,st=os.waitpid(pid,0)
s=re.sub(rb'\x1b\[[0-9;?]*[A-Za-z]',b'',out).decode('utf8','replace'); print(s[:600]); print('....'); print(s[-700:]); print('exit',os.waitstatus_to_exitcode(st))
