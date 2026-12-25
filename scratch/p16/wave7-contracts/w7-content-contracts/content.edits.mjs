export const head = `// The contract of \`slice/content\`: the unit everything cites. A piece of content is a part of one captured document, up
// to the whole, named by an address computed from the capture, the part and how its text was made. It comes into being
// when somebody first marks, types or cites it, is never rewritten, and keeps resolving after the document is read
// again. Here a member finds the passages of a document, what each says and how far it can be trusted, types what a
// machine could not read, attests a text against the page, and asks whether it still stands in a newer copy. Here too
// are a member's firsthand observations, which are content they wrote.
//
// What was read of a document, page by page, is \`intake/text\`'s; its files as they came, and the safe view of them, are
// \`intake/file-safety\`'s; a redacted copy is a document of its own, which \`intake/withholding\` makes. What is made from
// a document and is no evidence, as a picture of a part, a translation, or the copy a published case carries, is
// \`slice/renditions\`'. Legs, narrowing and the notices to whoever cites a passage are the citing package's. It lives in
// the corpus.
//
// The same bytes may be held as several documents, one open and others limited to a member's projects, and an address
// names bytes, not a document. So a piece is one of one document, named by both (\`PieceNamed\`), and what is known of it
// in one (who made it, its attestations, whether it is stale) shows in no other.
//
// A document the call may not see answers exactly as one that is not held, in every item that takes a context, and is
// left out of every list and count. A document held out of use gives no text, whatever was read before. No answer names a
// question, a project, a finding or a run that cites a passage or had it made.
`;

export const comments = {
  "a piece of content": `// What a piece goes through, and one test walks it. No row of a piece is ever changed: that it is stale, and that its
// document or observation is out of use, withdrawn or gone, stands beside it; and whether it is of the current reading
// (\`current\`), and what it may claim, is worked out at each asking.
//
//   held              what happens                                    then held
//   nothing           its place is searched for, or looked at         nothing
//   nothing           it is marked, typed or cited                    current, with its words as they are now
//   any               the same place is marked or cited again, and    the same piece, as it was
//                       its document's chain is the piece's
//   current           its document is read to another chain           stale, and every attestation of its text with it
//   current           its text is cleared, or a picture's words are   the same
//   stale             its document comes back to the piece's chain    stale, and current; a stale attestation stays so
//   stale, current    another chain again, or its text is cleared     stale, and told again (\`staleAfter\`)
//   any               a reading gives the same chain, or is refused   as it was
//   any               an attestation of it is made or withdrawn       as it was; what it may claim is another at once
//   any               its document goes out of use, or comes back     as it was, its words withheld meanwhile
//   any               its observation is withdrawn                    as it was, earning nothing, and never cited anew
//   any               its document or observation is expunged         nothing, but that something was removed
//
// A typing, an image cited as itself, the rows of a register's kept file and a member's own account rest on no reading,
// and none makes them stale.
`,
  "a member's own account": `// What an observation goes through. Its words never change, and there is no way back from any of these.
//
//   held              what happens                                    then held
//   nothing           its author records it                           standing, seen by the team or kept to a project
//   kept              it is opened (\`openObservation\`)                seen by the team, standing or withdrawn as it was
//   standing          its author withdraws it                         withdrawn: read as before, marked; earns nothing
//   any               its author leaves the team                      as it was: nobody can withdraw it, and an owner
//                                                                       of its project may open it
//   any               it is expunged                                  nothing, but that it was removed, by whom, why;
//                                                                       whoever keeps its id is told in that commit
`,
};

