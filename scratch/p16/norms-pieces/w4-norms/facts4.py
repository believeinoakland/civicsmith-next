import os
os.chdir('/home/user/w4-norms/packages')
def ed(f,*prs):
    s=open(f).read()
    for a,b,*n in prs:
        k=n[0] if n else 1
        assert s.count(a)==k,(f,a,s.count(a))
        s=s.replace(a,b)
    open(f,'w').write(s)
B='substrate/norm-binding/'
ed(B+'src/declare.ts',('export const PACKAGE_NAME = named("@civicsmith/substrate-norm-binding");\n','export const PACKAGE_NAME = named("@civicsmith/substrate-norm-binding");\nexport const NORMS_PACKAGE = named("@civicsmith/substrate-norms");\n'),
('    named("@civicsmith/substrate-norms"),','    NORMS_PACKAGE,'))
ed(B+'src/facts.ts',('import { proposalRow } from "./proposal-sight.ts";\n','import { proposalRow } from "./proposal-sight.ts";\nimport { textRefused, toldPart } from "./refusals.ts";\n'))
ed(B+'contract.ts',('''/** Takes a proposal arriving through `kernel/work`, and''','''/** Which text a refusal here calls malformed, beside those of `RefusedPart` of `substrate/norms`: why a proposal is
 *  made. Told in `facts` as `field`, with this package as its `owner`. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type ProposalText = "why";

/** Takes a proposal arriving through `kernel/work`, and'''),
('refusing as that act does, with the documents and the figures it names.','refusing as that act does, with all it tells of why.'))
W='edge/words/src/words/'
ed(W+'codes/substrate-norm-binding.ts',
('Codes<NormBinding.BindingUndetermined | At<NormBinding.Binding, "answer">>','Codes<\n  NormBinding.BindingUndetermined | At<NormBinding.Binding, "answer"> | NormBinding.ProposalText\n>'),
('    binds: "Binds this body",\n','    binds: "Binds this body",\n    why: "Why it is proposed",\n'))
ed(W+'codes/substrate-norms.ts',
('  | Norms.RelationRole\n','  | Norms.RelationRole\n  | Norms.RefusedPart\n'),
('  incorporates: "Takes in",\n','''  incorporates: "Takes in",
  citation: "Citation",
  reason: "Reason",
  issuer_name: "Who issued it",
  search_place: "Place searched",
  search_request: "Request for records",
  passage: "The part's passage",
  requirement: "What the part requires",
  from: "The rule the relation starts from",
  to: "The rule the relation leads to",
  whole_text: "The rule's text",
  portion_passage: "The passage of the part named",
'''))
ed(W+'outside/refusals.ts',('  "refusal.fact.field": "Field",\n','  "refusal.fact.field": "Field",\n  "refusal.fact.number": "Number",\n'))
