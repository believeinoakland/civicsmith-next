import re
p='contract.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
r('''/** A product of a step: what it is; the act that tied it; who did, `null` for the system; when; and whether a member
 *  tied it by hand, as with a chance find, or the act that made it said which step it was for. */
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export type ProductShown = {
  readonly found: "product";
  readonly tied: StepActId;
  readonly product: Product;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly byHand: boolean;
};
''','''/** How a tie of a product was made: by a member's own hand, as with a chance find; or by the act that brought it, a run
 *  or a reply to an action, which said which step it was for. */
export type TieMade = "by_hand" | "by_act";
/** One tie of a product to a step: the act on the step that made it, as its history has it; who did, `null` for the
 *  system; when; and how. Which run or reply brought the product is named to nobody. */
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export type ProductTie = {
  readonly tied: StepActId;
  readonly by: Actor | null;
  readonly at: Instant;
  readonly made: TieMade;
};
/** A product of a step: what it is, and every tie that stands, the oldest first. A step has a product once, however
 *  many tied it, for as long as one tie stands. A member has one tie by hand for a thing, and each act that brought it
 *  one of its own. */
// canon:hc236e — A chance find needs no step, and a document that came without one shows who brought it and from where
export type ProductShown = {
  readonly found: "product";
  readonly product: Product;
  readonly ties: readonly ProductTie[];
};
''')
r('''/** Takes a step somebody has started and something the record holds, and ties it to the step as what the step brought,
 *  or as a chance find that helped it. It makes nothing evidence: a member cites it, or it stays what it is. What is
 *  tied already is answered as it stands. Where only what an act brought had tied it, the member's tie is kept beside
 *  that, with the history saying so, and stands by itself once the act is withdrawn (`productWithdrawn`). Rung:
 *  reversible. */''','''/** Takes a step somebody has started and something the record holds, and ties it to the step as what the step brought,
 *  or as a chance find that helped it. It makes nothing evidence: a member cites it, or it stays what it is. What
 *  another member or an act has tied already gets the caller's tie beside theirs, and what the caller has tied by hand
 *  already is answered as it stands. Rung: reversible. */''')
r('''/** The step has no such product that the call may see. */
export type ProductNotTied = "product_not_tied";
/** The act that made it said which step it was for, so the tie says where it came from, and only that act's own package
 *  takes it back (`productWithdrawn`). */
// canon:5awp35 — Why a document is held is read from the record, never written separately
export type TieRecorded = "tie_recorded";
/** Takes a step and the act that tied a product to it by hand, and unties it. The product stays in the record. Rung:
 *  reversible. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
''','''/** The caller has made no such tie by hand on the step that stands, or may not see what it ties; all alike. */
export type ProductNotTied = "product_not_tied";
/** Takes a step and a tie the caller made by hand (`ProductTie.tied`), and takes it back, whoever and whatever else has
 *  tied the same product. The product stays the step's by the ties that are left, and leaves it with the last; it stays
 *  in the record either way. Another member's tie is theirs to take back, and an act's its package's
 *  (`productWithdrawn`). Rung: reversible. */
// canon:n52q25 — Dead ends are kept, and what a step produced stays whatever the outcome
// canon:5awp35 — Why a document is held is read from the record, never written separately
''')
r("ActRefused | ProductNotTied | TieRecorded,","ActRefused | ProductNotTied,")
r('''answers its looks and its products, the oldest first. What the
 *  call may not see is left out, uncounted. */''','''answers its looks and its products, the oldest first, a
 *  product where it was first tied. What the call may not see is left out, uncounted. */''')
r('''wait, and, for one that ended it, whether it came; a product tied or untied; or a look, or what answered it. */''','''wait, and, for one that ended it, whether it came; a product tied or untied, with the act that made that tie and how
 *  it was made; or a look, or what answered it. */''')
r('''  | { readonly product: Product }
  | { readonly look: StepLookId };''','''  | { readonly product: Product; readonly tie: StepActId; readonly made: TieMade }
  | { readonly look: StepLookId };''')
r('''/** Takes a step, a position (or `null`) and a limit, and answers what was done to it, the newest first. An act about a
 *  question,''','''/** Takes a step, a position (or `null`) and a limit, and answers what was done to it, the newest first: of its products
 *  every tie made and every tie withdrawn, one that leaves the product tied by others too. An act about a question,''')
r('''what brought it, and ties it as what that act made for the step; or refuses. Given again it answers the same, so it
 *  is repeated after an interruption. What is tied already keeps its tie, with who made it and when, and is from then on
 *  this act's too: one a member had made by hand counts as made by the act (`byHand` is `false`), so it is not untied by
 *  hand, until the act is withdrawn (`productWithdrawn`). It is for `slice/assistant`, for what a run brought, and for
 *  `slice/action`, for what came back to a records request a step needed. It throws in a call made for a member who is
 *  away. */''','''what brought it, and ties it as what that act made for the step; or refuses. Given again it ties nothing more, and
 *  answers the product as it stands, so it is repeated after an interruption. What is tied already keeps its ties, and
 *  has this act's beside them until the act is withdrawn (`productWithdrawn`). It is for `slice/assistant`, for what a
 *  run brought, and for `slice/action`, for what came back to a records request a step needed. It throws in a call made
 *  for a member who is away. */''')
a=s.index(" *  What another act brought to the step too stays tied"); b=s.index(" *  Neither a step that has ended nor a step or a product")
s=s[:a]+''' *  The ties of other acts and of members stay as they are, and so does the product while there is one. With the last it
 *  leaves the step. The history says who withdrew the tie, `null` for the system, beside the act that had made it. The
 *  product itself stays in the record.
 *
'''+s[b:]
r('''It is for `slice/projects`, whose milestones wait for steps, and for whoever counts the weeks in which a
 *  project's members worked.''','''It is for `slice/projects`, which says when a project's work went quiet, and for whoever counts the weeks in
 *  which a project's members worked.''')
r('''the documents, or a piece of one, by hand, as what helped them, whether or not an act brought it to the step too
 *  (`ProductShown.byHand` is `false` then), since the member's tie outlasts the act's. A tie that only an act made says
 *  where the document came from, and rests on nothing. */''','''the documents, or a piece of one, by hand, as what helped them, for as long as one such tie stands. A tie that an act
 *  made says where the document came from, and rests on nothing. */''')
open(p,'w').write(s)