const START = `/** What content is given at startup: its store handle; the handles of the team's review of captures, of what is withheld
 *  and removed, of file safety, text, acquisition, provenance and ties; its holds on ops and on the record, bound with
 *  \`OBSERVATION\`; the readers of the contribute capability, of a member's place in a project, of active members and of a
 *  project's owners; the team's jurisdiction, in whose zone a member's dates are read; whether an active profile lists a
 *  kind of lawful demand; the clock and the randomness. */
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export type ContentStart = {
  readonly store: PackageStore;
  readonly reviewing: Reviewing;
  readonly withholding: WithholdingActs;
  readonly safety: FileSafety;
  readonly text: TextKeeping;
  readonly acquiring: Acquiring;
  readonly provenance: Provenance;
  readonly ops: PackageOps;
  readonly record: RecordHold;
  readonly contribute: ContributeReader;
  readonly position: PositionReader;
  readonly activeMember: ActiveMemberReader;
  readonly owners: ProjectReader;
  readonly ties: Ties;
  readonly jurisdiction: () => Jurisdiction;
  readonly demandKnown: (kind: string) => boolean;
  readonly clock: Clock;
  readonly randomness: Randomness;
};`;

export const whole = { ContentStart: [START, "the handles by their packages of today; `text` beside `acquiring`; `derived`, `capturing` and `scheduler` go, which the copies alone used"] };

