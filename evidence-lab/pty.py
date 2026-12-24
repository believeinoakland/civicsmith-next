# pty.py SECONDS [send@t ...] -- cmd : runs cmd at a terminal and prints what it shows, escapes stripped
import pty,os,sys,time,select,re,fcntl,termios,struct,signal
i=sys.argv.index('--'); secs=float(sys.argv[1]); sends=[(float(a.split('@')[0]),a.split('@',1)[1].encode().decode('unicode_escape')) for a in sys.argv[2:i]]
pid,fd=pty.fork()
if pid==0: os.execvp(sys.argv[i+1],sys.argv[i+1:])
fcntl.ioctl(fd,termios.TIOCSWINSZ,struct.pack('HHHH',50,int(os.environ.get('COLS','400')),0,0))
t=time.time(); out=b''
while time.time()-t<secs:
    r,_,_=select.select([fd],[],[],0.1)
    if r:
        try: d=os.read(fd,65536)
        except OSError: break
        if not d: break
        out+=d
        if b'\x1b[c' in d: os.write(fd,b'\x1b[?62;c')
        if b'\x1b[6n' in d: os.write(fd,b'\x1b[1;1R')
    while sends and time.time()-t>=sends[0][0]: os.write(fd,sends.pop(0)[1].encode())
try: os.kill(pid,signal.SIGKILL)
except: pass
s=out.decode('utf8','replace'); s=re.sub(r'\x1b\[[0-9;?<>=]*[ -/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()=>78MPX_^].?','',s)
open(os.environ.get("OUT","/tmp/claude-0/s/874049660826/scratchpad/p10-provider-programs/lab/pty.txt"),"w").write(s)
