import re
def sub(p,prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
f='packages/intake/fetch/'
sub(f+'src/render.ts',[("""    const digest = addressSha256 === null""","""    // Led to a copy, the archive may still answer with a refusal of its own, which a copy of a refusal can't be told from.
    const isServed = status !== null && status >= 200 && status < 300;
    const digest = addressSha256 === null"""),
("archivedAt: status === null ? null : archivedAt","archivedAt: isServed ? archivedAt : null")])
sub(f+'contract.ts',[(""" *  page's own instant never stands in for it. It is `null` too for a load that nothing answered, and for every load of a
 *  page its publisher served. */""",""" *  page's own instant never stands in for it. It is `null` too for a load answered with any status but one of success,
 *  since a copy of a refusal can't be told from the archive's own; for one that nothing answered; and for every load of
 *  a page its publisher served. */""")])
sub(f+'test/workers/render.cases.ts',[("""    w.net.on(lost, "unreachable");
    const parts = [rows, plain, gone].map""","""    w.net.on(lost, "unreachable");
    const refused = "https://data.example.org/refused";
    const unheld = `${WEB}/20190101000000id_/${refused}`;
    w.net.on(`${WEB}/20200102030405id_/${refused}`, { status: 302, headers: { location: unheld } });
    w.net.on(unheld, { status: 404 });
    const parts = [rows, plain, gone, refused].map"""),
("loads.map(({ address, archivedAt }) => [address, archivedAt])","loads.map(({ address, status, archivedAt }) => [address, status, archivedAt])"),
("""        [rows, "2020-03-01T00:00:00Z"],
        [plain, null],
        [gone, null],
""","""        [rows, 200, "2020-03-01T00:00:00Z"],
        [plain, 404, null],
        [gone, null, null],
        [refused, 404, null],
""")])
sub('docs/engineering/slices/port/owed/p16-fetch-archived.md',[("or `null` where that isn't known, and never the page's.","or `null` where that isn't known, and never the page's. A load answered with any status but one of success has `null` too, since a copy of a refusal can't be told from the archive's own refusal."),
("means that the archive's instant isn't known: it","means that the archive's instant isn't known, or, for a refusal, that it may be no copy at all: it")])