export const replace = {
  CONTENT_PACKAGE: [
    [`an expunging. Passages with the words kept of them, typings, attestations, the marks on photos and the secrets that
 *  seal originals' fingerprints are exported; what is waiting to be made and the record of copies never are. No table says what cites a passage, or for what it was
 *  made. */`,
     `an expunging. Passages with the words kept of them, typings, attestations and observations are exported; what was
 *  expunged under a litigation hold is, for administrators only. No table says what cites a passage, or for what it was
 *  made. */`, "the tables of the copies are renditions'"],
  ],
  startContent: [
    [`gives acquisition its reading listener (\`registerReadingListener\`), so that in the
 *  transaction that changes a document's reading every piece whose text rested on the earlier chain is marked stale;
 *  gives capture \`forgetContent\` (\`registerDocumentForgetter\`); registers with the record who may open an observation
 *  to the team; registers its consumer; provides every op below;`,
     `gives \`intake/text\` its reading listener (\`registerReadingListener\`), so that in
 *  the transaction that changes a document's reading, or clears its text, every piece whose text rested on the earlier
 *  chain is marked stale; gives \`intake/withholding\` \`forgetContent\` (\`registerDocumentForgetter\`); registers with the
 *  record who may open an observation to the team; provides every op below;`, "the packages that hold the slots today; a text cleared; the consumer is renditions'"],
    [`fills the slots below. Capture is given this package's name among those that must forget a
 *  document (\`CaptureStart.forgetters\`).`,
     `fills the slots below. This package is among those that must forget a document
 *  (\`WithholdingStart.forgetters\`). It has no consumer: nothing here waits to be done.`, "the same"],
    [`A new reading marks a piece stale, and the attestations of its text with it, only where its own chain is another
 *  now, so a reading that gave the same chain marks none, and one that gave none, having failed, marks none either;
 *  stale is never undone. Where a document comes back to a chain it had before, its pieces of that chain are again
 *  those of its current reading (\`current\`), though they stay marked stale.`,
     `It goes by the chains told (\`ReadingChanged\`), never by which reading it is, since one reading is told of again as
 *  more of its pages land. The pages told spare no piece: every address is of the document's whole chain. A new reading
 *  marks a piece stale, and the attestations of its text with it, only where its own chain is another
 *  now, so a reading that gave the same chain marks none, and one that gave none, having failed, marks none either.
 *  Where a text is cleared, or the words of a picture, every piece that rested on them is marked then. Stale is never
 *  undone. Where a document comes back to a chain it had before, once cleared too, its pieces of that chain are again
 *  those of its current reading (\`current\`), though they stay marked stale.`, "wave 6: a reading told by its chain and pages, and cleared"],
    [`

 *  \`content-copies\` makes`.replace("\n\n", "\n *\n"), null, null],
  ],
  contentRebuild: [
    [` No table of it is made from others. The copies of photos and of members'
 *  documents, whose files never leave, are made again by the consumer as each document comes into use there. */`,
     ` No table of it is made from others. */`, "the copies are renditions'"],
  ],
  PlaceMalformed: [
    [`the detail names the fault. */`, `or it is longer than a place is. The refusal
 *  tells as facts the field that cannot be read and why, or the place's length and the most there may be. */`, "`nc9mbjwqb`: an op's caller gets the detail (`RefusalFact`)"],
  ],
  PlaceOutside: [
    [`the detail carries the figure it
 *  lies outside (\`OutsideBound\`). */`, `the refusal carries what it lies outside, with
 *  the figure where there is one (\`outside\`). */`, "`nc9mbjwqb`: the field in which an op's caller gets it"],
  ],
  PlaceWithoutText: [
    [`The whole document can still be cited, an image
 *  cited as itself, and what a part says typed. */`, `The refusal tells as a fact which it is, by the
 *  codes of \`WordsAbsent\`: \`no_text\`, where all of it was read, or \`not_read\`, so that nothing says whether it holds
 *  any. The whole document can still be cited, an image cited as itself, and what a part says typed. */`, "wave 6: no text told from not read"],
  ],
  PlaceFinding: [
    [`/** What a typed refusal of a place carries: \`found/passages\`' finding. */`, `/** What a refusal of a place tells beyond its code, in the form in which an op's refusal does (\`RefusedWhy\` of
 *  \`kernel/ops\`), so that whoever asks passes it on as it is. It is told only of a document the call may see. */`, "`nc9mbjwqb`: one form, that reaches an op's caller"],
    [`export type PlaceFinding = {
  readonly bounds?: AsData<ExtentUnreadable | Exclude<ExtentBounds, { readonly ok: true }>>;
};`, `export type PlaceFinding = Pick<RefusedWhy, "outside" | "facts">;`, "the same"],
  ],
  NotCitableNow: [
    [`while it is read again the reading held answers. A source`, `while it is read again the reading held answers, and once its
 *  text was cleared nothing is until it is read anew. A source`, "wave 6: a text cleared"],
  ],
  RowPlaces: [
    [`reader reads one: whether it is one; how many`, `reader reads one: whether it is one, from the commit that files it as one, as \`RegisterFiles\` of \`intake/text\` has it;
 *  how many`, "one fact, answered alike to both who ask it"],
  ],
  ContentShown: [
    [`whether the file hides any of it; whether its words are of more than its place`, `whether the file is known to hide any of it, \`false\` never saying that all of it shows; whether more stands at its
 *  place than was read, or may (\`readInPart\`): of a piece of the current reading as it is now, of any other as it was
 *  when the piece was made; whether its words are of more than its place`, "wave 6: `PassageText.read`, and what `hidden` doesn't say"],
    [`  readonly wordsWider: boolean;`, `  readonly readInPart: boolean;
  readonly wordsWider: boolean;`, "the same"],
  ],
  WordsAbsent: [
    [`its document holds no text there; or its words`, `its document holds no text there, all that stands there having been read; nobody read what stands
 *  there, or it was not legible, so that nothing says whether it holds any; or its words`, "wave 6"],
    [`with
 *  \`pictureOf\``, `with
 *  \`pictureOf\` of \`slice/renditions\``, "the item's package"],
    [`"cited_as_itself" | "no_text" | "not_kept"`, `"cited_as_itself" | "no_text" | "not_read" | "not_kept"`, "the same"],
  ],
  WordStretch: [
    [`whether the file hides it; and whether`, `whether the file is known to hide it; and whether`, "wave 6: `false` doesn't say that it shows"],
  ],
  ContentWords: [
    [`\`intake/acquisition\`'s`, `\`intake/text\`'s`, "the item's package"],
  ],
  QuoteAbsent: [
    [`letter for letter but for its spacing. */`, `letter for letter but for its spacing. Where
 *  the place was read only in part the refusal tells so as a fact, since they may stand in what was not read. */`, "wave 6"],
  ],
  NothingToAttest: [
    [`a place with no text, or`, `a place with no text or whose text nobody read, or`, "wave 6"],
  ],
  attestText: [
    [`raises no piece outside it. Admitted`, `raises no piece outside it; and where the place was read only in part, for the words given and never that they are
 *  all. Admitted`, "wave 6"],
  ],
  SurvivalUntold: [
    [`nobody has read it, or it is still being read; its reading was refused whole; it
 *  holds no text to look in, as a picture nobody has typed from; it was read`, `nobody has read it, as a picture whose words no engine read, or it is still being read; its
 *  reading was refused whole; it was all read, and holds no text to look in; it was read`, "wave 6: no text told from not read"],
    [`being cited as itself, or they were not kept;`, `being cited as itself or its place holding none that was read,
 *  or they were not kept;`, "the same"],
  ],
  Survival: [
    [`These letters grade a likeness and no evidence. */`, `Only what was read is
 *  compared: of what a place shows besides (\`readInPart\`) no grade says anything. These letters grade a likeness and no
 *  evidence. */`, "wave 6"],
  ],
  expungeObservation: [
    [`What cites it is flagged first, as a gated deletion flags it. The`, `What cites it is flagged first, as a gated deletion flags it. The packages that keep its id beside it forget it in the
 *  same transaction (\`registerObservationForgetter\`), and the others are told by \`observationsChangedAfter\`. The`, "`2tmbhk`: OWED.md, the registration and the feed"],
    [`\`intake/capture\`'s
 *  \`expungeDocument\``, `\`intake/withholding\`'s
 *  \`expungeDocument\``, "the item's package"],
  ],
  Content: [
    [`whether those are of more than its place, as \`ContentShown\` has it;
 *  whether it is stale, and whether it is the current reading's all
 *  the same (\`ContentShown\`); whether`, `whether more stands at its place than was read, and whether those are of more than its place, as \`ContentShown\` has
 *  both; whether it is stale, and whether it is the current reading's all the same (\`ContentShown\`); since when it rests
 *  on an earlier reading, \`null\` where it does not; whether`, "wave 6, and OWED.md: since when a piece rests on an earlier reading"],
    [`  readonly wordsWider: boolean;`, `  readonly readInPart: boolean;
  readonly wordsWider: boolean;`, "the same"],
    [`  readonly current: boolean;`, `  readonly current: boolean;
  readonly earlierSince: Instant | null;`, "the same"],
  ],
  staleAfter: [
    [`returns the pieces marked stale
 *  since, in order, with the position to read on from; one the document came back to is there again when its reading is
 *  replaced again.`, `returns the pieces marked stale
 *  since, by a new reading or a text cleared, in order, with the position to read on from; one the document came back to
 *  is there again when its reading is replaced again.`, "wave 6: a text cleared"],
  ],
  passageReader: [
    [`document whose first reading has not ended, nothing`, `document whose first reading has not ended, or whose text was cleared since, nothing`, "wave 6"],
  ],
  forgetContent: [
    [`its pieces with
 *  their words, typings, attestations with what was compared, marks, and the record of its copies, whose files the
 *  consumer then removes. It is given to capture's \`registerDocumentForgetter\``, `its pieces with
 *  their words, its typings, and its attestations with what was compared. It is given to \`registerDocumentForgetter\` of
 *  \`intake/withholding\``, "marks and copies are renditions'; the slot's package"],
  ],
};
// The paragraph on the consumer goes whole.
replace.startContent.pop();
export const cut = { startContent: [["\n *\n *  `content-copies` makes", "it wants no wake. */", " */"], ["// canon:m7q03v", "// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start\n", ""]] };

