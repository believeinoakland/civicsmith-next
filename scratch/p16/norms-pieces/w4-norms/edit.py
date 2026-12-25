def ed(p,reps):
    s=open(p).read()
    for a,b,*n in reps:
        c=s.count(a); want=n[0] if n else 1
        assert c==want,(p,c,a[:90])
        s=s.replace(a,b)
    open(p,'w').write(s)

ed('cited.ts',[
('import { PLACE_UNDETERMINED, PROPOSAL } from "./tables.ts";\nimport { decidedBy, type ProposalDecided, type Taking } from "./uptake.ts";\n','import { PLACE_UNDETERMINED } from "./tables.ts";\n'),
(''' *  between, so what changed during the wait (a norm superseded, a fact withdrawn, a document revised, the proposal
 *  taken up) is seen. A document revised meanwhile is asked of again, so what is written was judged on the version it
 *  is written from. */''',''' *  between, so what changed during the wait (a norm superseded, a fact withdrawn, a document revised, the proposal
 *  decided) is seen. A document revised meanwhile is asked of again, so what is written was judged on the version it
 *  is written from. Of a proposal being taken up, `open` is asked before each judging. */'''),
('''export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused, D>>;
export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: Taking | null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused | ProposalDecided, D>>;
export async function acted<T, Codes extends string, D extends object>(
  state: NormsState,
  ctx: CallContext,
  taking: Taking | null,
  judge: () => Ready<T, Codes, D>,
): Promise<Outcome<T, Codes | C.CitationRefused | ProposalDecided, D>> {
''','''export async function acted<T, Codes extends string, D extends object, K extends string = never>(
  state: NormsState,
  ctx: CallContext,
  taking: Pick<C.NormTaking<K>, "open"> | null,
  judge: () => Ready<T, Codes | K, D>,
): Promise<Outcome<T, Codes | K | C.CitationRefused, D>> {
'''),
('''  const judgeNow = (): Ready<T, Codes | ProposalDecided, D> => {
    const already = taking === null ? null : decided(state, taking.id);
    return already === null ? judge() : (refuse(already) as Outcome<never, ProposalDecided, D>);
  };
''','''  const judgeNow = (): Ready<T, Codes | K, D> => {
    const already = taking?.open() ?? null;
    return already === null ? judge() : (refuse(already) as Outcome<never, K, object> as Outcome<never, K, D>);
  };
'''),
('''function decided(state: NormsState, id: string): ProposalDecided | null {
  const [row] = state.rows(sql`SELECT adopted_as, aside_by FROM ${PROPOSAL} WHERE id = ${id}`);
  return row === undefined ? null : decidedBy(row);
}

/** Holds the passages of a norm, a fact or a proposal whose''','''/** Holds the passages of a norm or a fact whose'''),
])

ed('state.ts',[
('`kernel/dimension` gave the relationship kinds, and the commitments slot. It holds','`kernel/dimension` gave the relationship kinds, and what stands beside norms. It holds'),
('  commitments: C.CommitmentsReader | null = null;\n','  beside: C.BesideNorms | null = null;\n'),
])
