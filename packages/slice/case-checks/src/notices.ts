// What an owner is shown before they prepare and before they sign, one function for each. None of it refuses the case.

import type { Id } from "@civicsmith/kernel-grammar";
import { call } from "@civicsmith/kernel-ops";
import { debtOf } from "@civicsmith/slice-bias";
import type { CaseNotice, OnlyAReader, RuleOf } from "@civicsmith/slice-case-check-forms";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import { openDraftings } from "@civicsmith/slice-case-drafts";
import { type CaseDay, dayOf, type Travels } from "@civicsmith/slice-case-facts";
import { recordsNamed, seemsMismarked, wordsToCheck } from "@civicsmith/slice-case-judging";
import { MARKED_MAX, tensionsOn } from "@civicsmith/slice-contradiction";
import { type QuestionId, questionOf } from "@civicsmith/slice-inquiry";
import { weeksToOpen } from "@civicsmith/slice-network";
import { type LookAgain, stanceOf } from "@civicsmith/slice-project-stances";
import { editionAsSigned, removedFrom, whereStands } from "@civicsmith/slice-publication";
import type { EvidencePart } from "@civicsmith/slice-review-copies";
import { entitiesNamed } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { BODIES } from "./cited.ts";
import type { Composition } from "./compose.ts";
import { asideTold } from "./left-out.ts";
import type { Stated } from "./making.ts";
import { accountsOf, observedOf } from "./observed.ts";
import { smallNames } from "./persons.ts";
import { outcomesOf } from "./slots.ts";
import { acknowledgedAct } from "./standing.ts";
import { NOWHERE } from "./texts.ts";
import { calledIn } from "./told-as.ts";
import { orElse } from "./values.ts";

type Of<N extends CaseNotice["notice"]> = Extract<CaseNotice, { readonly notice: N }>;
type Unmentioned = Of<"left_out_unmentioned">["documents"][number];
type StanceRead = Extract<Awaited<ReturnType<typeof stanceOf>>, { readonly ok: true }>["value"];
/** What the notices of a case are made from: the case as it is judged; what it was made of, or the record gives of it
 *  now; and the project's stance on each finding it puts forward, `null` where that can't be read. */
export type Noticing = {
  readonly document: CaseDocument;
  readonly now: Composition;
  readonly stances: ReadonlyMap<string, StanceRead | null>;
  /** The open flags on the account, `null` where they can't be read. */
  readonly flags: readonly Flag[] | null;
};
type Flag = Pick<Of<"flag_open">, "sentence" | "says" | "machine">;
/** The open flags on the account of a case's draft, as it stands there, which must be waited for. */
// canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
export async function flagsOf({ making }: Composition): Promise<Noticing["flags"]> {
  const { ctx, project, asked } = making;
  const { draft, parts } = asked.draft;
  const page = (after: string | null) =>
    call(making.state.given.ops, ctx, openDraftings, { project, request: null, after, limit: 200 });
  const flags: Flag[] = [];
  for (let after: string | null = null; ; ) {
    const read = await page(after);
    if (!read.ok) return null;
    for (const { proposal, machine } of read.value)
      if (proposal.is === "flags" && proposal.draft === draft && proposal.over === parts.account.stamp)
        flags.push(...proposal.flags.map(({ sentence, why }) => ({ sentence, says: why, machine })));
    const last = read.value.at(-1);
    if (read.value.length < 200 || last === undefined) return flags;
    after = last.id;
  }
}
/** The stances the notices go by, which must be waited for. */
export async function stancesOf({ making, pins }: Composition): Promise<Noticing["stances"]> {
  const stances = new Map<string, StanceRead | null>();
  for (const { question, role } of pins.findings) {
    if (role === null) continue;
    const read = await stanceOf(making.state.given.stances, making.ctx, making.project, question).catch(() => null);
    stances.set(question, read?.ok ? read.value : null);
  }
  return stances;
}

