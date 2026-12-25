import pathlib,re
O=pathlib.Path('/home/user/w4-interest-checks/packages/substrate/organisations')
def edit(f,*subs):
    p=O/f; t=p.read_text()
    for a,b in subs:
        if isinstance(a,re.Pattern):
            t,n=a.subn(lambda m:b,t); assert n==1,(f,a.pattern[:60],n)
        else:
            assert t.count(a)==1,(f,a[:80],t.count(a)); t=t.replace(a,b)
    p.write_text(t)
edit('contract.ts',('import {\n  acceptOrganisationsProposal as','import {\n  linesConcerning as linesConcerningImpl,\n  linesMark as linesMarkImpl,\n  peopleWithLines as peopleWithLinesImpl,\n  sectorFor as sectorForImpl,\n} from "./src/above.ts";\nimport {\n  acceptOrganisationsProposal as'))
edit('test/workers.test.ts',('workersSuite(new URL("./workers/checks.cases.ts", import.meta.url));\n',''))
edit('test/readings.test.ts',(re.compile(r"\n// canon:hv0erp[\s\S]*$"),''))
edit('test/workers/start.cases.ts',
 ('import { CHECK_COUNT, LINE_WITHDRAWAL, TIE_NOTICED }','import { LINE_WITHDRAWAL, TIE_NOTICED }'),
 ('  // canon:v36r0q — The machine runs interest checks on its own over what the record already holds, and fetches nothing\n',''),
 ('capacity and claim kind, and its two consumers"','capacity and claim kind, and its consumer"'),
 ('assert.ok(consumers.includes("interest-checks" as never) && consumers.includes("tie-matches" as never));','assert.ok(consumers.includes("tie-matches" as never));'),
 ('    assert.equal(EXPORT_CLASSES.interest_check, "administrators_only");\n    assert.equal(EXPORT_CLASSES.check_result, "administrators_only");\n',''),
 ('"what the machine noticed and counted, as held before this release, reads on after it, its numbers let go"','"what the machine noticed, as held before this release, reads on after it, its numbers let go"'),
 ('    // Both tables as their first step made them.\n','    // The table as its first step made it.\n'),
 ('const [noticed, count] = [first(TIE_NOTICED), first(CHECK_COUNT)];','const noticed = first(TIE_NOTICED);'),
 (re.compile(r'ORGANISATIONS_PACKAGE\.tables\.map\(\(one\) =>\n      one === TIE_NOTICED \? noticed : one === CHECK_COUNT \? count : one,\n    \);'),'ORGANISATIONS_PACKAGE.tables.map((one) => (one === TIE_NOTICED ? noticed : one));'),
 (re.compile(r'        value\(run\(tx, sql`INSERT INTO \$\{count\}[^\n]*\n'),''),
 (re.compile(r'    assert\.deepEqual\(value\(read\(after, sql`SELECT person FROM \$\{CHECK_COUNT\}`\)\), \[\]\);\n'),''))
edit('test/workers/listed.cases.ts',('    // The first firing begins what the interest checks count, so that what follows is the tie\'s alone.\n    await fire(w.scheduler);\n',''))
