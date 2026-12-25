// The findings of a case, each opening with its claim and its strength, and beneath that, layer by layer, what it rests
// on and what would overturn it.

import { codeWord } from "@civicsmith/edge-words";
import type { ChainFinding } from "@civicsmith/slice-case-facts";
import type { Withholding } from "@civicsmith/slice-public-docket";
import type { CasePage, FindingOpening, FindingPage } from "@civicsmith/slice-public-read";
import {
  article,
  called,
  facts as factsOfNames,
  identifier,
  layout,
  link,
  list,
  madeBy,
  origin,
  type Phrase,
  paragraph,
  type Reading,
  recreated,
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
import { chainedOf, documentCalled, findingCalled, materialOf, numberOf } from "./cites.ts";
import { gradeOfCopy } from "./evidence.ts";
import { any, each, type Facts, isWithheld, type Partly, seen, told, withheldBy } from "./facts.ts";
import {
  credited,
  given,
  isGiven,
  joined,
  layer,
  line,
  named,
  plain,
  quoted,
  sentences,
  space,
  standsAs,
  toBuildOn,
  when,
  worldTime,
} from "./parts.ts";
import { differs, opens } from "./strength.ts";

type Beneath = Exclude<Partly<ChainFinding>, Withholding>;
type Leg = Exclude<Partly<ChainFinding["legs"][number]>, Withholding>;
type IconName = Parameters<typeof withIcon>[0];
/** What the evidence is looked up in. A draft has its facts in parts, some of which may not be there yet. */
export type Held = { readonly [K in "findings" | "chain" | "materials"]: Facts[K] | null };

/** What one leg rests on, by its kind: never a bare id. */
function restsOn(
  facts: Held,
  leg: Leg,
): { readonly icon: IconName | null; readonly is: ViewPart; readonly more: ViewPart[] } {
  if ("accepted" in leg)
    return {
      icon: "elsewhere",
      is: seen(leg.accepted, (work) =>
        // canon:e7763z — Another team's work is marked wherever it appears, and a finding not recreated never looks like one that was
        // canon:yqe3tz — The origin family: the team's own work carries no mark, and everything else says who made it
        madeBy(
          { by: "elsewhere", team: together(plain(work.team)) },
          line(
            plain(work.case),
            seen(work.edition, (edition) => said({ key: "screen.published.edition", values: { edition } })),
            seen(work.recreated, (how) => recreated(how === "recreated" ? "recreated" : "in_part")),
            origin({
              by: "accepted",
              facts: seen(work.accepted, ({ by, at, reason }) => line(credited(by), when(at), quoted(reason))),
            }),
          ),
          seen(work.shownTheirs, (shown) =>
            layout("small", said(shown === true ? "screen.published.theirs" : "screen.published.theirs-not-shown")),
          ),
          seen(work.address, (address) => layout("small", identifier(address as string))),
          ...notes("screen.published.work-missing", work.missing),
          ...notes("screen.published.work-unconfirmed", work.unconfirmed),
          ...notes("screen.published.work-issues", work.openIssues),
        ),
      ),
      more: [],
    };
  if ("published" in leg)
    return {
      icon: "finding",
      is: said("screen.published.leg-published"),
      more: [seen(leg.published, ({ address }) => seen(address, (at) => identifier(at as string)))],
    };
  if ("standard" in leg)
    return {
      icon: "standard",
      is: seen(leg.standard, ({ title }) => plain(title)),
      more: [
        seen(leg.standard, ({ madeBy: maker, citedAs, access, binding }) =>
          line(
            plain(maker),
            plain(citedAs),
            seen(access, (how) => said(codeWord("case-facts", how as "free"))),
            seen(binding, ({ answer, body, because }) =>
              sentences(
                seen(answer, (is) =>
                  said({ key: codeWord("case-facts", is as "binds"), values: { body: told(body) ?? "" } } as Phrase),
                ),
                quoted(because),
              ),
            ),
          ),
        ),
        seen(leg.standard, ({ text }) =>
          seen(text, (portion) => (portion === null ? null : written(portion as string))),
        ),
      ],
    };
  if ("occurrence" in leg)
    return {
      icon: "due",
      is: seen(leg.occurrence, ({ duty }) => plain(duty)),
      more: [
        seen(leg.occurrence, ({ owedBy, owedTo, due }) =>
          line(
            named("screen.published.owed-by", plain(owedBy)),
            seen(owedTo, (to) => (to === null ? null : named("screen.published.owed-to", called(to as string)))),
            seen(due, (at) => (at === null ? null : named("screen.published.fell-due", worldTime(at)))),
          ),
        ),
      ],
    };
  if ("connection" in leg)
    return {
      icon: "connection",
      is: seen(leg.connection, ({ from, relationship, to }) =>
        together(plain(from), space, plain(relationship), space, plain(to)),
      ),
      more: [
        seen(leg.connection, ({ asserted }) =>
          seen(asserted, ({ by, says }) => line(plain(by as string), quoted(says))),
        ),
      ],
    };
  if ("version" in leg) {
    const cited = told(leg.version);
    const capture = cited === null || cited === "undetermined" ? null : (told(cited.capture) as string | null);
    const material = materialOf(facts, capture);
    return {
      icon: "document",
      is: seen(leg.version, (version) =>
        version === "undetermined" ? said("screen.published.version-untold") : documentCalled(facts, capture),
      ),
      more: [
        material === null || material.is === "observation" ? null : gradeOfCopy(material),
        ...each(leg.passages, ({ quoted: words }) => together(quoted(words))),
      ],
    };
  }
  const target = told(leg.target);
  if (target !== null && target.kind === "inquiry") {
    const asked = told(target.inquiry);
    const key = told(facts.chain ?? [])?.flatMap((one) => {
      const held = told(one) as Beneath | null;
      return held !== null && told(held.inquiry) === asked ? [told(held.key) as string | null] : [];
    })[0];
    return { icon: "finding", is: findingCalled(facts, key ?? null), more: [] };
  }
  return { icon: null, is: said(codeWord("basis", "calculation")), more: [] };
}

/** Several short facts under a name, or nothing where there is none. */
const notes = (name: Phrase, all: readonly Partly<string>[] | Withholding): readonly View[] =>
  any(all)
    ? [
        layout(
          "small",
          named(
            name,
            joined(
              each(all, (one) => called(one as string)),
              "; ",
            ),
          ),
        ),
      ]
    : [];

/** A finding's legs, in order, each supporting it or cutting against it. */
export const legsOf = (facts: Held, { legs }: Beneath): View =>
  layout(
    "sheet",
    ...each(legs, (held, at) => {
      const leg = held as Leg;
      const { icon, is, more } = restsOn(facts, leg);
      return row({
        key: `leg-${at}`,
        mark: icon === null ? null : withIcon(icon),
        words: line(
          strong(said({ key: "screen.published.leg", values: { n: at + 1 } })),
          seen(leg.role, (role) => said(codeWord("basis", role as "supports"))),
          is,
        ),
        beneath: more,
      });
    }),
  );

const OFFICE = [
  ["criteria", "screen.published.criteria"],
  ["condition", "screen.published.condition"],
  ["cause", "screen.published.cause"],
  ["effect", "screen.published.effect"],
] as const;
/** The form of a finding against an office: what it was to do, what it did, why, and what came of it. */
// canon:nh6ewp — The published form of an obligation-against-act finding
export const againstOffice = ({ againstOffice: held }: Beneath): ViewPart =>
  seen(held, (form) =>
    form === null
      ? null
      : factsOfNames([
          ["screen.published.office", plain(form.office)],
          ...OFFICE.flatMap(([part, name]) => {
            const stated = form[part];
            return stated === null
              ? []
              : [
                  [
                    name,
                    seen(stated as Partly<{ says: string } | "not_established">, (one) =>
                      typeof one === "string"
                        ? said("screen.published.cause-not-established")
                        : quoted((one as { says: Partly<string> }).says),
                    ),
                  ] as const,
                ];
          }),
          ...(form.recommendation === null
            ? []
            : [["screen.published.recommendation", quoted(form.recommendation as Partly<string>)] as const]),
        ]),
  );

/** What would overturn it, or who chose to publish it with nothing stated, and when. */
const falsifierOf = ({ falsifier }: Beneath): ViewPart =>
  seen(falsifier, (held) =>
    "stated" in held
      ? paragraph(quoted(held.stated))
      : together(
          paragraph(said("screen.published.falsifier-none")),
          layout("small", line(credited(held.acceptedBy), when(held.acceptedAt))),
        ),
  );

/** Whether its sets of reasons share an origin, and what they share. */
const independenceOf = ({ independence }: Beneath): ViewPart =>
  seen(independence, ({ state: stands, shared }) =>
    together(
      paragraph(said(codeWord("basis", stands))),
      ...each(shared, (pair) =>
        layout(
          "small",
          plain(pair.first),
          called(" · "),
          plain(pair.second),
          called(": "),
          joined(
            each(pair.through, (kind) =>
              said(
                kind === "not_stated"
                  ? codeWord("case-facts", "not_stated")
                  : codeWord("basis.origin-kind", kind as "document"),
              ),
            ),
            ", ",
          ),
        ),
      ),
    ),
  );

/** What published editions say of a question, `null` where it wasn't asked: a draft asks nothing of them. */
export type PublishedOf = (question: string) => Reading<FindingPage> | null;

/** A question by the finding that answers it: here, or in the newest published edition that has it, with its claim. */
function answeredBy(facts: Held, question: string, publishedOf: PublishedOf): View {
  const key = (told(facts.chain ?? []) ?? []).flatMap((one) => {
    const held = told(one) as Beneath | null;
    return held !== null && told(held.inquiry) === question ? [told(held.key) as string | null] : [];
  })[0];
  if (key != null) return together(findingCalled(facts, key));
  const page = publishedOf(question);
  const last = page?.is === "read" ? page.value.published.at(-1) : undefined;
  return last === undefined
    ? identifier(question)
    : line(
        given(last.claim, (claim) => written(claim)),
        link(
          editionAddress(last.in),
          given(last.title, (title) => called(title)),
        ),
        said({ key: "screen.published.edition", values: { edition: last.in.edition } }),
        standsAs(last.in, last.standing),
        toBuildOn(last.in, last),
      );
}

/** The questions a case's findings were divided from or beside, that no finding here answers. */
export function dividedElsewhere(facts: Held): readonly string[] {
  const chain = (told(facts.chain ?? []) ?? []).flatMap((one) => {
    const held = told(one) as Beneath | null;
    return held === null ? [] : [held];
  });
  const here = chain.map((one) => told(one.inquiry) as string | null);
  const named = chain.flatMap(({ dividedFrom }) => {
    const held = told(dividedFrom);
    return held === null ? [] : [told(held.parent), ...(told(held.siblings) ?? []).map((one) => told(one))];
  }) as readonly (string | null)[];
  return [...new Set(named)].filter(
    (one) => one !== null && one !== "not_published" && !here.includes(one),
  ) as string[];
}

/** Where its question was divided from another's: that this is one part, and the rest, by name where it is published. */
// canon:7xjzw9 — A published child names its parent and its siblings
const dividedOf = (facts: Held, { dividedFrom }: Beneath, publishedOf: PublishedOf): ViewPart =>
  seen(dividedFrom, (held) =>
    held === null
      ? null
      : together(
          paragraph(said("screen.published.divided-says")),
          seen(held.parent, (parent) =>
            parent === "not_published"
              ? layout("small", said("screen.published.divided-parent-not"))
              : paragraph(named("screen.published.divided-parent", answeredBy(facts, parent as string, publishedOf))),
          ),
          ...each(held.siblings, (one) =>
            paragraph(named("screen.published.divided-other", answeredBy(facts, one as string, publishedOf))),
          ),
          seen(held.othersNotPublished, (others) =>
            others === true ? layout("small", said("screen.published.divided-others-not")) : null,
          ),
        ),
  );

/** Everything beneath a finding, a layer for each. */
export function layersOf(
  facts: Held,
  held: Beneath,
  key: string,
  printing: boolean,
  publishedOf: PublishedOf = () => null,
): View {
  const at = (name: string): string => `${key}-${name}`;
  return together(
    againstOffice(held),
    layer(printing, at("rests"), "screen.published.rests-on", legsOf(facts, held)),
    layer(printing, at("overturn"), "screen.published.overturn", falsifierOf(held)),
    any(held.grounds)
      ? layer(printing, at("grounds"), "screen.published.grounds", groundsOf(held), independenceOf(held))
      : null,
    held.dividedFrom === null
      ? null
      : layer(printing, at("divided"), "screen.published.divided", dividedOf(facts, held, publishedOf)),
    held.concludedUnder === "in_force"
      ? null
      : seen(held.concludedUnder, (under) =>
          layout(
            "small",
            said(
              under === "another"
                ? "screen.published.concluded-under-another"
                : "screen.published.concluded-under-untold",
            ),
          ),
        ),
  );
}
/** The sets of reasons said to be enough, and by whom. */
const groundsOf = ({ grounds }: Beneath): View =>
  list(
    each(grounds, ({ label, assertedBy, at, statement }) =>
      line(
        plain(label),
        credited(assertedBy),
        when(at),
        seen(statement, (says) => (says === null ? null : written(says as string))),
      ),
    ),
  );

/** The findings the case's own rest on further down, which it reaches and doesn't put forward. */
export function beneathOf(facts: Held, printing: boolean, publishedOf?: PublishedOf): ViewPart {
  const { chain } = facts;
  // Where all of them are withheld, each leg that rests on one says that it can't be shown.
  if (chain === null || isWithheld(chain)) return null;
  return chain
    .map((one, at) => {
      if (isWithheld(one)) return withheldBy(one.by);
      const held = one as Beneath;
      const key = told(held.key) as string | null;
      if (numberOf(facts, key) !== null) return null;
      return article({
        key: `beneath-${at}`,
        over: "screen.published.beneath",
        finds: plain(held.claim),
        body: together(
          paragraph(quoted(held.question)),
          layersOf(facts, held, `beneath-${key ?? at}`, printing, publishedOf),
        ),
      });
    })
    .filter((one) => one !== null);
}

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
              link(
                editionAddress(one.in),
                given(one.title, (title) => called(title)),
              ),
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
  printing: boolean,
): View {
  const published = isGiven(opening.question) ? publishedOf(opening.question) : null;
  const key = isGiven(opening.key) ? opening.key : null;
  const held = chainedOf(facts, key);
  return article({
    key: `finding-${at}`,
    over: { key: "screen.published.finding", values: { n: at + 1 } },
    finds: held !== null ? plain(held.claim) : given(opening.key, () => null),
    body: together(
      opens(opening),
      elsewhere(page, opening, published),
      held === null ? null : layersOf(facts, held as Beneath, key ?? String(at), printing, publishedOf),
    ),
  });
}
