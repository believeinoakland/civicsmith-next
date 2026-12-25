from ed import ed
R='packages/intake/review/'
ed(R+'src/judging.ts',('''    return { at: served.at(-1)?.at ?? null, named };''','''    return { at: served.flatMap(({ at }) => at ?? []).at(-1) ?? null, named };'''),
('''type Weighed = { readonly verdict: C.LinkVerdict; readonly basis: C.VerdictBasis | null; readonly on: AddressServed[] };
''','''type Weighed = { readonly verdict: C.LinkVerdict; readonly basis: C.VerdictBasis | null; readonly on: AddressServed[] };
/** A serving of which it is known when it was. */
type Dated = AddressServed & { readonly at: Instant };
'''),
('  served: readonly AddressServed[],\n  last: Kept | null,','  served: readonly Dated[],\n  last: Kept | null,'),
('const byPublisher = (one: AddressServed | undefined)','const byPublisher = (one: Dated | undefined)'),
('    const served = held.filter((one) => one.by !== "stated");\n','''    // An archive's copy of an instant that isn't known lies nearer to the page than none.
    const served = held.filter((one): one is Dated => one.by !== "stated" && one.at !== null);
'''))
ed(R+'src/versions.ts',('''    .map((one) => one.at)
''','''    .flatMap((one) => one.at ?? [])
'''),
('''  const own = addressServings(hold, { document }).filter((one) => !one.cut);
  if (own.length === 0) return factsOf(state, [document])[0]?.addressCut === true ? null : [];
''','''  const servings = addressServings(hold, { document });
  const own = servings.filter((one) => !one.cut && one.at !== null);
  if (own.length === 0) return servings.length > 0 || factsOf(state, [document])[0]?.addressCut === true ? null : [];
'''),
('''  const servings = addressServings(state.given.captureHold, { address })
    .filter((one) => one.by !== "stated" || one.document === document)
''','''  const servings = addressServings(state.given.captureHold, { address })
    .flatMap(({ at, ...one }) => (at === null || (one.by === "stated" && one.document !== document) ? [] : { ...one, at }))
'''),
('  const isChange = (one: AddressServed, before: AddressServed)','  const isChange = (one: { readonly document: InformationId }, before: { readonly document: InformationId })'))
ed(R+'contract.ts',(''' *  document it repeats, as `digestsOf` says, `null` for none. For the last two of these ways, both instants are when it
 *  came into the record. */''',''' *  document it repeats, as `digestsOf` says, `null` for none. For the last two of these ways, and for an archive's copy
 *  of which the archive didn't say when it took it, both instants are when it came into the record. */'''),
(''' *  that of a document whose address was cut back, which no longer says which page it was; and none for a document of no
 *  address.''',''' *  that of a document whose address was cut back, which no longer says which page it was, or of one held only as an
 *  archive's copy of an instant that the archive didn't say; and none for a document of no address.'''),
(''' *  published there never is; and a document''',''' *  published there, or an archive serves without saying when it took it, never is; and a document'''))