export const move = { ProjectNotJoined: { section: "a member's own account", before: "ObservationStated" } };

export const add = [
  { after: "observationsExpungedUnderHold", why: "OWED.md, for slice/standing, and slice/find", text: `/** What a package does of an observation that is expunged: it removes all that it keeps of it, by its id. It is given the
 *  open transaction, which it joins, the observation, the ground, the member and what the litigation hold's check
 *  answered; it awaits nothing, and a throw undoes the expunging whole. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export type ObservationForgetter = (
  tx: Transaction,
  observation: ObservationId,
  ground: ExpungeGround,
  by: Actor,
  hold: HoldAnswer,
) => void;
/** The package registered one already. */
export type ObservationForgetterRegistered = "observation_forgetter_registered";
/** Takes the handle, the name of a package of the corpus that keeps the ids of observations, and what it does as one is
 *  expunged, and registers it; there is one for each package. A package of another scope cannot join the transaction,
 *  and reads \`observationsChangedAfter\`. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export declare const registerObservationForgetter: (
  contents: Contents,
  owner: PackageName,
  forget: ObservationForgetter,
) => Outcome<true, ObservationForgetterRegistered>;` },
  { after: "registerObservationForgetter", why: "OWED.md, for slice/contradiction", text: `/** A position in the feed of observations withdrawn and expunged. Positions only increase, and follow the clock, so that
 *  none tells how many there were, and a team's copy put back goes on past every one read before. */
// canon:m3nb22 — A count is a disclosure
export type ObservationPosition = Branded<number, "ObservationPosition">;
/** That an observation was withdrawn, or expunged, and then on what ground and by whom; and when. */
export type ObservationChanged = {
  readonly position: ObservationPosition;
  readonly observation: ObservationId;
  readonly at: Instant;
} & (
  | { readonly did: "withdrawn" }
  | { readonly did: "expunged"; readonly ground: ExpungeGround; readonly by: Actor }
);
/** Takes the handle, a position to read after (\`null\` for the start) and a limit, and returns in order the observations
 *  withdrawn and expunged since, with the position to read on from. It is for the packages whose own rows rest on a piece
 *  and live in another scope than this one. A piece of a document stops being held only with its document, which
 *  \`intake/capture\` and \`intake/withholding\` tell of; that its text was read otherwise, \`staleAfter\` tells; and that a
 *  piece was made is told nowhere, since nothing rests on one that nobody cites. Internal: it applies no sight. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
// canon:tnxf4b — The removal of cited material is never silent
export declare const observationsChangedAfter: (
  contents: Contents,
  after: ObservationPosition | null,
  limit: number,
) => { readonly changes: readonly ObservationChanged[]; readonly next: ObservationPosition | null };` },
  { after: "observationText", section: "for what is made from a document", why: "content.md, \"What crosses\", 1", text: `/** Takes the handle, the call's context, a document and a place in it as it was given from outside, and returns the
 *  document's capture and that place, with the form a person reads, which is written here; or why it is no place there.
 *  It judges as \`typePart\` does, by what the current reading says of the document, and where nothing was read by the
 *  place's own form alone. It applies the call's sight, refuses a document out of use, reads no text and makes no piece. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
// canon:81qzj2 — Nothing captured is read, searched, cited or published until it has a file safety verdict
export declare const placeInDocument: (
  contents: Contents,
  ctx: CallContext,
  document: Id<string>,
  place: JsonValue,
) => Outcome<
  { readonly capture: Sha256Hex; readonly place: Extent },
  DocumentUnknown | DocumentNotInUse | NothingCaptured | PlaceMalformed | PlaceOutside,
  PlaceFinding
>;` },
  { after: "placeInDocument", why: "content.md, \"What crosses\", 2, with whether an observation is held, which `carriageLapsed` asks", text: `/** What is known, whoever asks, of what a case would carry: that it is a register's kept file, or any other document,
 *  with the limit on the use of what stands in it, \`null\` for none; or that it is an observation. */
// canon:p454x5 — A row from the federal campaign finance register carries a notice of the law's limit on its use, and nothing made from it sells or solicits
export type MaterialHeld =
  | { readonly is: "register_file" | "document"; readonly useLimit: UseLimit | null }
  | { readonly is: "observation" };
/** Takes the handle and the id of a document or an observation, and returns that; \`null\` for an observation that is not
 *  held, as one expunged is not. One withdrawn is held. Whether a document is held or in use it does not say, nor
 *  anything of a register until \`registerRowPlaces\` was called. Internal: it applies no sight, and whoever answers a
 *  member by it has seen first that the call may see the thing. */
export declare const materialHeld: (contents: Contents, material: Id<string>) => MaterialHeld | null;` },
];
