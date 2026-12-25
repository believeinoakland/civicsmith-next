import subprocess
def ed(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
E='packages/slice/export/';R='packages/slice/restore/'
ed(E+'src/log.ts',
("    query(sql`INSERT INTO ${TALLY} (export, rows, markers, files, last_at) VALUES (${id}, 0, 0, 0, NULL)`);\n",""),
("/** Every export the log holds, those a copy put back here brought with it included; or those begun here alone. */\ntype Whose = \"all\" | \"begun_here\";\n",""),
("// The newest exports before a place in the log. Only an export begun here has a tally, since that does not travel.\n","// The newest exports before a place in the log.\n"),
("state: ExportState, whose: Whose, before","state: ExportState, before"),
(" AND (${whose === \"all\" ? 1 : 0} = 1 OR t.export IS NOT NULL)",""),
('pageOf(state, "all", Number','pageOf(state, Number'),
("(state: ExportState, whose: Whose): LogPage => pageOf(state, whose, FIRST","(state: ExportState): LogPage => pageOf(state, FIRST"),
('newestExports(state, "all")','newestExports(state)'))
subprocess.check_call(['git','checkout','origin/main','--',E+'src/tables.ts'])
ed(E+'src/items.ts',
('newestExports(state, "begun_here")','newestExports(state)'),
("each export begun here; and","each export the log holds, to a bound; and"))
ed(E+'contract.ts',
("""/** Takes nothing, and answers what every administrator is told: the newest exports, newest first, one from the moment it
 *  begins; the bound; and whether the log holds more. The queue shows each as an item (`EXPORT_BEGUN`), but for those
 *  the log brought with it from an earlier copy of the record, whose administrators were told there. Admitted to an
 *  administrator's session alone. */
""","""/** Takes nothing, and answers the notice every administrator's queue shows: the newest exports, newest first, one from
 *  the moment it begins; the bound; and whether the log holds more. Admitted to an administrator's session alone. */
"""),
("""/** An export was begun here: a Noticed item of the team's installation, one an export, keyed by its id, from the moment
 *  it begins, told to the administrators and answered to them alone; the newest `NOTICES_MAX`. It offers `exportLog`,
 *  which holds them all. No project sets it aside. It is worked out as `exportNotices` is, but for exports taken from an
 *  earlier copy of the record, before it was put back here, which are not told of anew. */
""","""/** An export was begun: a Noticed item of the team's installation, one an export, keyed by its id, from the moment it
 *  begins, told to the administrators and answered to them alone; the newest `NOTICES_MAX`, as `exportNotices` answers
 *  them. Those the log brought with it when a copy was put back are among them, the one that copy came from too. It
 *  offers `exportLog`, which holds them all. No project sets it aside. */
"""))
ed(E+'CLAUDE.md',
("for each export begun here, and","for each of the newest exports in the log, and"),
(" An export begun here is known by its tally, which does not travel, so a copy put back tells of none taken before."," The log travels, so in a copy put back administrators are told there too of the exports taken before."))
ed(R+'src/let-in.ts',
('import { runAt } from "./run.ts";','import { runAt, stepOf } from "./run.ts";'),
('import { LET_IN } from','import { LET_IN, LOG } from'),
("""/** The newest namings before a place,""","""/** The export this copy was put back from, `null` until that is completed. A purge of the whole store clears the
 *  restoration's row and never the log, whose newest row is then the one written here: none begins after a purge. */
function putBackFrom(state: RestoreState): string | null {
  const step = stepOf(state.query);
  if (step !== null && step !== "completed") return null;
  const [last] = state.query(sql`SELECT export FROM ${LOG} ORDER BY write_order DESC LIMIT 1`);
  return last === undefined ? null : String(last.export);
}

/** The newest namings before a place,"""),
("""  const here = runAt(state.query, "completed");
  const completed = here.ok ? here.value.manifest.export : null;
""","""  const completed = putBackFrom(state);
"""))
C=R+'test/workers/let-in.cases.ts'
ed(C,
("got in, and nothing told of in an earlier copy\"","got in, after a purge too, and the export the copy came from\""),
("""      assert.deepEqual(await shown(), [], "while the copy is put back it answers too");
      await giver.complete();
      assert.deepEqual(await shown(), [], "the export this copy came from was told of where it was taken");
""","""      const from = ["export_begun", "reduced_begun", undefined];
      assert.deepEqual(await shown(), [from], "while the copy is put back it answers too");
      await giver.complete();
      assert.deepEqual(await shown(), [from], "nobody is known to have been told of it where it was taken");
"""),
("""      const [item] = await queued(w, "admin");
""","""      const naming = async () => (await queued(w, "admin")).find(({ kind }) => kind.name === "first_in_named");
      const item = await naming();
"""),
("""      assert.deepEqual(await shown(), [["first_in_named", "entered", "ann"]]);
      assert.equal((await queued(w, "admin"))[0]?.id, item?.id, "it is the same item still");
""","""      const entered = [from, ["first_in_named", "entered", "ann"]];
      assert.deepEqual(await shown(), entered);
      assert.equal((await naming())?.id, item?.id, "it is the same item still");
      value(await purge(w.database, value(parseStoreName("queued-new")), { whole: true }));
      assert.deepEqual(await shown(), entered, "a purge of the whole store takes nothing told from the queue");
"""))
