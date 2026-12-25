import re
def sub(p,*prs):
    s=open(p).read()
    for a,b in prs:
        assert s.count(a)==1,(p,a,s.count(a)); s=s.replace(a,b)
    open(p,'w').write(s)
sub('packages/slice/find/contract.ts',
('''/** A watch the caller themselves set, and a flag for a second look, with who raised it, when and their words. The first
 *  is told to nobody else in any way; the second to whoever sees the item. */
// canon:25nyjs — A watch mark is read back only to the member who set it
export type Marks = {
  readonly watched: boolean;
  readonly flagged: { readonly by: Actor; readonly at: Instant; readonly note: string } | null;
};''','''/** A watch the caller themselves set, and an open flag for a second look, with who raised it, when and their note. The
 *  first is told to nobody else in any way; the second to whoever sees the item. `flagged` is `null` for none. Of a note
 *  expunged `note` is `null` and `expunged` says by whom, when and on what ground; of any other `expunged` is `null`.
 *
 *  A flag whose note is expunged stands as any other: what it is on is listed, narrowed to and counted the same. A note
 *  is shown here and nowhere looked in: no search finds a thing by its words, held or expunged. */
// canon:25nyjs — A watch mark is read back only to the member who set it
// canon:2aj7dr — A flag for a second look is seen by everyone who may see the item, and any of them who contributes clears it
// canon:2fvj3r — Expunging
export type Marks = {
  readonly watched: boolean;
  readonly flagged: {
    readonly by: Actor;
    readonly at: Instant;
    readonly note: string | null;
    readonly expunged: { readonly by: Actor; readonly at: Instant; readonly ground: ExpungeGround["ground"] } | null;
  } | null;
};'''),
('''/** Takes the handle and the reader `slice/following` offers, and registers it;''','''/** Takes the handle and the reader `slice/watches` offers, and registers it;'''),
)
sub('packages/slice/find/CLAUDE.md',('`registerMarks` (`slice/following`)','`registerMarks` (`slice/watches`)'))
sub('packages/slice/find/test/workers/support.ts',
('''what is watched, by whom, and flagged. */''','''what is watched, by whom, and
   *  flagged; and of what is flagged, whose note is expunged. */'''),
('''    flagged: new Set<string>(),
''','''    flagged: new Set<string>(),
    noteExpunged: new Set<string>(),
'''),
('''                  flagged: above_.flagged.has(one) ? { by: actor("bo"), at: at(START), note: "look again" } : null,
''','''                  flagged: !above_.flagged.has(one)
                    ? null
                    : {
                        by: actor("bo"),
                        at: at(START),
                        ...(above_.noteExpunged.has(one)
                          ? { note: null, expunged: { by: actor("cy"), at: at(START), ground: "confidential" } }
                          : { note: "look again", expunged: null }),
                      },
'''))
sub('packages/slice/find/test/workers/scope.cases.ts',
('''  "with no slot filled a focus and marks''','''  // canon:2fvj3r — Expunging
  // canon:r36beb — "Find in this", and browse
  "a flag whose note is expunged is listed and counted as before, says who removed it, and no note's words find anything":
    async (state, env) => {
      const w = await world(state, env);
      const one = await w.note({ title: "Culvert" });
      await w.note({ title: "Weir" });
      w.slots.flagged.add(one);
      const only = { only: "flagged" } as const;
      const seen = async () => {
        const { items, total } = await listing(w, { only }, "bo");
        const found = await searched(w, "look again", { only }, "bo");
        assert.deepEqual(
          found.lanes.flatMap((lane) => (lane.searched ? lane.hits : [])),
          [],
        );
        assert.deepEqual(idsOf(await searched(w, "culvert", { only }, "bo"), "team"), [one]);
        return { ids: items.map(({ id }) => String(id)), total, flagged: items[0]?.marks?.flagged };
      };
      const held = await seen();
      assert.deepEqual([held.ids, held.total, held.flagged?.note, held.flagged?.expunged], [[one], 1, "look again", null]);
      w.slots.noteExpunged.add(one);
      const { flagged, ...after } = await seen();
      assert.deepEqual(after, { ids: [one], total: 1 });
      assert.deepEqual([flagged?.by, flagged?.at, flagged?.note], ["bo", held.flagged?.at, null]);
      assert.deepEqual([flagged?.expunged?.by, flagged?.expunged?.ground], ["cy", "confidential"]);
    },

  "with no slot filled a focus and marks'''))
sub('packages/app/plane/src/compose.ts',
('''  kept(registerMarks(finding, marksReader(following)));
''','''  // `marksReader` doesn't tell yet of a note expunged, by whom and on what ground.
  const marks = marksReader(following);
  kept(
    registerMarks(finding, {
      marked: marks.marked,
      marksOf: (ctx, ids) =>
        marks
          .marksOf(ctx, ids)
          ?.map(({ watched, flagged }) => ({
            watched,
            flagged: flagged === null ? null : { ...flagged, expunged: null },
          })) ?? null,
    }),
  );
'''))
sub('packages/edge/words/src/words/screens.ts',
('''  "screen.find.flag-stood": {''','''  "screen.find.flag-note-removed": { en: "their note was removed for good by {member}" },
  "screen.find.flag-stood": {'''))
sub('packages/ui/find/src/find-browse.ts',
('''import {
  act,
''','''import { codeWord } from "@civicsmith/edge-words";
import {
  act,
'''),
('''/** What was marked on something: the member's own watch''','''type Flagged = NonNullable<NonNullable<Listed["marks"]>["flagged"]>;

/** Why somebody asked for a second look, in their words; or, of a note removed for good, by whom, when and on what
 *  ground. */
// canon:2fvj3r — Expunging
const noteOf = ({ note, expunged }: Flagged): View | null =>
  expunged === null
    ? note && written(note)
    : together(
        said({ key: "screen.find.flag-note-removed", values: { member: asText(expunged.by) } }),
        called(", "),
        moment(asText(expunged.at)),
        called(". "),
        said(codeWord("store", expunged.ground)),
      );

/** What was marked on something: the member's own watch'''),
('''          marks.flagged.note === "" ? null : written(marks.flagged.note),
''','''          noteOf(marks.flagged),
'''))
