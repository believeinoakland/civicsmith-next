import json,subprocess,sys
S=sys.argv[1]
d=dict(title="slice/operations and slice/following take capture's new handles; a stop of our own is no failure of the source; the archive worker is bound",head="claude/w4-capture-users-watch",base="main",body=open(S+"/body.md").read())
r=subprocess.run(["gh","api","repos/believeinoakland/civicsmith-next/pulls","--input","-","--jq",".number,.head.sha"],input=json.dumps(d),text=True,capture_output=True);print(r.stdout,r.stderr)
