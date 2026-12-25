exec(open('/tmp/claude-0/s/952222146101/scratchpad/capture-pieces/w4-capture/fix/e1.py').read().split("sub('observed.ts'")[0])
sub('below.ts',[('(tx: Transaction, of: ArrivalRow) => void','(tx: Transaction, of: Pick<ArrivalRow, "arrival" | "at">) => void')])
sub('arrivals.ts',[
('''/** Every arrival that stands whole at an address, the last served first. */''','''/** Every arrival that stands whole at an address, the last served first. A source only cited there served nothing. */'''),
("AND address_cut = 0 ORDER","AND address_cut = 0 AND came <> 'cited' ORDER"),
])
sub('observed.ts',[
('''  if (!isPlace(fetch.retrievedFrom) || !isMember(ctx, onBehalfOf)) return false;''','''  if (!isPlace(fetch.retrievedFrom) || !isMember(ctx, onBehalfOf)) return false;'''),
])
sub('filing.ts',[
('import { CAPTURE_LIMITS, keptFiles, nameFile }','import { CAPTURE_LIMITS, keptFiles, nameFile, namingOf }'),
('''  type Outcome,
} from "@civicsmith/kernel-grammar";''','''  type Outcome,
  type Sha256Hex,
} from "@civicsmith/kernel-grammar";'''),
('import { ARRIVAL_ID, WORDS_MAX } from "./declare.ts";\n','import { comingAgain, putAbove } from "./below.ts";\nimport { ARRIVAL_ID, WORDS_MAX } from "./declare.ts";\n'),
('import { cameBy, fetchOf,','import { isPublic } from "./holding.ts";\nimport { cameBy, fetchOf,'),
('  nextOf,\n  putChanged,','  nextOf,\n  notAway,\n  putChanged,'),
('PURPOSE, UNTOLD }','PURPOSE }'),
(''' *  member's own, which sees every project, the member behind it must have joined each. */''',''' *  member's own, which sees every project, the member behind it must have joined each, and so there must be one. */'''),
('''  if (member === null) return null;
  return projects.every((one) => state.given.joined(one, member)) ? null : "restriction_unseen";''','''  return member !== null && projects.every((one) => state.given.joined(one, member)) ? null : "restriction_unseen";'''),
('''// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:hdyjxk''','''/** Whether what is said of the document it was cut or made from can be what happened: the bytes are that one's; and a
 *  page's part came with an arrival of the page that is held, by the member that one presented as, from its source or an
 *  archive, and says when an archive took it where one served that arrival and only there. */
function isSourceTold(state: State, observed: C.DocumentFiling["observed"]): boolean {
  const isOf = (document: string, capture: string) => documentRow(state, document)?.capture === capture;
  if (observed.route === "unpacked") return isOf(observed.containerDocument, observed.container);
  if (observed.route === "redacted") return isOf(observed.originalDocument, observed.original);
  if (observed.route !== "with_page") return true;
  const page = arrivalRows(state, observed.pageDocument).find(({ at }) => at === observed.pageArrival.at);
  if (page === undefined || !isOf(observed.pageDocument, observed.page)) return false;
  return (
    page.came === "fetched" &&
    page.by === observed.pageArrival.by &&
    (observed.archivedAt !== null) === (page.route === "archive")
  );
}
/** Whether what is said of a fetch goes with the rest of the filing: it presented as the member who is behind it, and one
 *  that the caller made signed in names the place. */
function isFetchTold(ctx: CallContext, { observed, member, place }: C.DocumentFiling): boolean {
  const fetch = fetchOf(observed);
  if (fetch === null) return true;
  if (member !== null && fetch.onBehalfOf !== member) return false;
  return fetch.signedInAs === null || place !== null || ctx.class !== "interface";
}

// canon:170x29 — An upload requires the member's statement of where the file came from
// canon:hdyjxk'''),
('''  if (wrong !== null) return wrong;
''','''  if (wrong !== null) return wrong;
  if (!isFetchTold(ctx, filing)) return "observation_malformed";
'''),
('''  if (member !== null && state.given.activeMember(member) !== true) return "member_gone";
  const from = sourceOf(observed);
  if (from !== null && !seesDocument(state, ctx, from)) return "document_unknown";
''','''  const behind = [member, fetchOf(observed)?.onBehalfOf ?? null];
  if (behind.some((one) => one !== null && state.given.activeMember(one) !== true)) return "member_gone";
  const from = sourceOf(observed);
  if (from === null ? limitedTo === "as_source" : !seesDocument(state, ctx, from)) return "document_unknown";
  if (!isSourceTold(state, observed)) return "observation_malformed";
'''),
('''  if (limitedTo === null || limitedTo === "as_source") return null;
''','''  if (limitedTo === "as_source") return null;
  // What was cut from a document, or served with it, tells of it, so no more may see it than see that one.
  const over = from !== null && (came === "unpacked" || came === "with_page") ? limitOf(state, from) : null;
  if (over !== null && !limitedTo?.every((one) => over.includes(one))) return "restriction_malformed";
  if (limitedTo === null) return null;
'''),
('''  if (howItCame(observed, filing.transport).public) return "public_not_limited";
''','''  if (isPublicFiling(state, filing)) return "public_not_limited";
'''),
('''export const judgeFiling: typeof C.judgeFiling''','''/** Whether what is filed came by a public way itself, or was made from a document that did. */
function isPublicFiling(state: State, { observed, transport }: C.DocumentFiling): boolean {
  const from = sourceOf(observed);
  return howItCame(observed, transport).public || (from !== null && isPublic(state, from));
}
export const judgeFiling: typeof C.judgeFiling'''),
('''  return { open: open?.document ?? null, same: same?.document ?? null };
}
''','''  return { open: open?.document ?? null, same: same?.document ?? null };
}
/** An open document that holds the bytes within it, as a file of an archive or a part of a page, `null` for none. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
function openWithin(state: State, capture: Sha256Hex): C.InformationId | null {
  const within = namingOf(state.given.fileHold, capture).find(
    ({ document, as }) =>
      (as === "entry" || as === "part") && documentRow(state, document) !== null && limitOf(state, document) === null,
  );
  return (within?.document ?? null) as C.InformationId | null;
}
'''),
('''  if (observed.route !== "unpacked") return { directed, signedIn: (fetch?.signedInAs ?? null) !== null };
  const ways = new Set(arrivalRows(state, observed.containerDocument).map(({ signedIn }) => signedIn));
''','''  // The part of a register's file has that file's address, and came to the record as that did.
  const isPart = observed.route === "register_part" && fetch === null;
  const from = observed.route === "unpacked" || isPart ? sourceOf(observed) : null;
  if (from === null) return { directed, signedIn: (fetch?.signedInAs ?? null) !== null };
  const ways = new Set(arrivalRows(state, from).map(({ signedIn }) => signedIn));
'''),
('''/** Whether a person gave it, by what they handed over themselves or by the document it was made from. */''','''/** Whether a person gave it, by an upload or a knock that was pulled, or by the document it was made from. What a member
 *  made or obtained in person nobody gave. */'''),
('''came === "pulled" || came === "in_person") return true;
  if (from''','''came === "pulled") return true;
  if (from'''),
('''  readonly filing: C.DocumentFiling;
};
/** Records an arrival''','''  readonly filing: C.DocumentFiling;
  /** Whether the bytes it stands for came unprotected, where none came with it. */
  readonly stoodUnprotected?: boolean;
};
/** Records an arrival'''),
('''  const { came, ...how } = howItCame(observed, filing.transport);
  const from = sourceOf(observed);
  const page''','''  const { came, ...how } = howItCame(observed, filing.transport);
  const unprotected = how.unprotected || arriving.stoodUnprotected === true;
  const from = sourceOf(observed);
  const page'''),
('''  const said = saidOf(filing, by);
  // A source that says nothing changed gives no bytes, so nothing is received; what came before stands for it.
  const stated =
    confirmed === "said_unchanged"
      ? (earlier.findLast((one) => one.ownReceipt && one.normal === how.normal && one.route === "direct") ??
        earlier.findLast(({ ownReceipt }) => ownReceipt))
      : earlier.find((one) => one.ownReceipt && one.said === said);
  const receipt = stated === undefined ? receiptOf(state, tx, ctx, arriving, page) : null;
''','''  const said = saidOf(filing, by, unprotected);
  // Only the latest receipt can stand for an arrival, since what is owed over it is owed over the latest.
  const latest = earlier.findLast(({ ownReceipt }) => ownReceipt);
  const stated = latest?.said === said ? latest : null;
  const receipt = stated === null ? receiptOf(state, tx, ctx, arriving, page) : null;
'''),
('page?.at ?? null, how.unprotected);','page?.at ?? null, unprotected);'),
('public: Number(how.public),','public: Number(isPublicFiling(state, filing)),'),
('''  if (filing.note !== null)
''','''  if (came === "unpacked" && from !== null) putAbove(state, tx, document, from, false);
  if (filing.note !== null)
'''),
('''export const fileDocument: typeof C.fileDocument = (hold, open, ctx, given, filing): Filed => {
  const state = Hold.of(hold);
''','''export const fileDocument: typeof C.fileDocument = (hold, open, ctx, given, filing): Filed => {
  const state = Hold.of(hold);
  notAway(ctx);
'''),
('''  const tx = state.join(open);
  if (sight.limited !== null && homes.open !== null) {
    if (filing.heldOpenly === "refuse") return refuse("held_openly", { items: [homes.open] });
    return''','''  const tx = state.join(open);
  if (sight.limited !== null && filing.heldOpenly === "refuse") {
    const held = homes.open ?? openWithin(state, file.capture);
    if (held !== null) return refuse("held_openly", { items: [held] });
  }
  if (sight.limited !== null && homes.open !== null) {
    return'''),
('''  if (from !== null)
    runIn(tx, sql`INSERT INTO ${UNTOLD} (document, source) VALUES (${document}, ${from}) ON CONFLICT DO NOTHING`);
''','''  if (from !== null) putAbove(state, tx, document, from, true);
'''),
('''  const before = gradeHeld(state, null, document).letter;
  const { arrival, at } = recordArrival(state, tx, ctx, again);
  const { letter } = gradeHeld(state, null, document);
  if (letter < before)
    runIn(
      tx,
      sql`INSERT INTO ${COURSE} (n, document, did, at, letter, because) VALUES (${nextOf(tx, COURSE)}, ${document}, 'graded', ${at}, ${letter}, 'second_sighting')`,
    );
''','''  const came = comingAgain(state, document);
  const { arrival, at } = recordArrival(state, tx, ctx, again);
  came(tx, { arrival, at });
'''),
('''export const fileUnchanged: typeof C.fileUnchanged = (hold, open, ctx, asked, filing) => {
  const state = Hold.of(hold);
''','''export const fileUnchanged: typeof C.fileUnchanged = (hold, open, ctx, asked, filing) => {
  const state = Hold.of(hold);
  notAway(ctx);
'''),
('''  const isStanding = standing.some(({ document }) => document === asked);
  if (!isStanding ||''','''  const stood = standing.filter(({ document }) => document === asked);
  if (stood.length === 0 ||'''),
('''  const again = { document, confirmed: "said_unchanged", file, filing } as const;''','''  // Whoever could change those bytes unseen could change what the source is asked by, so its word lifts nothing.
  const stoodUnprotected = stood.some(({ unprotected }) => unprotected);
  const again = { document, confirmed: "said_unchanged", file, filing, stoodUnprotected } as const;'''),
])
sub('citing.ts',[('import { Hold, nextOf }','import { Hold, nextOf, notAway }'),('''  const state = Hold.of(hold);
''','''  const state = Hold.of(hold);
  notAway(ctx);
''')])
sub('start.ts',[
('import { documentRow, holderOf, State }','import { mayLimit } from "./holding.ts";\nimport { documentRow, holderOf, State }'),
('(ctx, document) => isHolder(ctx.caller, document)),\n  ];','(ctx, document) => mayLimit(state, ctx.caller, document)),\n  ];'),
])
sub('holding.ts',[
('''/** Joins the caller's transaction over''','''/** Whether a member may limit a document: they hold it, or one that it was cut or made from, whoever holds it itself. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export function mayLimit(state: State, member: string, document: string): boolean {
  const above = new Set([document]);
  for (const at of above) {
    if (holderOf(state, at) === member) return true;
    for (const { came, from } of arrivalRows(state, at))
      if (from !== null && (came === "unpacked" || came === "redacted")) above.add(from);
  }
  return false;
}

/** Joins the caller's transaction over'''),
('''/** Joins the caller's transaction over documents that the caller of a member's own call holds, each once: limited ones,
 *  or open ones. */''','''/** Joins the caller's transaction over documents that the caller of a member's own call holds, each once: limited ones;
 *  or open ones, with what was cut or made from them. */'''),
('''    if (ctx.class !== "interface" || holderOf(state, document) !== ctx.caller)
      throw new TypeError("capture: the caller doesn't hold the document");
''','''    const isTheirs = areLimited ? holderOf(state, document) === ctx.caller : mayLimit(state, ctx.caller, document);
    if (ctx.class !== "interface" || !isTheirs) throw new TypeError("capture: the caller doesn't hold the document");
'''),
])
sub('../contract.ts',[
('''open documents that the caller holds,
 *  projects and why, and limits''','''open documents that the caller holds,
 *  or that were cut from one or are redacted copies of one, whoever holds these, projects and why, and limits'''),
])
