# Lists, by package, the open notices on or below this unit's packages, without those it met. Run in the worktree, after main is merged in.
cd /home/user/w6-users-content
S=/tmp/claude-0/s/952222146101/scratchpad/wave6-pieces/w6-users-content
export NODE_USE_ENV_PROXY=1 CANON_TOKEN=proxy
L=$(git show --name-only --format= 34e56c140 c41e26823 -- packages | cut -d/ -f1-3 | sort -u | paste -sd,)
echo "$L"
node tools/canon/cli/canon.mjs notices --below $L > $S/below.txt 2>&1
MET=nc9mbjwqb,n0fy78zga,nz4zhhww6,nef1zrp7e,n1jxr3j7h,n4e454wrt,n6hvpf8t4,nd6nyqjsr,nn2qw49e3,nxtgz9jy1,nftb6qz2c,ne3wdazfm,ne355a6s9,n967ph92p,nnc7r9c5w
grep -E '^  [0-9a-z]{6}  ' $S/below.txt | MET=$MET perl -ne 'BEGIN{%m=map{$_=>1}split/,/,$ENV{MET}} /^\s+\w+\s+(\S+?)[:,]/; $p=$1; @i=grep{!$m{$_}} /\b(n[0-9a-z]{8})\b/g; print "- $p: ".join(", ",@i)."\n" if @i'
