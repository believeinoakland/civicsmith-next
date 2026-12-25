import re,sys
R='/home/user/w6-users-content/'
def sub(f,*prs):
    p=R+f; s=open(p).read()
    for a,b in prs:
        n=s.count(a)
        if n!=1: sys.exit(f'{f}: {n} x {a[:80]!r}')
        s=s.replace(a,b)
    open(p,'w').write(s)
C='packages/slice/content/'
# sources: the handle of text
for f,n in [('src/covering.ts',2),('src/making.ts',1)]:
    p=R+C+f; s=open(p).read(); a='passageParts(state.given.acquiring,'; assert s.count(a)==n,f
    open(p,'w').write(s.replace(a,'passageParts(state.given.text,'))
sub(C+'src/viewer.ts',('citedFacts(state.given.acquiring,','citedFacts(state.given.text,'))
sub(C+'src/start.ts',
 ('''const { acquiring, record, scheduler, withholding } = state.given;''','''const { record, text, withholding } = state.given;'''),
 ('''    [
      "intake-acquisition",
      () => registerReadingListener(acquiring, (tx, changed) => readingChanged(state, tx, changed)),
    ],
''','''    ["intake-text", () => registerReadingListener(text, (tx, changed) => readingChanged(state, tx, changed))],
'''),
 ('''    ["kernel-scheduler", () => registerConsumer(scheduler, copiesConsumer(state))],
  ];
''','''  ];
  if (state.isCopying) each.push(["kernel-scheduler", () => registerConsumer(state.copying.scheduler, copiesConsumer(state))]);
'''),
 ('const each: readonly (readonly [string, () => Registered])[] = [','const each: (readonly [string, () => Registered])[] = ['),
 ('''): Outcome<Contents, RegistrationRefused | ProvisionCode, Detail> {
  const state = new ContentState(start);
''','''): Outcome<Contents, CopiesGivenInPart | RegistrationRefused | ProvisionCode, Detail> {
  const forCopies = [start.derived, start.capturing, start.scheduler].filter((given) => given !== undefined);
  if (forCopies.length === 1 || forCopies.length === 2) return refuse("copies_given_in_part");
  const state = new ContentState(start);
'''),
 ('''  Contents,
  PlaceFinding,
''','''  Contents,
  CopiesGivenInPart,
  PlaceFinding,
'''),
 ('''/** What of a refusal goes past an op: the thing acted on; the bound a place lies outside; and why a document is out of
 *  use, `null` where it is not. */''','''/** What of a refusal goes past an op: the thing acted on; what is wrong with a place; and why a document is out of use,
 *  `null` where it is not. */'''),
 ('''function told(refusal: PlaceFinding, on: string, heldFrom: string | null): OffendingItems {
  const { bounds } = refusal;
''','''function told({ outside, facts }: PlaceFinding, on: string, heldFrom: string | null): OffendingItems {
'''),
 ('''    ...(bounds === undefined ? {} : { outside: bounds }),
''','''    ...(outside === undefined ? {} : { outside }),
    ...(facts === undefined ? {} : { facts }),
'''),
)
sub(C+'src/declare.ts',('"file-safety", "acquisition"]','"file-safety", "text", "acquisition"]'))
sub(C+'src/state.ts',
 ('''  /** Has the alarm set for the work content now owes. */
  async arm(): Promise<void> {
    await arm(this.given.scheduler);
  }
''','''  /** Whether content was started with what makes copies. */
  get isCopying(): boolean {
    const { derived, capturing, scheduler } = this.given;
    return derived !== undefined && capturing !== undefined && scheduler !== undefined;
  }

  /** What makes the copies. An item of a copy asks for it first, so that one asked where none is made writes nothing. */
  get copying(): Required<Pick<ContentStart, "derived" | "capturing" | "scheduler">> {
    const { derived, capturing, scheduler } = this.given;
    if (derived === undefined || capturing === undefined || scheduler === undefined)
      throw new TypeError("content: no copy is made here, since it was started without what makes one");
    return { derived, capturing, scheduler };
  }

  /** Has the alarm set for the work content now owes. */
  async arm(): Promise<void> {
    await arm(this.copying.scheduler);
  }
'''))
for f,a,b,n in [('src/kinds.ts','state.given.capturing','state.copying.capturing',3),('src/copies.ts','state.given.derived','state.copying.derived',3)]:
    p=R+C+f; s=open(p).read(); assert s.count(a)==n,(f,s.count(a)); open(p,'w').write(s.replace(a,b))
