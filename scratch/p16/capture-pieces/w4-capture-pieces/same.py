import re,subprocess
for p in ["capture","gathering","review","withholding"]:
    a=subprocess.run(["git","show",f":packages/intake/{p}/contract.ts"],capture_output=True,text=True,cwd="/home/user/w4-capture-pieces").stdout
    b=open(f"/home/user/w4-capture-pieces/packages/intake/{p}/contract.ts").read()
    a=a.replace("export declare const","export const")
    b=re.sub(r'import \{[^}]*\} from "\./src/declare\.ts";\n|import \{ later \} from "\./src/later\.ts";\n','',b)
    b=re.sub(r'\s*=\s*later\(\s*"\w+",?\s*\)|\s*=\s*\w+Impl(?=;)','',b)
    n=lambda s:re.sub(r'[\s,|]+','',s)
    x,y=n(a),n(b)
    print(p,x==y)
