// What a member records of a rule: that it was still in force on a day, that a body adopted it, that a law imposes it on
// one, that it is a benchmark for one, and how it stands to a law; and entering a rule, or taking up a proposed one.

import { codeWord } from "@civicsmith/edge-words";
import type { NormsProposal, PartTaken } from "@civicsmith/substrate-norm-binding";
import type { CopyKind, HeldPortion, Norm } from "@civicsmith/substrate-norms";
import type { AdoptionMode } from "@civicsmith/substrate-standards";
import {
  act,
  field,
  form,
  type Given,
  layout,
  type Phrase,
  type Reading,
  said,
  state,
  together,
  type View,
  type ViewPart,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import { atTimes, DATE, menu, menuAtOnce, note, standardAt, zoneIn } from "./parts.ts";
import { isKind, KINDS, LAWS, type StandardView, sent } from "./standard-page.ts";
import { doneBy, doneTo, eventIn, lawIn, PART, partOf, sourceIn, UNTOLD, WHOLE, whomIn } from "./standard-parts.ts";
import { enteringTarget, setsTarget, targetBefore } from "./standard-target.ts";

export const dayField = (name: string, label: Phrase, help?: Phrase): View =>
  field({ name, label, ...(help !== undefined && { help }), takes: "day" });

// ---- until when, and whom ----

// canon:zpzwpr — A member may record that a held version is known to be in force through a date
export function stillInForce(view: StandardView, norm: string): View {
  const { memory, remember } = view;
  const name = `through-${memory.made.through}`;
  return form(
    dayField(name, "screen.standard.through", "screen.standard.through-help"),
    sourceIn(view, "through", "screen.standard.through-source"),
    layout(
      "acts",
      act(OPS.recordKnownThrough, {
        label: "screen.standard.record-through",
        tone: "primary",
        args: ({ typed, reason }) => {
          const { chosen } = memory.source.through;
          if (typed(name) === "") return { missing: "screen.standard.day-needed" };
          if (chosen === null) return { missing: "screen.subject.source-needed" };
          return { norm, through: typed(name), source: chosen.passage, reason };
        },
        then: () => remember(sent(memory, "through")),
      }),
    ),
  );
}

/** The provisions of a rule that are held, one of which may be all that was taken in. */
type Held = readonly Pick<HeldPortion, "path">[];
/** How much of the rule was taken in: all of it, one provision held, or what can't be named here. Nothing is taken for the
 *  whole but what a member says is. */
// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
const takesIn = (name: string, label: Phrase, held: Held): View =>
  menu(
    name,
    label,
    [
      { value: WHOLE, words: said("screen.standard.takes-whole") },
      ...held.map(({ path }) => ({
        value: `${PART}${path}`,
        words: said({ key: "screen.standard.takes-provision", values: { path } }),
      })),
      { value: UNTOLD, words: said("screen.standard.takes-untold") },
    ],
    "screen.standard.takes-help",
  );
/** What was chosen, as its act takes it, or `null` where nothing was. */
const takesGiven = (chosen: string | null | undefined): PartTaken | null => {
  if (!chosen) return null;
  return chosen === WHOLE ? { whole: true } : { whole: false, path: partOf(chosen) };
};

const MODES = ["by_reference", "voluntary", "by_accreditation"] as const satisfies readonly AdoptionMode[];
/** A standard's edition, as its detail holds it. */
const editionOf = ({ kind, detail }: Norm): string | null =>
  kind === "standard" && typeof detail === "object" && detail !== null && "edition" in detail
    ? String(detail.edition)
    : null;

/** The edition that was adopted and how, asked of a standard alone. */
const modeIn = (name: string, edition: string | null): View | null =>
  edition === null
    ? null
    : together(
        said({ key: "screen.standard.edition-is", values: { edition } }),
        menu(
          name,
          "screen.standard.mode",
          MODES.map((value) => ({ value, words: said(codeWord("standards", value)) })),
        ),
      );
const adoptionDetail = (edition: string | null, mode: string | null) =>
  edition === null ? null : { edition, localAmendments: [], mode };

// canon:m2h4y2 — A norm binds a body on a date when the body, or the body it is part of, issued or adopted it, the body relied on it, a binding norm incorporates it, or a held law imposes it
export function adopted(view: StandardView, norm: Norm, held: Held): View {
  const { memory, remember, readings } = view;
  const { adoptedBy: by, made } = memory;
  const at = (name: string): string => `adopt-${name}-${made.adopt}`;
  // By the body: what one did is never taken for another's.
  const eventOf = at(`event-${memory.whom.adopt.chosen?.id ?? ""}`);
  const edition = editionOf(norm);
  const section = doneBy(view, "adopt", "adopt", {
    label: "screen.standard.part-adopting",
    passage: "screen.standard.adopting-source",
  });
  return form(
    menuAtOnce(
      at("by"),
      "screen.standard.adopted-by",
      [
        { value: "rule", words: said("screen.standard.by-rule") },
        { value: "event", words: said("screen.standard.by-event") },
      ],
      by,
      (value) => remember({ adoptedBy: value }),
    ),
    by === "rule"
      ? lawIn(view, "adopt", "screen.standard.adopting-act", "screen.standard.adopting-act-help", null, norm.id)
      : null,
    by === "event" ? whomIn(view, "adopt", "screen.standard.body", "screen.standard.body-help") : null,
    by !== "event" || memory.whom.adopt.chosen === null
      ? null
      : eventIn(eventOf, "screen.standard.adopting-event", atTimes(readings.events)),
    by === "rule" ? section.fields : null,
    dayField(at("from"), "screen.standard.adopted-from"),
    takesIn(at("takes"), "screen.standard.takes-adopted", held),
    modeIn(at("mode"), edition),
    by === "rule" ? null : sourceIn(view, "adopt", "screen.subject.source"),
    layout(
      "acts",
      act(OPS.recordAdoption, {
        label: "screen.standard.record-adoption",
        tone: "primary",
        args: ({ typed, chosen, reason }) => {
          const [event, mode, from] = [chosen(eventOf), chosen(at("mode")), typed(at("from"))];
          const takes = takesGiven(chosen(at("takes")));
          const { chosen: law } = memory.law.adopt;
          if (by === "" || (by === "rule" ? law === null : !event)) return { missing: "screen.standard.act-needed" };
          // One that happened gives its own day; a rule's start is stated.
          if (by === "rule" && from === "") return { missing: "screen.standard.day-needed" };
          if (takes === null) return { missing: "screen.standard.takes-needed" };
          if (edition !== null && !mode) return { missing: "screen.standard.mode-needed" };
          const source = memory.source.adopt.chosen;
          const shown =
            by === "rule"
              ? section.given()
              : source === null
                ? { missing: "screen.subject.source-needed" as const }
                : { path: null, cites: source.passage };
          if ("missing" in shown) return shown;
          return {
            norm: norm.id,
            body: by === "event" ? (memory.whom.adopt.chosen?.id ?? null) : null,
            act: by === "rule" ? { norm: law?.id ?? "", path: shown.path } : { event: event ?? "" },
            cites: shown.cites,
            from: from === "" ? { event: event ?? "" } : { date: from },
            takes,
            detail: adoptionDetail(edition, mode),
            reason,
          };
        },
        then: () => remember(sent(memory, "adopt")),
      }),
    ),
  );
}

export function imposed(view: StandardView, norm: string, held: Held): View {
  const { memory, remember } = view;
  const name = `impose-takes-${memory.made.impose}`;
  const section = doneBy(view, "impose", "impose", {
    label: "screen.standard.part-imposing",
    passage: "screen.standard.imposing-source",
  });
  return form(
    whomIn(view, "impose", "screen.standard.body", "screen.standard.body-help"),
    lawIn(view, "impose", "screen.standard.imposing-law", "screen.standard.imposing-law-help", LAWS, norm),
    section.fields,
    takesIn(name, "screen.standard.takes-law", held),
    layout(
      "acts",
      act(OPS.recordImposition, {
        label: "screen.standard.record-imposition",
        tone: "primary",
        args: ({ chosen, reason }) => {
          const takes = takesGiven(chosen(name));
          const [body, law] = [memory.whom.impose.chosen, memory.law.impose.chosen];
          if (body === null) return { missing: "screen.standard.body-needed" };
          if (law === null) return { missing: "screen.standard.law-needed" };
          const by = section.given();
          if ("missing" in by) return by;
          if (takes === null) return { missing: "screen.standard.takes-needed" };
          return { norm, body: body.id, by: { norm: law.id, path: by.path }, takes, cites: by.cites, reason };
        },
        then: () => remember(sent(memory, "impose")),
      }),
    ),
  );
}

// canon:pcme27 — A standard that binds no body here is still held, as a benchmark
export function benchmark(view: StandardView, norm: string): View {
  const { memory, remember } = view;
  return form(
    whomIn(view, "benchmark", "screen.standard.body", "screen.standard.body-help"),
    layout(
      "acts",
      act(OPS.declareBenchmark, {
        label: "screen.standard.record-benchmark",
        tone: "primary",
        args: ({ reason }) =>
          memory.whom.benchmark.chosen === null
            ? { missing: "screen.standard.body-needed" }
            : { norm, body: memory.whom.benchmark.chosen.id, reason },
        then: () => remember(sent(memory, "benchmark")),
      }),
    ),
  );
}

const ROLES = ["amends", "repeals", "renumbers", "recodifies", "refers_to", "defines", "excepts"] as const;
const TEMPORAL: readonly string[] = ["amends", "repeals", "renumbers", "recodifies"];
/** Those by which the other rule, or a provision of it, goes on at a place in this one. */
const MOVES: readonly string[] = ["renumbers", "recodifies"];
/** How it stands to a law, by the act its kind has for it: a law relates to a rule; a policy carries one out; and a law
 *  takes a standard in. Which provision of each is asked too, and which can't be told is never recorded as the whole. */
// canon:61zmpc — Amendment, repeal, renumbering and recodification are relations from captured enactments, adopted by a member where they change an answer
export function related(view: StandardView, norm: Norm, held: Held): ViewPart {
  const { memory, remember } = view;
  const { kind } = norm;
  const at = (name: string): string => `relate-${name}-${memory.made.relate}`;
  const isLaw = LAWS.includes(kind);
  const isPolicy = kind === "policy" || kind === "commitment";
  const edition = editionOf(norm);
  if (!isLaw && !isPolicy && edition === null) return note("screen.standard.relate-decision");
  const isOwn = isLaw || isPolicy;
  // What this rule does, and to what of the other; or, of a standard, what the law does that takes it in.
  const doing = isOwn
    ? doneBy(
        view,
        "own",
        "relate",
        {
          label: isLaw ? "screen.standard.part-own" : "screen.standard.part-own-policy",
          ...(isLaw && { help: "screen.standard.part-own-help" as const }),
          passage: "screen.standard.relate-own",
        },
        true,
      )
    : doneBy(view, "relate", "relate", {
        label: "screen.standard.part-taking-in",
        passage: "screen.standard.imposing-source",
      });
  const done = doneTo(view, "relate", isLaw ? "screen.standard.part-other" : "screen.standard.part-other-policy");
  const law = memory.law.relate.chosen;
  const options = {
    label: "screen.standard.relate",
    tone: "primary",
    then: () => remember(sent(memory, "relate")),
  } as const;
  /** Both ends, and the passage that shows it. */
  const ends = () => {
    if (law === null) return { missing: "screen.standard.law-needed" as const };
    const [by, to] = [doing.given(), done.given()];
    if ("missing" in by) return by;
    if ("missing" in to) return to;
    return { own: { norm: norm.id, path: by.path }, other: { norm: law.id, path: to.path }, cites: by.cites };
  };
  return form(
    note(
      isLaw
        ? "screen.standard.relate-law"
        : isPolicy
          ? "screen.standard.relate-policy"
          : "screen.standard.relate-standard",
    ),
    isLaw
      ? menu(
          at("role"),
          "screen.standard.role",
          ROLES.map((value) => ({ value, words: said(codeWord("norms", value)) })),
        )
      : null,
    // One provision of a law may do it to another of the same law.
    lawIn(
      view,
      "relate",
      "screen.standard.other",
      "screen.standard.law-help",
      isOwn ? null : LAWS,
      isLaw && held.length > 0 ? null : norm.id,
    ),
    isOwn ? done.fields : null,
    doing.fields,
    isOwn ? null : takesIn(at("takes"), "screen.standard.takes-law", held),
    isLaw ? dayField(at("effective"), "screen.standard.effective", "screen.standard.effective-help") : null,
    layout(
      "acts",
      isLaw
        ? act(OPS.relateLaw, {
            ...options,
            args: ({ chosen, typed, reason }) => {
              const [role, effective] = [chosen(at("role")), typed(at("effective"))];
              if (!role) return { missing: "screen.standard.role-needed" };
              // Where it went is this rule or a provision of it: one that isn't listed can't be named as the new place.
              if (MOVES.includes(role) && memory.part.own === UNTOLD)
                return { missing: "screen.standard.part-new-place" };
              const both = ends();
              if ("missing" in both) return both;
              if (TEMPORAL.includes(role) && effective === "") return { missing: "screen.standard.day-needed" };
              return {
                role,
                from: both.own,
                to: both.other,
                cites: both.cites,
                effective: TEMPORAL.includes(role) ? { date: effective } : null,
                reason,
              };
            },
          })
        : isPolicy
          ? act(OPS.recordImplements, {
              ...options,
              args: ({ reason }) => {
                const both = ends();
                return "missing" in both
                  ? both
                  : { policy: both.own, implemented: both.other, cites: both.cites, reason };
              },
            })
          : act(OPS.incorporate, {
              ...options,
              args: ({ chosen, reason }) => {
                if (law === null) return { missing: "screen.standard.law-needed" };
                const by = doing.given();
                if ("missing" in by) return by;
                const takes = takesGiven(chosen(at("takes")));
                if (takes === null) return { missing: "screen.standard.takes-needed" };
                return {
                  law: { norm: law.id, path: by.path },
                  standard: norm.id,
                  edition: edition ?? "",
                  takes,
                  cites: by.cites,
                  reason,
                };
              },
            }),
    ),
  );
}

// ---- entering one ----

const COPIES = [
  "official",
  "codifier",
  "in_force",
  "draft",
  "superseded",
  "production",
  "vendor_model",
  "undetermined",
] as const satisfies readonly CopyKind[];
const HELD = {
  text: "screen.standard.held-text",
  cited: codeWord("norms", "cited"),
  not_found: codeWord("norms", "not_found"),
} as const;
const ACCESS = ["free", "reading_room", "paywalled"] as const;
const FORMS = ["decision", "order", "ruling"] as const;

export type ProposedNorm = Extract<NormsProposal, { readonly norm: unknown }>["norm"];
/** The fields of a rule and what they come to: a member's own declaration, or what a proposal of one leaves open. A rule
 *  is taken up only with its text, so of one proposed that is what the member names where the proposal has none. */
function declared(
  view: StandardView,
  proposed: ProposedNorm | null = null,
): {
  readonly fields: ViewPart;
  readonly taken: (given: Given) => { readonly missing: Phrase } | Readonly<Record<string, unknown>>;
} {
  const { memory, remember, readings } = view;
  const { kind, held } = memory;
  const at = (name: string): string => `declare-${name}-${memory.made.declare}`;
  const [proposedText] = proposed?.text ?? [];
  const isDecision = kind === "court" || kind === "agency";
  const replaced = memory.law.supersedes.chosen;
  const text = proposedText ?? memory.source.declare.chosen?.passage ?? null;
  const target = held === "text" && setsTarget(kind) ? enteringTarget(view, text?.document ?? null, replaced) : null;
  // By the entry replaced: what was said of one is never taken for another.
  const which = replaced?.keepsText === true ? at(`which-${replaced.id}`) : null;
  const line = (name: string, label: Phrase, help?: Phrase): View =>
    field({ name: at(name), label, takes: "line", ...(help !== undefined && { help }) });
  const zone = zoneIn(atTimes(readings.zone));
  /** A bound of its period: stated by the same passage as its text, or not stated. */
  const bound = (day: string, cites: unknown): object =>
    day === "" || !("zone" in zone)
      ? { stated: false }
      : { stated: true, date: { value: day, precision: day.length === 10 ? "day" : "edtf", zone: zone.zone }, cites };
  return {
    fields: together(
      (proposed?.kind ?? null) !== null
        ? null
        : menuAtOnce(
            at("kind"),
            "screen.standard.kind",
            Object.entries(KINDS).map(([value, words]) => ({ value, words: said(words) })),
            kind,
            (value) => remember({ kind: value }),
          ),
      proposed !== null ? null : line("citation", "screen.standard.citation", "screen.standard.citation-help"),
      ...((proposed?.issuer ?? null) !== null
        ? []
        : [
            whomIn(view, "issuer", "screen.standard.issuer", "screen.standard.issuer-help"),
            memory.whom.issuer.chosen === null ? line("issuer", "screen.standard.issuer-name") : null,
          ]),
      proposed !== null
        ? null
        : menuAtOnce(
            at("held"),
            "screen.standard.held",
            Object.entries(HELD).map(([value, words]) => ({ value, words: said(words) })),
            held,
            (value) => remember({ held: value }),
          ),
      proposedText === undefined && (held === "text" || held === "cited")
        ? sourceIn(view, "declare", held === "text" ? "screen.standard.text" : "screen.standard.cited-by")
        : null,
      held === "not_found"
        ? field({
            name: at("places"),
            label: "screen.standard.places",
            help: "screen.standard.places-help",
            takes: "lines",
          })
        : null,
      held === "not_found" ? line("request", "screen.standard.request") : null,
      menu(
        at("copy"),
        "screen.standard.copy",
        COPIES.map((value) => ({ value, words: said(codeWord("norms", value)) })),
      ),
      held === "text"
        ? together(
            line("start", "screen.standard.start", "screen.standard.bound-help"),
            line("end", "screen.standard.end", "screen.standard.bound-help"),
          )
        : null,
      kind === "standard"
        ? together(
            line("designation", "screen.standard.designation", "screen.standard.designation-help"),
            line("edition", "screen.standard.edition"),
            menu(at("access"), "screen.standard.access", [
              ...ACCESS.map((value) => ({ value, words: said(codeWord("standards", value)) })),
              { value: "unknown", words: said("screen.standard.access-unknown") },
            ]),
          )
        : null,
      isDecision
        ? together(
            menu(
              at("form"),
              "screen.standard.form",
              FORMS.map((value) => ({ value, words: said(codeWord("judgments", value)) })),
            ),
            whomIn(view, "proceeding", "screen.standard.proceeding", "screen.standard.proceeding-help"),
          )
        : null,
      lawIn(
        view,
        "supersedes",
        "screen.standard.supersedes",
        "screen.standard.supersedes-help",
        isKind(kind) ? [kind] : null,
        null,
      ),
      // canon:mfmh17 — Declaring a norm, and entering one cited or not found
      // canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
      which === null
        ? null
        : menu(which, "screen.standard.which", [
            { value: "correction", words: said("screen.standard.which-correction") },
            { value: "later", words: said("screen.standard.which-later") },
          ]),
      replaced === null ? null : note("screen.standard.replaces-says"),
      replaced?.holdsMore === true ? note("screen.standard.replaces-more") : null,
      replaced?.target === undefined ? null : targetBefore(replaced.target, target !== null),
      target?.fields ?? null,
    ),
    taken: (given) => {
      const { typed, chosen } = given;
      const text = (name: string): string => typed(at(name)).trim();
      const source = proposedText === undefined ? memory.source.declare.chosen : { passage: proposedText };
      const issuer = memory.whom.issuer.chosen;
      const isIssued = (proposed?.issuer ?? null) !== null;
      if (kind === "") return { missing: "screen.standard.kind-needed" };
      if (proposed === null && text("citation") === "") return { missing: "screen.standard.citation-needed" };
      if (!isIssued && issuer === null && text("issuer") === "") return { missing: "screen.standard.issuer-needed" };
      if (held === "") return { missing: "screen.standard.held-needed" };
      if (held !== "not_found" && source === null) return { missing: "screen.subject.source-needed" };
      const places = typed(at("places"))
        .split("\n")
        .map((one) => one.trim())
        .filter(Boolean);
      if (held === "not_found" && places.length === 0) return { missing: "screen.standard.places-needed" };
      const copy = chosen(at("copy"));
      if (!copy) return { missing: "screen.standard.copy-needed" };
      const bounds = [text("start"), text("end")] as const;
      if (bounds.some((one) => one !== "" && !DATE.test(one))) return { missing: "screen.subject.date-form" };
      if (bounds.some((one) => one !== "") && !("zone" in zone)) return { missing: zone.missing };
      const access = chosen(at("access"));
      if (kind === "standard" && (text("designation") === "" || text("edition") === "" || !access))
        return { missing: "screen.standard.standard-needed" };
      const is = chosen(at("form"));
      if (isDecision && !is) return { missing: "screen.standard.form-needed" };
      const { chosen: proceeding } = memory.whom.proceeding;
      const answer = which === null ? null : chosen(which);
      if (which !== null && !answer) return { missing: "screen.standard.which-needed" };
      const aim = target?.taken(given) ?? { target: null };
      if ("missing" in aim) return aim;
      return {
        // What a proposal says of it already isn't given again: it would be the member's word against the proposal's.
        ...(proposed === null && { citation: text("citation") }),
        ...((proposed?.kind ?? null) === null && { kind }),
        ...(!isIssued && { issuer: issuer === null ? { name: text("issuer") } : { entity: issuer.id } }),
        ...(proposedText === undefined && {
          held:
            held === "text"
              ? { state: "text", text: [source?.passage] }
              : held === "cited"
                ? { state: "cited", citedBy: source?.passage }
                : { state: "not_found", search: { places, request: text("request") || null, answer: null } },
        }),
        copy: { declared: copy, saysOfItself: [], currentThrough: null },
        period: { start: bound(bounds[0], source?.passage), end: bound(bounds[1], source?.passage) },
        basis: null,
        supersedes: replaced?.id ?? null,
        corrects: answer === null ? null : answer === "correction",
        inquiry: null,
        restrictedTo: null,
        detail:
          kind === "standard"
            ? {
                designation: text("designation"),
                edition: text("edition"),
                editionDate: null,
                access: access === "unknown" ? null : access,
                target: aim.target,
              }
            : isDecision
              ? {
                  form: is,
                  madeIn: proceeding === null ? null : { proceeding: proceeding.id },
                  reporters: [],
                  approves: null,
                }
              : aim.target === null
                ? null
                : { family: null, forceSource: null, owner: null, target: aim.target },
      };
    },
  };
}

// canon:vq682y — The member records the requirement the office had to meet, and Civicsmith states what the evidence shows
export function entering(view: StandardView): View {
  const { memory, remember, go } = view;
  const { fields, taken } = declared(view);
  return form(
    note("screen.standard.declare-says"),
    fields,
    layout(
      "acts",
      act(OPS.declareNorm, {
        // "Standard" is said only of a code that conduct is measured against.
        // canon:qczjb6 — What members read of a norm
        label: memory.kind === "standard" ? "screen.standard.declare-standard" : "screen.standard.declare",
        tone: "primary",
        args: (given) => {
          const rule = taken(given);
          return ("missing" in rule ? rule : { ...rule, reason: given.reason }) as never;
        },
        then: ({ written: { id } }) => {
          remember(sent(memory, "declare"));
          go(standardAt(id));
        },
      }),
    ),
  );
}

/** Taking up a rule that was proposed: what the proposal says of it stands, and the member gives the rest. */
export function takingUp(view: StandardView, proposal: string, proposed: ProposedNorm): View {
  const { memory, remember, go } = view;
  const { fields, taken } = declared(view, proposed);
  return form(
    said({ key: "screen.standard.adopting", values: { citation: proposed.citation } }),
    note("screen.standard.adopting-says"),
    fields,
    layout(
      "acts",
      act(OPS.acceptNormsProposal, {
        label: "screen.standard.adopt-proposed",
        tone: "primary",
        args: (given) => {
          const declaration = taken(given);
          return (
            "missing" in declaration
              ? declaration
              : { proposal, taken: { uptake: "as_proposed" }, declaration, reason: given.reason }
          ) as never;
        },
        then: ({ written: { made } }) => {
          remember(sent(memory, "declare"));
          go(standardAt(made));
        },
      }),
    ),
  );
}

/** Whether a proposal leaves something open, which its op takes as the declaration: of a rule, much; of an adoption, its
 *  start, how much of the rule, the body where something that happened adopted it, and how a standard was adopted; of an
 *  imposition, how much of the rule; of a discretion, who holds
 *  it and whether the provision says by what they decide. The rest leave nothing open: a relation says itself how much of a standard a law takes in. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export const leavesOpen = (proposal: NormsProposal): boolean =>
  "norm" in proposal ||
  "adoption" in proposal ||
  "imposition" in proposal ||
  ("force" in proposal && proposal.force.force === "discretionary");

/** Taking up a proposed adoption, imposition or discretion: what the proposal says stands, and the member gives the rest. The
 *  provisions held aren't read here, so one alone is recorded on the page of the rule. */
// canon:dt3xpm — A proposal becomes a norm only by a member's adopting act, and at most once
export function takingUpOpen(
  view: StandardView,
  id: string,
  proposal: Exclude<NormsProposal, { readonly norm: unknown } | { readonly relation: unknown }>,
  rule: Reading<Norm> | undefined,
): View {
  const { memory, remember } = view;
  const at = (name: string): string => `take-${name}-${memory.made.adopt}`;
  const body = memory.whom.adopt.chosen;
  const take = (declared: (given: Given) => object): View =>
    layout(
      "acts",
      act(OPS.acceptNormsProposal, {
        label: "screen.standard.adopt-proposed",
        tone: "primary",
        args: (given) => {
          const declaration = declared(given);
          return (
            "missing" in declaration
              ? declaration
              : { proposal: id, taken: { uptake: "as_proposed" }, declaration, reason: given.reason }
          ) as never;
        },
        then: () => remember({ ...sent(memory, "adopt"), proposal: "" }),
      }),
    );
  if ("force" in proposal)
    // canon:d0epzv — A policy provision is mandatory or discretionary, and a discretionary one names who holds the discretion and its criteria
    return form(
      note("screen.standard.adopting-says"),
      whomIn(view, "adopt", "screen.standard.holder", "screen.standard.holder-help"),
      menu(at("criteria"), "screen.standard.criteria", [
        { value: "cited", words: said("screen.standard.criteria-cited") },
        { value: "none", words: said("screen.standard.criteria-unstated") },
      ]),
      take(({ chosen }) => {
        const criteria = chosen(at("criteria"));
        if (body === null) return { missing: "screen.standard.holder-needed" };
        if (!criteria) return { missing: "screen.standard.criteria-needed" };
        return {
          detail: { holder: body.id, criteria: criteria === "cited" ? [proposal.force.cites] : { stated: false } },
        };
      }),
    );
  if ("imposition" in proposal)
    return form(
      note("screen.standard.adopting-says"),
      takesIn(at("takes"), "screen.standard.takes-law", []),
      take(({ chosen }) => {
        const takes = takesGiven(chosen(at("takes")));
        return takes === null ? { missing: "screen.standard.takes-needed" } : { takes };
      }),
    );
  const { act: by } = proposal.adoption;
  const event = "event" in by ? by.event : null;
  return state(atTimes(rule) ?? { is: "waiting" }, (norm) => {
    const edition = editionOf(norm);
    return form(
      note("screen.standard.adopting-says"),
      event === null ? null : whomIn(view, "adopt", "screen.standard.body", "screen.standard.body-help"),
      dayField(at("from"), "screen.standard.adopted-from"),
      takesIn(at("takes"), "screen.standard.takes-adopted", []),
      modeIn(at("mode"), edition),
      take(({ typed, chosen }) => {
        const [from, mode] = [typed(at("from")), chosen(at("mode"))];
        if (event !== null && body === null) return { missing: "screen.standard.body-needed" };
        // One that happened gives its own day; a rule's start is stated.
        if (event === null && from === "") return { missing: "screen.standard.day-needed" };
        const takes = takesGiven(chosen(at("takes")));
        if (takes === null) return { missing: "screen.standard.takes-needed" };
        if (edition !== null && !mode) return { missing: "screen.standard.mode-needed" };
        return {
          body: event === null ? null : (body?.id ?? null),
          from: from === "" ? { event } : { date: from },
          takes,
          detail: adoptionDetail(edition, mode),
        };
      }),
    );
  });
}