/** A rule beside an act, and nothing that a slot gives with it. */
const ruleOf = ({ determination, norm, portion }: RuleOf): RuleOf => ({ determination, norm, portion });
const stated = ({ now: { making } }: Noticing): readonly Stated[] =>
  making.reach.materials.flatMap(({ material }) => making.stated(material) ?? []);
const unnamed = (noticing: Noticing): readonly Stated[] => stated(noticing).filter(({ source }) => source.withheld);
const putForward = ({ now }: Noticing) => now.pins.findings.filter(({ role }) => role !== null);
const asQuestion = (question: string) => question as QuestionId;
/** The findings of a case, those beneath its own included, that the call may see: of any other an owner is told no more
 *  than that something is out of their sight. */
// canon:yw3b6b — A hidden project answers as an id that names nothing
const seenOf = ({ now: { making, pins } }: Noticing) =>
  pins.findings.filter(({ question }) => questionOf(making.state.given.inquiries, making.ctx, question).ok);

/** What of a case with an unnamed source only a reader can judge, each once. */
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function onlyAReader(noticing: Noticing): readonly OnlyAReader[] {
  const materials = unnamed(noticing);
  if (materials.length === 0) return [];
  const { document } = noticing;
  const quoted = new Set(
    document.chain.flatMap(({ legs }) =>
      legs.flatMap((leg) => ("passages" in leg ? leg.passages.map(({ capture }) => capture) : [])),
    ),
  );
  const of = materials.flatMap((one): OnlyAReader[] => {
    const listed = document.materials.find(({ document: id }) => id === one.material);
    const told: Readonly<Partial<Record<OnlyAReader["in"], boolean>>> = {
      signed_account: one.confirmed.accounts.some(({ inTheCase }) => inTheCase),
      observation: one.is === "observation",
      document_words: one.is !== "observation" && quoted.has(one.stated),
      document_title: listed?.title != null,
      how_they_know: one.source.howTheyKnow !== null && "words" in one.source.howTheyKnow,
      shown_genuine: one.source.genuine !== null,
    };
    return Object.entries(told).flatMap(([where, is]) =>
      is ? [{ in: where, document: one.material } as OnlyAReader] : [],
    );
  });
  return [
    ...of,
    ...document.timeline.theyDid.map((_, item) => ({ in: "timeline", item }) as const),
    ...(document.leftOut?.events ?? []).map((_, item) => ({ in: "event_left_out", item }) as const),
    ...document.determinations.map((_, item) => ({ in: "determination", item }) as const),
    ...seenOf(noticing).map(({ question }) => ({ in: "claim", finding: asQuestion(question) }) as const),
    { in: "case_title" },
    ...(document.searched.looks.length > 0 ? [{ in: "searches" } as const] : []),
  ];
}
/** The days on which an unnamed source's material came in, as far as the owner is told of them. */
const daysOf = ({ now }: Noticing, { material, source }: Stated): readonly CaseDay[] => {
  const held = now.making.held.get(material);
  return [
    ...source.sources.flatMap(({ receipts }) => receipts.map(({ day }) => day as CaseDay)),
    ...(held === undefined ? [] : [dayOf(held.entered)]),
  ];
};
/** Every edition that named this source, or carried a timestamp by its instant. */
function toldIn({ now }: Noticing, { material }: Stated) {
  const { publication } = now.making.state.given;
  const told: Of<"told_before">[] = [];
  for (let after: Parameters<typeof whereStands>[2] = null; ; ) {
    const page = whereStands(publication, material, after, 200);
    for (const place of page.items) {
      if (!("at" in place)) continue;
      const edition = editionAsSigned(publication, place.at);
      const one = edition.ok ? edition.value.document.materials.find(({ sha256 }) => sha256 === place.material) : null;
      const isWithheld = one?.source != null && "withheld" in one.source;
      if (one != null && !isWithheld) told.push({ notice: "told_before", document: material, at: place.at });
    }
    if (page.next === null) return told;
    after = page.next;
  }
}
/** The conflicts in which a side a finding holds was found wrong, each with its finding. */
function foundWrong({ now: { making, pins }, stances }: Noticing): readonly Of<"own_side_found_wrong">[] {
  const { state, ctx } = making;
  const sides = pins.sides.flatMap(({ finding, side }) => {
    const [is, first, second, third] = JSON.parse(side) as readonly [string, string, unknown, unknown];
    // A conclusion is told by the version it stands on, by its digest too: one beneath a finding is asked by its claim.
    const digest = stances.get(first)?.stance.stands?.digest;
    if (is === "conclusion" && digest === undefined) return [];
    const asked =
      is === "claim"
        ? { claim: { question: first, version: second } }
        : is === "passage"
          ? { passage: { document: first, address: second } }
          : is === "rule"
            ? { rule: { norm: first, portion: second } }
            : { conclusion: { question: first, project: second, version: third, digest } };
    return [{ finding, asked: asked as Parameters<typeof tensionsOn>[2][number] }];
  });
  const found = new Map<string, Of<"own_side_found_wrong">>();
  for (let from = 0; from < sides.length; from += MARKED_MAX) {
    const page = sides.slice(from, from + MARKED_MAX);
    tensionsOn(
      state.given.contradictions,
      ctx,
      page.map(({ asked }) => asked),
    ).forEach(({ marks }, place) => {
      const finding = page[place]?.finding ?? "";
      for (const { mark, candidate } of marks)
        if (mark === "stale" || mark === "found_wrong_unseen")
          found.set(JSON.stringify([finding, candidate]), {
            notice: "own_side_found_wrong",
            finding: asQuestion(finding),
            conflict: candidate,
          });
    });
  }
  return [...found.values()];
}
/** The offices whose acts the case judges that have another of their name in the registry, and of which it gives no number.
 *  Two that a correction made one are one. The registry is everybody's, so this tells of no paper. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:p8gvwb — A team whose place Civicsmith does not hold yet chooses Other and adds its own
function officesAlike({ document, now: { making, chain } }: Noticing): readonly Omit<Of<"office_alike">, "notice">[] {
  const { entities, organisations } = making.state.given;
  const first = new Map<string, Omit<Of<"office_alike">, "notice">>();
  for (const { determination, act } of document.determinations) {
    const { name, numbers } = act.named.office;
    if (name === null || numbers.length > 0) continue;
    const own = chain.acts?.find((one) => one.determination === determination)?.office;
    const named = entitiesNamed(entities, making.ctx, [name]).filter(({ kind }) => BODIES.has(kind));
    const all = new Set([...named.map(({ id }) => id), ...(own === undefined ? [] : [own])]);
    if (new Set([...all].map((one) => officeReadAs(organisations, one))).size < 2) continue;
    const key = own === undefined ? `named ${name}` : String(officeReadAs(organisations, own));
    if (!first.has(key)) first.set(key, { determination });
  }
  return [...first.values()];
}
const movedAgain = ({ causes, unread, withheld }: LookAgain): boolean =>
  causes.length > 0 || unread.length > 0 || withheld;

/** Of what no word of the document is copied whole: named by its fingerprint, quoted, or cut to the rows cited. */
const NOT_WHOLE: ReadonlySet<Travels["as"]> = new Set([
  "fingerprint",
  "private_list",
  "passages_only",
  "register_extract",
]);
const NOTICES: { readonly [N in CaseNotice["notice"]]: (noticing: Noticing) => readonly Omit<Of<N>, "notice">[] } = {
  // canon:yrg26k — The publishing warning says the case republishes these documents in full, and that judging whether it may is the team's
  republishes: ({ now: { making } }) => {
    const documents = [...making.travelling].flatMap(([id, { as }]) =>
      NOT_WHOLE.has(as) || making.stated(id)?.is === "observation" ? [] : [id as Id<string>],
    );
    return documents.length === 0 ? [] : [{ documents }];
  },
  // canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
  covered: (noticing) =>
    stated(noticing).flatMap(({ material, travels, covers }) => {
      if (travels.as !== "covered_copy") return [];
      const { covered, leftOut, unread } = travels.copy;
      const { publicElsewhere, fingerprintPublic } = covers;
      return [{ document: material, covered, leftOut, unread: unread.length > 0, publicElsewhere, fingerprintPublic }];
    }),
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  public_by_word: (noticing) =>
    stated(noticing).flatMap(({ material, travels, covers: { publicBy } }) =>
      publicBy === null || !("where" in publicBy) || travels.as === "private_list"
        ? []
        : [{ document: material, by: publicBy.by, where: publicBy.where }],
    ),
  // canon:ew2jnz — A published case gives a person's race, ethnicity, sex, age or the like only where that is material to the case
  // canon:23w6jr — A person named for what they did is named without their race, ethnicity, sex, age or the like, unless it is material to the case and the words a finding rests on state it
  person_facts: ({ document: { people, personFacts = [] } }) => [
    {
      facts: personFacts.map(({ fact }) => fact),
      beside: people.flatMap((one) => (one.beside === undefined ? [] : [calledIn(one)])),
    },
  ],
  // canon:877fx6 — Consent is obtained for any source identity a case would reveal
  source_shown: (noticing) =>
    stated(noticing).flatMap(({ material, source }) => {
      const shown = source.withheld ? [] : source.sources.flatMap((one) => one.shown);
      return shown.length === 0 ? [] : [{ document: material, shown }];
    }) as unknown as readonly Omit<Of<"source_shown">, "notice">[],
  shown_genuine_by: (noticing) =>
    unnamed(noticing).flatMap(({ material, source: { genuine } }) =>
      genuine === null || genuine.shown.who === null
        ? []
        : [{ document: material, shown: genuine.shown, by: genuine.by }],
    ),
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  taken_from_the_last: ({ now: { making, document } }) => {
    if (document.previous === null) return [];
    const at = { case: document.case, edition: document.previous.edition };
    const taken = removedFrom(making.state.given.publication, at);
    return taken.ok && taken.value !== null
      ? ([{ at, by: taken.value.by }] as unknown as readonly Omit<Of<"taken_from_the_last">, "notice">[])
      : [];
  },
  // canon:ycvscw — The member who approves publication judges a document that was fetched signed in
  fetched_signed_in: ({ now: { making } }) => [...making.signedIn].map((document) => ({ document: document as never })),
  // canon:rab5ae — A signed edition may be scheduled to publish at a time the owner chooses
  came_in_today: (noticing) => {
    const today = dayOf(noticing.now.making.state.instant());
    return unnamed(noticing).flatMap((one) =>
      daysOf(noticing, one).includes(today) ? [{ document: one.material, day: today }] : [],
    );
  },
  told_before: (noticing) => unnamed(noticing).flatMap((one) => toldIn(noticing, one)),
  // canon:trshaz — A case with an unnamed source carries only the timestamp asked after the day had ended
  no_timestamp_to_show: (noticing) =>
    unnamed(noticing).flatMap(({ material, confirmed: { lacking, due } }) =>
      lacking.includes("timestamp") ? [{ document: material, due }] : [],
    ),
  judge_by_reading: (noticing) => onlyAReader(noticing).map((what) => ({ what })),
  names_in_a_row: ({ now: { making } }) =>
    [...making.rowNames].flatMap(([document, names]) =>
      names.length === 0 ? [] : [{ document: document as Id<string>, names }],
    ),
  // canon:277yj4 — Every person a case names has a recorded basis, checked before publication
  name_in_small_letters: ({ document, now: { making } }) =>
    smallNames(
      making.state,
      making.ctx,
      document,
      making.telling,
      accountsOf(making.state, making.ctx, observedOf(document)),
    ).map(({ name, at }) => ({ ...NOWHERE, ...at, name })),
  // canon:nw5e3w — A published case holds only what the evidence supports, and its project's owners have the final say on what goes in; a reviewer's objection does not travel with it automatically
  words_to_check: (noticing) => {
    const { document } = noticing;
    const seen = new Set<string>(seenOf(noticing).map(({ question }) => question));
    const isSeen = (key: string): boolean =>
      document.chain.some((one) => one.key === key && seen.has(one.inquiry as string));
    return wordsToCheck(document).flatMap(({ is, says }) => {
      if (is === "title") return [{ ...NOWHERE, says }];
      if ("claim" in is) return isSeen(is.claim) ? [{ ...NOWHERE, finding: is.claim, says }] : [];
      return [{ ...NOWHERE, ...is, says }];
    });
  },
  // canon:brt1ka — Before publication every sentence of the account is checked against the evidence it cites
  flag_open: ({ flags }) => {
    if (flags === null) throw new Error("the flags can't be read");
    return flags.map((flag) => ({ ...NOWHERE, part: "account", ...flag }));
  },
  left_out: (noticing) =>
    stated(noticing).flatMap(({ material, leftOut }) => leftOut.map((what) => ({ document: material, what }))),
  // canon:f37tfh — Releasing a scan hold returns the file to use as well as to opening
  released_from_hold: (noticing) =>
    stated(noticing).flatMap(({ material, releases }) =>
      releases.length === 0 ? [] : [{ document: material, releases }],
    ) as unknown as readonly Omit<Of<"released_from_hold">, "notice">[],
  // canon:14jzsa — Material only under supporting findings may travel as fingerprint, origin and archived copy, labeled as not included
  not_included: (noticing) =>
    stated(noticing).flatMap(({ material, travels }) => {
      const how = noticing.now.making.travelling.get(material)?.as;
      if (how !== "fingerprint" || travels.as === "held") return [];
      const why =
        travels.as === "waiting"
          ? "copy_waiting"
          : travels.as === "cannot" && travels.is !== "archive"
            ? "copy_unmade"
            : "not_whole";
      return [{ document: material, why } as const];
    }),
  // canon:z2ae71 — A publication quotes no more of a copyrighted standard than the passages a finding relies on
  passages_only: ({ now: { making } }) =>
    [...making.travelling].flatMap(([document, travels]) =>
      travels.as === "passages_only"
        ? [{ document: document as Id<string>, citedAs: travels.citedAs, access: travels.access }]
        : [],
    ),
  // canon:5cajqx — A reading-room or paywalled standard's text is kept inside the team
  search_left_out: ({ now: { making, pins } }) =>
    // What was searched is judged of the moment a case was prepared alone.
    (making.prepared ?? pins).leftOut.looks.map((look) => ({ look })),
  // canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
  // canon:kz6rn4 — The disclosure is stated and attributed
  conflict_stated: ({ now: { making, pins } }) =>
    pins.conflicts.flatMap(({ candidate, finding, act, stated: says, unseen, readInPart }) => {
      const one = act === null ? null : acknowledgedAct(making.state, making.project, act);
      if (one === null) return [];
      const acknowledged = { by: one.by, at: one.at };
      const apart = [...making.endsApart, ...making.rulesApart].find(
        ({ key, question }) => key === candidate && question === finding,
      );
      const its = { conflict: candidate as never, ...(apart === undefined ? {} : { end: apart.end }) };
      return [{ finding: asQuestion(finding), ...its, stated: says, unseen, readInPart, acknowledged }];
    }),
  // canon:1a89rd — A finding with an unresolved record contradiction may be published; publication discloses and never blocks
  conflicts_not_looked_for: (noticing) => {
    const findings = seenOf(noticing).flatMap(({ question, role }) => (role === null ? [asQuestion(question)] : []));
    return findings.length === 0 ? [] : [{ findings }];
  },
  own_side_found_wrong: foundWrong,
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  look_again: (noticing) =>
    putForward(noticing).flatMap(({ question }) => {
      const lookAgain = noticing.stances.get(question)?.lookAgain;
      return lookAgain !== undefined && movedAgain(lookAgain) ? [{ finding: asQuestion(question), lookAgain }] : [];
    }) as unknown as readonly Omit<Of<"look_again">, "notice">[],
  // canon:mha29n — Hunch debt blocks ratification; bias debt is disclosed and blocks nothing
  bias_debt: (noticing) =>
    putForward(noticing).flatMap(({ question, key }) => {
      const { state, ctx } = noticing.now.making;
      // Where the case itself finds the two alike it says so, though the pass that raises a debt hasn't compared them yet.
      if (noticing.now.document.chain.find((one) => one.key === key)?.concludedUnder === "in_force") return [];
      const act = noticing.stances.get(question)?.stance.conclusion?.act;
      const debt =
        act === undefined ? null : debtOf(state.given.bias, ctx, { kind: "finding" as never, id: act as string });
      const stands = debt?.stands ?? "undetermined";
      return stands === "open" || stands === "not_compared" || stands === "undetermined"
        ? [{ finding: asQuestion(question), stands }]
        : [];
    }),
  // canon:tzstsc — A leg on another team's finding is refused unless an acceptance of the named edition is in force
  rests_on_another_team: ({ now: { making } }) =>
    making.teams.map(({ question, leg, work, publisherRemoved }) => ({
      finding: asQuestion(question),
      leg,
      shownTheirs: work.shownTheirs,
      openIssues: work.openIssues.length,
      publisherRemoved,
    })),
  // canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
  determination_left_out: ({ now: { pins } }) =>
    pins.leftOut.undetermined.map((determination) => ({ determination: determination as Id<string> })),
  // Of an act with an outcome it is wanted, and stops the case (`slots.ts`).
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  act_fits_another: ({ now: { ofRules } }) => {
    const stated = outcomesOf(ofRules?.determinations ?? []);
    return (ofRules?.acts ?? []).flatMap(({ determination, fits }) =>
      fits === null || stated.has(determination) ? [] : [fits],
    );
  },
  // canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
  office_alike: officesAlike,
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  outcome_left_out: ({ now: { pins, ofRules } }) => {
    const told = new Map((ofRules?.whyOut ?? []).map((one) => [one.carried, one]));
    // One of which nothing more was told is left out for what the list that it is in says.
    const each = (all: readonly string[], why: "over" | "breach_not_stated" | "not_carried") =>
      all.map((carried) => told.get(carried) ?? { carried, determination: null, why, paper: null, cannotGo: null });
    return [
      ...each(pins.leftOut.ended, "over"),
      ...each(ofRules?.unbroken ?? [], "breach_not_stated"),
      ...each(ofRules?.unshown ?? [], "not_carried"),
    ];
  },
  // canon:1h6m8e — Release a captured document: vouch for it
  undoing_not_vouched: ({ document, now: { making } }) => {
    const shown = new Set<string>(
      document.outcomes.flatMap((one) => (one.is === "undone" ? [one.shows.passage.document] : [])),
    );
    return making.reach.materials.flatMap(({ material }) => {
      const digest = making.stated(material)?.stated;
      return digest !== undefined && shown.has(digest) && making.unvouched.has(material)
        ? [{ document: material as Id<string> }]
        : [];
    });
  },
  // What a slot couldn't read is wanted already (`readable`), so nothing of the rules is told then.
  // canon:d35sdn — A case that cites a rule and can state no outcome gives the reason, and its owners are warned first
  rule_not_stated: ({ now: { ofRules } }) =>
    (ofRules?.unstated ?? []).map(({ none, ...rule }) => ({ ...ruleOf(rule), none })),
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  rule_held_by: ({ now: { ofRules } }) =>
    (ofRules?.unstated ?? []).flatMap(({ why, ...rule }) => (why === null ? [] : [{ ...ruleOf(rule), why }])),
  // canon:1vvs96 — A case may claim no broken rule: whether it sets an act beside a rule is its owners' choice, in every edition
  rule_not_given: ({ now: { ofRules } }) =>
    (ofRules?.notGiven ?? []).map(({ why, ...rule }) => ({ ...ruleOf(rule), why })),
  // canon:1g7jyk — A case may describe the words of a law that are left open, and what an office did under them
  open_words_out: ({ now: { openOut } }) => openOut.map((rule) => ruleOf(rule)),
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  evidence_left_out: ({ now: { left } }) => left?.told ?? [],
  // canon:2jr8tk — A finding asserts no completeness, so it can be reused; a case asserts it about its claims, so it can be trusted
  support_left_out: ({ now: { left } }) => left?.support ?? [],
  // canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
  suggestion_aside: ({ now: { making, pins, left } }) => (left === null ? [] : asideTold(making, pins.findings, left)),
  // canon:zsh6r9 — Every owner of the project agrees to what a case holds before one of them signs it
  // canon:1ps0f1 — Civicsmith checks the marking of facts and opinions in a case, and then its publisher confirms it
  marking_seems: ({ document }) => {
    const seems = seemsMismarked(document);
    return seems.length === 0 ? [] : [{ seems }];
  },
  left_out_others: ({ now: { ofRules, left } }) =>
    (left?.stated?.others ?? ofRules?.leftOut?.others) === true ? [{}] : [],
  // canon:m8t6ry — What the team's record holds on a question counts, whether or not a member cited it
  left_out_against: ({ now: { ofRules, left } }) => {
    // One whose name has a word of a name kept inside is told by no name (`left-out.ts`).
    const isNamed = ({ norm, portion }: RuleOf): boolean =>
      left === null || left.stated?.rules.some((one) => one.norm === norm && one.portion === portion) === true;
    return (ofRules?.against ?? []).map(({ named, part, ...rule }) => ({
      ...ruleOf(rule),
      ...{ named: named && isNamed(rule), part },
    }));
  },
  // canon:kjhgd2 — Every edition after the first states what changed in it, and why
  rule_reads_otherwise: ({ now: { ofRules } }) =>
    (ofRules?.otherwise ?? []).map(({ last, part, read, reads, ...rule }) => ({
      ...ruleOf(rule),
      last,
      part,
      read,
      reads,
    })),
  left_out_unmentioned: ({ now: { ofRules } }) => {
    const told = new Map<string, RuleOf & { readonly documents: Unmentioned[] }>();
    for (const { determination, norm, portion, question, document } of ofRules?.unmentioned ?? []) {
      const key = JSON.stringify([determination, norm, portion]);
      const one = told.get(key) ?? { determination, norm, portion, documents: [] };
      told.set(key, one);
      one.documents.push({ question, document });
    }
    return [...told.values()];
  },
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  brought_by_rules: ({ now: { making } }) => {
    const documents = making.reach.materials.flatMap(({ material, by }) =>
      by.every((one) => one === "determination") ? [material] : [],
    );
    return documents.length === 0 ? [] : [{ documents }];
  },
  // canon:7jqj2r — An expunging reaches live state and what comes after, not past editions
  // canon:tnxf4b — The removal of cited material is never silent
  shown_no_more: ({ now: { ofRules } }) => (ofRules?.shownNoMore ?? []).map((of) => ({ of })),
  // canon:nh6ewp — The published form of an obligation-against-act finding
  cause_not_shown: ({ now: { ofRules } }) => (ofRules?.causeless ?? []).map((determination) => ({ determination })),
  // canon:m6s7s4 — Holding has no time limit, is shown as a state, and nothing of it is public
  waits_for_publication: ({ now: { pins } }) => pins.leftOut.waiting.map((what) => ({ what })),
  // canon:tnxf4b — The removal of cited material is never silent
  rests_on_what_is_left: ({ now: { making } }) => [...making.left.values()],
  // canon:pn8y9a — A calculation records its question, terms, period, inputs, engine, recipe, kind, method and focus
  method_note: ({ now: { making } }) => making.notes.map(({ calculation }) => ({ calculation })),
  calculation_inputs_moved: ({ now: { pins } }) =>
    pins.calculations.flatMap(({ calculation, stale }) => (stale ? [{ calculation: calculation as Id<"CALC"> }] : [])),
  // canon:a9zqec — The case document states an unset axis in words, never as a default and never by omitting it
  bar_not_set: ({ document: { bar }, now }) =>
    now.undrawn.has("bar")
      ? []
      : (["capture", "connection"] as const).flatMap((axis) => (bar?.[axis] == null ? [{ axis }] : [])),
  // canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
  timeline_left_out: ({ now: { pins } }) => (pins.leftOut.events === 0 ? [] : [{ events: pins.leftOut.events }]),
  // canon:1xppq4 — Case
  timeline_events: ({ now: { events } }) => (events.length === 0 ? [] : [{ events }]),
  // canon:xpbt1b — What would fall due after its source ended is no longer owed
  duty_ended: ({ now: { left } }) => left?.ended ?? [],
  // canon:711200 — A published case says, from the record, which of its parts the assistant drafted
  machine_drafted: ({ document: { machineDrafts: parts } }) => (parts.length === 0 ? [] : [{ parts }]),
  // canon:g7jv8z — A member's contribution to a published case is credited at one of four levels, chosen by the member at the act
  credited_to_the_team: ({ now: { making } }) => {
    const members = making.credited().toTheTeam;
    return members === 0 ? [] : [{ members }];
  },
  // canon:t3ek38 — Each counted week is sealed with an independent timestamp, opened when the project publishes
  opens_weeks: ({ document, now: { making } }) => {
    const named = recordsNamed(document).map(({ id }) => id);
    const weeks = weeksToOpen(making.state.given.network, making.ctx, making.project, named);
    return weeks.weeks.length === 0 ? [] : [{ weeks }];
  },
};

