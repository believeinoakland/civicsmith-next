import re,html
def norm(s):
    s=html.unescape(s); s=re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',s); s=re.sub(r'<[^<>]{1,300}>',' ',s)
    s=s.replace("\u2060","").replace("\u200b","")
    s=re.sub(r'\\u([0-9a-fA-F]{4})',lambda m:chr(int(m[1],16)) if not 0xd800<=int(m[1],16)<0xe000 else ' ',s).replace('\\"','"').replace("\\n"," ")
    s=html.unescape(s); s=re.sub(r'<[^<>]{1,300}>',' ',s)
    return "".join(ch for ch in s.lower() if ch.isalnum())
