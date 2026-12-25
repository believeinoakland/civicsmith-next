def sub(f,*prs):
    s=open(f).read()
    for a,b in prs:
        if a not in s: raise SystemExit(f'{f}: missing {a[:100]!r}')
        s=s.replace(a,b)
    open(f,'w').write(s)
sub('notices.ts',
 ("""/** The item what remains is to the call, or `null` where it is none of theirs. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
async function itemOf(state: InboxState, ctx: CallContext, { holder, removals }: Held): Promise<Item | null> {
  const view = new View(state, ctx);
  const row = holder.is === "inbox_item" ? itemRow(state, holder.id) : null;
  if (holder.is === "inbox_item" ? row === null || !view.item(row) : !seesHeld(state, ctx, holder.id)) return null;
  const removed = removalTold(state, view, removals);
  if (removed === null) return null;
  const addressed = addressedTo(state, view, ctx, holder);
  if (addressed === null) return null;
""","""type Told = { readonly removed: Row; readonly addressed: Item["addressed"] };

/** Which removal the call is told of beside what remains, and to whom that is addressed, or `null` where it is told of
 *  none. */
// canon:etn4a5 — Expunging is under the same authority as release and redaction, and discovery is met by prompt recorded action
function toldOf(state: InboxState, ctx: CallContext, { holder, removals }: Held): Told | null {
  const view = new View(state, ctx);
  const row = holder.is === "inbox_item" ? itemRow(state, holder.id) : null;
  if (holder.is === "inbox_item" ? row === null || !view.item(row) : !seesHeld(state, ctx, holder.id)) return null;
  const removed = removalTold(state, view, removals);
  if (removed === null) return null;
  const addressed = addressedTo(state, view, ctx, holder);
  return addressed === null ? null : { removed, addressed };
}

/** The removals the call is told of because a document still holds the bytes: a file that waits stays behind where a
 *  team's copy is put back, and a document's holders are there still. */
export const toldByDocuments = (state: InboxState, ctx: CallContext): readonly Row[] =>
  heldStill(state)
    .filter(({ holder }) => holder.is === "document")
    .flatMap((held) => toldOf(state, ctx, held)?.removed ?? []);

/** The item what remains is to the call, or `null` where it is none of theirs. */
async function itemOf(state: InboxState, ctx: CallContext, held: Held): Promise<Item | null> {
  const told = toldOf(state, ctx, held);
  if (told === null) return null;
  const { holder } = held;
  const { removed, addressed } = told;
"""),
)