/** The part of a case that a notice is of, where that isn't its documents. */
const NOTICE_OF: Readonly<Partial<Record<CaseNotice["notice"], EvidencePart>>> = {
  taken_from_the_last: "previous",
  search_left_out: "searched",
  conflict_stated: "contradictions",
  conflicts_not_looked_for: "contradictions",
  own_side_found_wrong: "contradictions",
  look_again: "findings",
  bias_debt: "lens",
  rests_on_another_team: "chain",
  determination_left_out: "determinations",
  act_fits_another: "determinations",
  waits_for_publication: "determinations",
  office_alike: "determinations",
  outcome_left_out: "outcomes",
  undoing_not_vouched: "outcomes",
  rule_not_stated: "determinations",
  rule_held_by: "determinations",
  rule_not_given: "determinations",
  open_words_out: "determinations",
  left_out_others: "determinations",
  left_out_against: "determinations",
  rule_reads_otherwise: "determinations",
  left_out_unmentioned: "determinations",
  shown_no_more: "determinations",
  cause_not_shown: "determinations",
  method_note: "calculations",
  calculation_inputs_moved: "calculations",
  name_in_small_letters: "people",
  words_to_check: "chain",
  flag_open: "chain",
  person_facts: "people",
  bar_not_set: "bar",
  timeline_left_out: "timeline",
  timeline_events: "timeline",
  duty_ended: "chain",
  machine_drafted: "chain",
  opens_weeks: "team",
  credited_to_the_team: "people",
};
/** Everything an owner is shown of a case, in the order of the contract, and of which parts something they should be
 *  shown couldn't be read. It answers at once. */
export function noticesOf(noticing: Noticing) {
  const unread = new Set<EvidencePart>();
  const notices = (Object.keys(NOTICES) as CaseNotice["notice"][]).flatMap((notice) => {
    const found = orElse<readonly object[] | null>(() => NOTICES[notice](noticing), null);
    if (found === null) unread.add(NOTICE_OF[notice] ?? "materials");
    return (found ?? []).map((one) => ({ notice, ...one }) as CaseNotice);
  });
  return { notices, unread };
}
