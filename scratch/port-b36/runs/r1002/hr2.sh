ls h_*.pdf | xargs -P4 -I{} sh -c "timeout 100 node --max-old-space-size=110 hr.mjs $1 s {} 2>{}.err.s || echo {} s FAILED \$(grep -m1 -oE 'heap out of memory|Error.*' {}.err.s)"
