def sub(p,pairs):
    s=open(p).read()
    for a,b in pairs:
        assert s.count(a)==1,(p,s.count(a),a[:60]); s=s.replace(a,b)
    open(p,'w').write(s)
sub('packages/kernel/store/contract.ts',[
("""/** No restoration is open. */""","""/** No restoration is open; or, for a page not put back before, the one that is open is being closed. */"""),
("""or a scope's tombstones are not as many. Of a full-text
 *  table that keeps its own text only the number of rows tells. The restoration stays open: the copy is to be
 *  discarded, and another made. */""","""or a scope's tombstones are not as many. The
 *  restoration stays open: the copy is to be discarded, and another made. */"""),
("""/** Takes the restorer, and closes the restoration: it holds every table that travels or took rows, and every scope's
 *  tombstones, to what was put back, runs each table's outstanding migrations over its rows, and makes every full-text index again;
 *  all in one commit, or none of it. Tables rebuilt from others, but for such indexes, are empty until their owners
 *  rebuild them (`OwnerRebuild`). */""","""/** Takes the restorer, and closes the restoration, as much as one call may; it is called until it answers that the
 *  restoration is closed (`true`), and `false` says that it goes on. Every call first holds every table that travels or
 *  took rows, and every scope's tombstones, to what was put back, so what anything else wrote is found between two calls
 *  too. Then it runs each table's outstanding migrations over its rows, in the order the tables are declared, and once
 *  none is left, makes every full-text index of another table's rows again, so many rows at a time.
 *
 *  What a call did stays done, each step and each stretch of an index in a commit of its own, so a call broken off or a
 *  restart goes on after the last. Until it is closed the restoration is open, no further page is put back, one table's
 *  rows may be in the shape of a later step than another's, and an index may give a part of its rows: nothing else is to
 *  run over the copy. A refusal undoes nothing of what was done before it. After `migration_failed` the tables brought
 *  forward stay so and the step that failed changed nothing; asked again, it tries that step again.
 *
 *  `work` is what one call does at most, in rows: those of the tables whose steps it runs and those it indexes, where a
 *  row's text counts for more rows the longer it is; left out, a figure well within one stretch of storage work. One
 *  step of one table is never divided, and has a call of its own where its table holds more rows than that. Only the
 *  migration's own statements bound it, as when an update runs them over the same rows in an installed team, where all
 *  the outstanding steps of a package run in one commit.
 *
 *  Tables rebuilt from others, but for such indexes, are empty until their owners rebuild them (`OwnerRebuild`). */"""),
("""  restorer: Restorer,
) => Outcome<true, RestorationClosed | CopyDisturbed | MigrationFailed> = closeRestorationImpl;""","""  restorer: Restorer,
  work?: number,
) => Outcome<boolean, RestorationClosed | CopyDisturbed | MigrationFailed> = closeRestorationImpl;"""),
])
sub('packages/slice/restore/src/write.ts',[
("""        return refuse(closed.code);
      }
""","""        return refuse(closed.code);
      }
      if (!closed.value) return accept({ completed: null });
""")])
sub('packages/slice/restore/contract.ts',[
("""it was `refused`; its rows are being `written`; tables""","""it was `refused`; its rows are being `written`, and once they all are, brought forward; tables""")])
sub('packages/slice/looks/test/workers/leaving.cases.ts',[
("""  value(closeRestoration(restorer));""","""  while (!value(closeRestoration(restorer)));""")])
sub('tools/workers-test/copies.ts',[
("""  value(its.closeRestoration(restorer));""","""  while (value(its.closeRestoration(restorer)) !== true);""")])
sub('packages/kernel/store/CLAUDE.md',[
("""then `closeRestoration`, which finds whether anything else wrote meanwhile, a row changed as much as one added (triggers stand on each table while the restoration is open), and runs over the rows the migrations they had not had.""","""then `closeRestoration`, called until it answers that the restoration is closed: each call finds whether anything else wrote meanwhile, a row changed as much as one added (triggers stand on each table while the restoration is open, and count the rows added), then goes on with the migrations the rows had not had, a step at a time, and with the full-text indexes over other tables' rows, a stretch at a time (`src/restore.ts`, "closing", has the table of states).""")])