sub(C+'src/listening.ts',
 ('''import type { Contents, StalePosition } from "../contract.ts";''','''import type { Contents, StalePosition } from "../contract.ts";'''),
 ('''/** Joins the transaction in which acquisition changes a document's reading. A reading that gave no chain marks
 *  nothing: it found nothing better than what there was. */
export function readingChanged(state: ContentState, open: Transaction, changed: ReadingChanged): void {
  const tx = state.join(open);
  const { document, before, now, pictures } = changed;
  const chain = canonicalOf(now.chain);
  if (chain !== null)
    markStale(state, tx, document, { rests: "reading", canon: null }, canonicalOf(before?.chain ?? null), chain);
''','''/** A change of a document's reading, whose `now` is `null` where its text was cleared. */
type Changed = Omit<ReadingChanged, "now"> & { readonly now: ReadingChanged["now"] | null };

/** Joins the transaction in which a document's reading changes. The chains alone say what is marked: one reading may be
 *  told of again with another chain, as more of its pages land, and a piece is at an address of the whole chain,
 *  whichever pages those are. A reading that gave no chain marks nothing, for it found nothing better than what there
 *  was; a text cleared marks all that rested on it. */
export function readingChanged(state: ContentState, open: Transaction, changed: Changed): void {
  const tx = state.join(open);
  const { document, before, now, pictures } = changed;
  const chain = canonicalOf(now?.chain ?? null);
  if (now === null || chain !== null)
    markStale(state, tx, document, { rests: "reading", canon: null }, canonicalOf(before?.chain ?? null), chain);
'''),
)
sub(C+'src/places.ts',
 ('''  type ExtentBounds,
  type ExtentUnreadable,
''','''  type ExtentBounds,
'''),
 ('''type PlaceRead = Outcome<Extent, PlaceMalformed, PlaceFinding>;
''','''type PlaceRead = Outcome<Extent, PlaceMalformed, PlaceFinding>;
type Unread = Exclude<ReturnType<typeof readExtent>, { readonly ok: true }>;
'''),
 ('''/** An extent given from outside, `null` being the whole, or why it is none. */
''','''const PASSAGES = named("@civicsmith/found-passages");
const fault = (field: string, reason: string): PlaceFinding => ({
  facts: [
    { name: "field", value: field },
    { name: "reason", code: reason, owner: PASSAGES },
  ],
});

/** The field of a place that cannot be read, and why; of a value that is no place at all there is none to name. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
function unread(refused: Unread): PlaceFinding {
  switch (refused.code) {
    case "extent_unreadable":
      return {};
    case "extent_field_invalid":
      return fault(refused.field, refused.fault);
    case "extent_unproduced":
      return fault("kind", refused.code);
    case "extent_not_user_space":
      return fault("space", refused.code);
    case "extent_ref_missing":
      return fault("ref", refused.code);
  }
}

/** An extent given from outside, `null` being the whole, or why it is none. */
'''),
 ('''  if (!read.ok) return refuse("place_malformed", { bounds: read as ExtentUnreadable });
  if (written(read.extent).length > PLACE_CHARS_MAX) return refuse("place_malformed");
''','''  if (!read.ok) return refuse("place_malformed", unread(read));
  const size = written(read.extent).length;
  if (size > PLACE_CHARS_MAX)
    return refuse("place_malformed", {
      facts: [
        { name: "size", value: size },
        { name: "bound", value: PLACE_CHARS_MAX },
      ],
    });
'''),
 ('''  if (!bounds.ok) return refuse("place_outside", { bounds });
''','''  if (!bounds.ok) return refuse("place_outside", { outside: bounds });
'''),
 ('''import { accept, refuse } from "./outcome.ts";
''','''import { named } from "./names.ts";
import { accept, refuse } from "./outcome.ts";
'''),
)
