// The findings of a case, each opening with its claim and its strength, and beneath that, layer by layer, what it rests
// on and what would overturn it.

import { codeWord } from "@civicsmith/edge-words";
import type { CaseLeg, ChainFinding, CitedOccurrence, DividedFrom } from "@civicsmith/slice-case-facts";
import type { CasePage, FindingOpening, FindingPage } from "@civicsmith/slice-public-read";
import {
  article,
  called,
  facts as factsOfNames,
  identifier,
  layout,
  link,
  list,
  paragraph,
  type Reading,
  row,
  said,
  state,
  strong,
  together,
  type View,
  type ViewPart,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { editionAddress } from "./addresses.ts";
import { chainedOf, documentCalled, findingCalled, materialOf, numberOf, theirWork } from "./cites.ts";
import { gradeOfCopy } from "./evidence.ts";
import type { Facts } from "./facts.ts";
import {
  credited,
  dayWithin,
  joined,
  layer,
  line,
  named,
  sentences,
  space,
  standsAs,
  toBuildOn,
  when,
  worldTime,
} from "./parts.ts";
import { differs, opens } from "./strength.ts";

type IconName = Parameters<typeof withIcon>[0];
/** What the evidence is looked up in. A draft has its facts in parts, some of which may not be there yet. */
export type Held = { readonly [K in "findings" | "chain" | "materials"]: Facts[K] | null };

/** That the law or the order behind a duty ended before it fell due, or that behind what was forbidden ended, and which
 *  documents of the case show it. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
const endedSaid = (
  facts: Held,
  { lastDay, exact, shownIn }: NonNullable<CitedOccurrence["ended"]>,
  over: "screen.published.due-ended" | "screen.published.forbidden-ended",
): readonly ViewPart[] => [
  said({ key: exact ? over : `${over}-latest`, values: { day: dayWithin(lastDay) } }),
  shownIn.length === 0
    ? null
    : sentences(
        said("screen.published.ended-shown"),
        joined(
          shownIn.map((shown) => documentCalled(facts, shown)),
          "; ",
        ),
      ),
];

/** That a member held a duty, or what was forbidden, to be excused by an exception, in its words, and the documents it is
 *  cited from. */
// canon:qv9g37 — An exception that lawfully discharges a duty is held with it
const excusedSaid = (facts: Held, { excused }: Pick<CitedOccurrence, "excused">): readonly ViewPart[] =>
  excused === undefined
    ? []
    : excused.exception === null
      ? [said("screen.published.excused-untold")]
      : [
          named("screen.published.excused", written(excused.exception)),
          sentences(
            said("screen.published.excused-shown"),
            joined(
              excused.shownIn.map((shown) => documentCalled(facts, shown)),
              "; ",
            ),
          ),
        ];

/** What one leg rests on, by its kind: never a bare id. */
function restsOn(
  facts: Held,
  leg: CaseLeg,
): { readonly icon: IconName | null; readonly is: ViewPart; readonly more: readonly ViewPart[] } {
  if ("accepted" in leg) {
    return { icon: "elsewhere", is: theirWork(leg.accepted), more: [] };
  }
  if ("published" in leg)
    return {
      icon: "finding",
      is: said("screen.published.leg-published"),
      more: [identifier(leg.published.address)],
    };
  if ("standard" in leg) {
    const { title, madeBy: maker, citedAs, access, binding, text } = leg.standard;
    return {
      icon: "standard",
      is: called(title),
      more: [
        line(
          called(maker),
          called(citedAs),
          said(codeWord("case-facts", access)),
          sentences(
            said({ key: codeWord("case-facts", binding.answer), values: { body: binding.body } }),
            written(binding.because),
          ),
        ),
        text === null ? null : written(text),
      ],
    };
  }
  if ("occurrence" in leg) {
    const { duty, owedBy, owedTo, due, ended, forbidden } = leg.occurrence;
    if (forbidden)
      return {
        icon: "standard",
        is: line(named("screen.published.forbidden-to", called(owedBy)), called(duty)),
        more: [
          owedTo === null ? null : named("screen.published.forbidden-toward", called(owedTo)),
          named("screen.published.forbidden-set-off", written(forbidden.setOff)),
          ...(ended === undefined ? [] : endedSaid(facts, ended, "screen.published.forbidden-ended")),
          ...excusedSaid(facts, leg.occurrence),
        ],
      };
    // A copy for a reviewer covers the act and the office by the same words, where nobody has looked its document through: then
    // it has no day either, and that none could be determined isn't what it says (`legCut` of `slice/case-checks`).
    const isCovered = duty === owedBy;
    return {
      icon: "due",
      is: called(duty),
      more: [
        line(
          named("screen.published.owed-by", called(owedBy)),
          owedTo === null ? null : named("screen.published.owed-to", called(owedTo)),
          due === null ? null : named("screen.published.fell-due", worldTime(due)),
        ),
        due === null && ended === undefined && !isCovered ? said("screen.published.due-none") : null,
        ...(ended === undefined ? [] : endedSaid(facts, ended, "screen.published.due-ended")),
        ...excusedSaid(facts, leg.occurrence),
      ],
    };
  }
  if ("connection" in leg) {
    const { from, relationship, to, asserted } = leg.connection;
    return {
      icon: "connection",
      is: together(called(from), space, called(relationship), space, called(to)),
      more: [line(called(asserted.by), written(asserted.says))],
    };
  }
  if ("version" in leg) {
    const capture = leg.version === "undetermined" ? null : leg.version.capture;
    const material = materialOf(facts, capture);
    return {
      icon: "document",
      is: capture === null ? said("screen.published.version-untold") : documentCalled(facts, capture),
      more: [
        material === null || material.is === "observation" ? null : gradeOfCopy(material),
        ...leg.passages.map(({ quoted }) => written(quoted)),
      ],
    };
  }
  const { target } = leg;
  if (target.kind === "inquiry")
    return { icon: "finding", is: findingCalled(facts, keyOf(facts, target.inquiry)), more: [] };
  return { icon: null, is: said(codeWord("basis", "calculation")), more: [] };
}

/** The key of the finding that answers a question here, `null` where none does. */
const keyOf = ({ chain }: Held, question: string): string | null =>
  chain?.find(({ inquiry }) => inquiry === question)?.key ?? null;

/** A finding's legs, in order, each supporting it or cutting against it. */
export const legsOf = (facts: Held, { legs }: Pick<ChainFinding, "legs">): View =>
  layout(
    "sheet",
    ...legs.map((leg, at) => {
      const { icon, is, more } = restsOn(facts, leg);
      return row({
        key: `leg-${at}`,
        mark: icon === null ? null : withIcon(icon),
        words: line(
          strong(said({ key: "screen.published.leg", values: { n: at + 1 } })),
          said(codeWord("basis", leg.role)),
          is,
        ),
        beneath: more,
      });
    }),
  );

const OFFICE = [
  ["criteria", "screen.published.criteria-applied"],
  ["condition", "screen.published.condition"],
  ["cause", "screen.published.cause"],
  ["effect", "screen.published.effect"],
] as const;
/** The earlier form of a finding against an office, in a member's words: what it was to do, what it did, why, and what came of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
// canon:wbsmnh — A finding against an office names what the office is measured against
export const againstOffice = ({ againstOffice: form }: ChainFinding): ViewPart =>
  form === null
    ? null
    : factsOfNames([
        ["screen.published.office", called(form.office)],
        ...OFFICE.flatMap(([part, name]) => {
          const stated = form[part];
          return stated === null
            ? []
            : [
                [
                  name,
                  stated === "not_established" ? said("screen.published.cause-not-established") : written(stated.says),
                ] as const,
              ];
        }),
        ...(form.recommendation === null
          ? []
          : [["screen.published.recommendation", written(form.recommendation)] as const]),
      ]);

/** What would overturn it, or who chose to publish it with nothing stated, and when. */
const falsifierOf = ({ falsifier: held }: ChainFinding): View =>
  "stated" in held
    ? paragraph(written(held.stated))
    : together(
        paragraph(said("screen.published.falsifier-none")),
        layout("small", line(credited(held.acceptedBy), when(held.acceptedAt))),
      );

/** Whether its sets of reasons share an origin, and what they share. */
const independenceOf = ({ independence: { state: stands, shared } }: ChainFinding): View =>
  together(
    paragraph(said(codeWord("basis", stands))),
    ...shared.map(({ first, second, through }) =>
      layout(
        "small",
        called(first),
        called(" · "),
        called(second),
        called(": "),
        joined(
          through.map((kind) =>
            said(kind === "not_stated" ? codeWord("case-facts", "not_stated") : codeWord("basis.origin-kind", kind)),
          ),
          ", ",
        ),
      ),
    ),
  );

/** What published editions say of a question, `null` where it wasn't asked: a draft asks nothing of them. */
export type PublishedOf = (question: string) => Reading<FindingPage> | null;

/** A question by the finding that answers it: here, or in the newest published edition that has it, with its claim. */
function answeredBy(facts: Held, question: string, publishedOf: PublishedOf): View {
  const key = keyOf(facts, question);
  if (key !== null) return findingCalled(facts, key);
  const page = publishedOf(question);
  const last = page?.is === "read" ? page.value.published.at(-1) : undefined;
  return last === undefined
    ? identifier(question)
    : line(
        written(last.claim),
        link(editionAddress(last.in), called(last.title)),
        said({ key: "screen.published.edition", values: { edition: last.in.edition } }),
        standsAs(last.in, last.standing),
        toBuildOn(last.in, last),
      );
}

/** The questions a case's findings were divided from or beside, that no finding here answers. */
export const dividedElsewhere = (facts: Held): readonly string[] => {
  const named = (facts.chain ?? []).flatMap(({ dividedFrom }) =>
    dividedFrom === null ? [] : [dividedFrom.parent, ...dividedFrom.siblings],
  );
  return [...new Set<string>(named)].filter((one) => one !== "not_published" && keyOf(facts, one) === null);
};

/** Where its question was divided from another's: that this is one part, and the rest, by name where it is published. */
// canon:7xjzw9 — A published child names its parent and its siblings
const dividedOf = (facts: Held, held: DividedFrom, publishedOf: PublishedOf): View =>
  together(
    paragraph(said("screen.published.divided-says")),
    held.parent === "not_published"
      ? layout("small", said("screen.published.divided-parent-not"))
      : paragraph(named("screen.published.divided-parent", answeredBy(facts, held.parent, publishedOf))),
    ...held.siblings.map((one) =>
      paragraph(named("screen.published.divided-other", answeredBy(facts, one, publishedOf))),
    ),
    held.othersNotPublished ? layout("small", said("screen.published.divided-others-not")) : null,
  );

/** What Civicsmith states against an office in a finding, by its key, drawn from what the case states of rules. */
export type AgainstOf = (finding: string) => ViewPart;

/** Everything beneath a finding, a layer for each; but for what stands against an office, which is never folded. */
export function layersOf(
  facts: Held,
  held: ChainFinding,
  key: string,
  printing: boolean,
  againstOf: AgainstOf,
  publishedOf: PublishedOf = () => null,
): View {
  const at = (name: string): string => `${key}-${name}`;
  return together(
    againstOf(held.key),
    againstOffice(held),
    layer(printing, at("rests"), "screen.published.rests-on", legsOf(facts, held)),
    layer(printing, at("overturn"), "screen.published.overturn", falsifierOf(held)),
    held.grounds.length === 0
      ? null
      : layer(printing, at("grounds"), "screen.published.grounds", groundsOf(held), independenceOf(held)),
    held.dividedFrom === null
      ? null
      : layer(printing, at("divided"), "screen.published.divided", dividedOf(facts, held.dividedFrom, publishedOf)),
    held.concludedUnder === "in_force"
      ? null
      : layout(
          "small",
          said(
            held.concludedUnder === "another"
              ? "screen.published.concluded-under-another"
              : "screen.published.concluded-under-untold",
          ),
        ),
  );
}
/** The sets of reasons said to be enough, and by whom. */
const groundsOf = ({ grounds }: ChainFinding): View =>
  list(
    grounds.map(({ label, assertedBy, at, statement }) =>
      line(called(label), credited(assertedBy), when(at), statement === null ? null : written(statement)),
    ),
  );

/** The findings the case's own rest on further down, which it reaches and doesn't put forward. */
export const beneathOf = (facts: Held, printing: boolean, againstOf: AgainstOf, publishedOf?: PublishedOf): ViewPart =>
  (facts.chain ?? []).flatMap((held, at) =>
    numberOf(facts, held.key) !== null
      ? []
      : [
          article({
            key: `beneath-${at}`,
            over: "screen.published.beneath",
            finds: called(held.claim),
            body: together(
              paragraph(written(held.question)),
              layersOf(facts, held, `beneath-${held.key}`, printing, againstOf, publishedOf),
            ),
          }),
        ],
  );

/** The grades other published editions give the same finding, each under its own case, where any differ. */
// canon:5ph26k — A case has no strength of its own
export function elsewhere(
  { edition }: Pick<CasePage, "edition">,
  opening: FindingOpening,
  published: Reading<FindingPage> | null,
): ViewPart {
  if (published === null || published.is === "waiting") return null;
  return state(published, (page) => {
    // An older edition of this case is no other case, and what it said is told where the editions are.
    const others = page.published.filter((one) => one.in.case !== edition.case && differs(one.opening, opening));
    const more = page.next === null ? null : layout("small", said("screen.published.elsewhere-more"));
    if (others.length === 0) return more;
    const toRelyOn = (one: (typeof others)[number]): ViewPart => {
      const build = toBuildOn(one.in, one);
      return build === null ? null : paragraph(build);
    };
    return together(
      layout("small", said("screen.published.elsewhere")),
      layout(
        "sheet",
        ...others.map((one) =>
          row({
            key: `${one.in.case}-${one.in.edition}`,
            mark: withIcon("case"),
            words: line(
              link(editionAddress(one.in), called(one.title)),
              said({ key: "screen.published.edition", values: { edition: one.in.edition } }),
            ),
            // canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
            beneath: together(standsAs(one.in, one.standing), toRelyOn(one), opens(one.opening)),
          }),
        ),
      ),
      more,
    );
  });
}

/** One finding of the case. */
export function findingOf(
  page: Pick<CasePage, "edition">,
  facts: Held,
  opening: FindingOpening,
  at: number,
  publishedOf: PublishedOf,
  againstOf: AgainstOf,
  printing: boolean,
): View {
  const held = chainedOf(facts, opening.key);
  return article({
    key: `finding-${at}`,
    over: { key: "screen.published.finding", values: { n: at + 1 } },
    finds: held === null ? null : called(held.claim),
    body: together(
      opens(opening),
      elsewhere(page, opening, publishedOf(opening.question)),
      held === null ? null : layersOf(facts, held, opening.key, printing, againstOf, publishedOf),
    ),
  });
}
