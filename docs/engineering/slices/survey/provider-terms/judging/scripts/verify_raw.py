import hashlib,os,re,html
def text(u):
    h="cache/"+hashlib.sha1(u.encode()).hexdigest()
    if not os.path.exists(h): return ""
    b=open(h,"rb").read()
    if b[:4]==b"%PDF": return open(h+".txt",errors="replace").read() if os.path.exists(h+".txt") else ""
    if b[:2]==b"\x1f\x8b": return ""
    t=b.decode("utf8","replace")
    if "<html" in t[:3000].lower() or "<!doctype" in t[:300].lower():
        t=re.sub(r'<(script|style|svg|nav|head)\b.*?</\1>',' ',t,flags=re.S|re.I)
        t=re.sub(r'</?(p|li|h\d|div|tr|td|br|ul|ol|section|table)\b[^>]*>','\n',t,flags=re.I); t=re.sub(r'<[^<>]{1,400}>','',t)
    else: t=re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',t); t=re.sub(r'\n(?![\n\-*#|>]| *\d+\.)',' ',t)
    return html.unescape(t)
