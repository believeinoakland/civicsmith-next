S=$(dirname $(readlink -f $0)); W=/home/user/six-filings-contracts
for p in filings counsel-packets; do u=${p/filings/lower}; u=${u/counsel-packets/upper}; [ -f $S/build_$u.py ] || continue
python3 $S/build_$u.py && cd $W && NODE_NO_WARNINGS=1 node_modules/.bin/biome format --stdin-file-path=packages/x/contract.ts < $S/$p.raw.ts > $S/slice-$p.ts 2>$S/$p.fmt.err; echo $p $(wc -c < $S/slice-$p.ts) bound $(python3 $S/bound.py $S/slice-$p.ts | wc -c); awk 'length($0)>124' $S/slice-$p.ts | grep -v '// canon\|^// |' | head -5; done
