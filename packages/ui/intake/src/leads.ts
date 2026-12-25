// Leads: something a member was told and may look into, who looked and what they found, and sharing it with a project.

import { codeWord } from "@civicsmith/edge-words";
import type { ProjectStanding } from "@civicsmith/kernel-authority";
import type { Lead, LeadLook, LookState, listLeads, readLead } from "@civicsmith/slice-looks";
import {
  type Arguments,
  type Ask,
  act,
  called,
  empty,
  expunged,
  field,
  form,
  type Given,
  gap,
  heading,
  identifier,
  layout,
  link,
  look,
  type Missing,
  moment,
  type OpRef,
  type Phrase,
  paragraph,
  type RefOf,
  row,
  type Screen,
  type ScreenView,
  said,
  screenAddress,
  section,
  state,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { OPS } from "./ops.ts";
import {
  AT,
  documentAt,
  isProject,
  orNull,
  pageAt,
  projectNamed,
  standingOf,
  type Turned,
  turning,
  type WithProjects,
  withProjects,
} from "./parts.ts";
import { clockTyped, instantOf } from "./when.ts";

type AnswerOf<O> = RefOf<O> extends OpRef<infer _A, infer T, infer _C, infer _N> ? T : never;
type Reads = {
  readonly leads: AnswerOf<typeof listLeads>;
  readonly lead: WithProjects<AnswerOf<typeof readLead>>;
  readonly project: ProjectStanding;
};
type Points = "nothing" | "address" | "record";
type Memory = {
  readonly recorded: number;
  readonly found: LookState | null;
  readonly points: Points;
  readonly turned: Turned;
  readonly turnedLooks: Turned;
};
type Leads = ScreenView<Reads, Memory>;

const PAGE = 25;
const space = called(" ");
const FOUND = ["present", "partial", "looked_absent", "looked_indeterminate"] as const satisfies LookState[];
const POINTS: readonly (readonly [Points, Phrase])[] = [
  ["nothing", "screen.leads.points-nothing"],
  ["address", "screen.leads.points-address"],
  ["record", "screen.leads.points-record"],
];
const of = ({ memory }: Leads, name: string): string => `${name}-${memory.recorded}`;

/** The project the screen was opened from, for which a lead may be shared: its address names it, with a lead or alone. */
const fromProject = ({ address: { subject, within } }: Leads): string | null =>
  subject !== null && isProject(subject) ? subject : within;
const leadAddress = (view: Leads, lead: string): string =>
  screenAddress(AT.leads, { subject: lead, within: fromProject(view) });

const wordsOf = ({ words }: Pick<Lead, "words">): View => (words === null ? expunged : written(words));
/** How far a lead was looked into; that nobody looked is no finding that it isn't there. */
// canon:cbck84 — Four neighbors of Undetermined, each visibly different: Withheld, Unrated, Nobody looked, Refused
const lookedInto = ({ state: found }: Lead): View => (found === null ? gap("nobody") : said(codeWord("looks", found)));
const writer = ({ by }: Lead, me: string | undefined): View =>
  by === me ? said("screen.leads.by-you") : said({ key: "screen.leads.by", values: { member: by } });

// ---- the list ----

function writing(view: Leads): View {
  const { memory, remember } = view;
  return section(
    "screen.leads.write",
    form(
      field({
        name: of(view, "words"),
        label: "screen.leads.words",
        takes: "lines",
        ownWords: true,
      }),
      field({ name: of(view, "where"), label: "screen.leads.where", help: "screen.leads.optional", takes: "line" }),
      layout(
        "acts",
        act(OPS.recordLead, {
          args: ({ typed }) => {
            const words = typed(of(view, "words")).trim();
            return words === ""
              ? { missing: "screen.leads.words-needed" }
              : { words, locator: orNull(typed(of(view, "where"))) };
          },
          reason: "own",
          label: "screen.leads.write-down",
          tone: "primary",
          then: () => remember({ recorded: memory.recorded + 1, turned: [] }),
        }),
      ),
      // canon:cntv9f — A lead is readable by its author and those it was shared with
      layout("small", said("screen.leads.private")),
    ),
  );
}

function listed(view: Leads): View {
  const { readings, memory, remember, me } = view;
  return section(
    "screen.leads.yours",
    state(
      readings.leads,
      ({ items, next }) =>
        together(
          layout(
            "sheet",
            ...items.map((lead) =>
              row({
                key: lead.lead,
                mark: withIcon("hunch"),
                words: wordsOf(lead),
                beneath: [
                  lookedInto(lead),
                  writer(lead, me?.member),
                  moment(lead.at),
                  lead.sharedWith.length === 0 ? said("screen.leads.unshared") : said("screen.leads.shared"),
                ],
                end: link(leadAddress(view, lead.lead), said("screen.intake.open-it"), { as: "button" }),
              }),
            ),
          ),
          turning("leads", memory.turned, next, (turned) => remember({ turned })),
        ),
      {
        none: ({ items }) => items.length === 0 && memory.turned.length === 0,
        empty: empty("screen.leads.none"),
      },
    ),
  );
}

// ---- one lead ----

/** What a look named, where it named anything. */
function pointsTo({ look: { result } }: LeadLook): View | null {
  switch (result?.kind) {
    case "address":
    case "cut_address":
      return result.address === null ? expunged : identifier(result.address);
    case "record":
      return result.id.startsWith("INFO-")
        ? documentAt(result.id)
        : together(said("screen.leads.in-record"), space, identifier(result.id));
    case "passage":
    case "capture":
      return said("screen.leads.in-a-document");
    default:
      return null;
  }
}

function story(view: Leads): View {
  const { readings, memory, remember, me } = view;
  return state(readings.lead, ({ lead, looks: { items, next }, standings }) =>
    together(
      layout(
        "sheet",
        row({
          mark: withIcon("hunch"),
          words: wordsOf(lead),
          beneath: [
            writer(lead, me?.member),
            moment(lead.at),
            lead.locator === null ? null : together(said("screen.leads.might-be"), space, written(lead.locator)),
            lookedInto(lead),
          ],
        }),
        ...items.map((one) =>
          row({
            key: one.look.id,
            mark: withIcon("search"),
            words: [
              said({ key: "screen.leads.looked", values: { member: one.look.by } }),
              space,
              one.words === null ? expunged : written(one.words),
            ],
            beneath: [said(codeWord("looks", one.look.state)), moment(one.look.at), pointsTo(one)],
          }),
        ),
        ...lead.sharedWith.map(({ project, reason, at }) =>
          row({
            key: project,
            mark: withIcon("project"),
            words: [said("screen.leads.shared-with"), space, projectNamed(project, standings)],
            beneath: [moment(at), reason === null ? expunged : written(reason)],
          }),
        ),
      ),
      turning("looks", memory.turnedLooks, next, (turnedLooks) => remember({ turnedLooks })),
      recording(view, lead),
      sharing(view, lead),
    ),
  );
}

/** What a look found, where it found anything: an address, or something the record holds, by its id or its address. */
function resultOf(view: Leads, { typed }: Given): { readonly [key: string]: string } | null | Missing {
  const { found, points } = view.memory;
  if ((found !== "present" && found !== "partial") || points === "nothing")
    return found === "present" ? { missing: "screen.leads.names-needed" } : null;
  const which = typed(of(view, "which")).trim();
  if (which === "") return { missing: "screen.leads.names-needed" };
  return points === "address"
    ? { kind: "address", address: which }
    : { kind: "record", id: which.split("/").at(-1) ?? which };
}

// canon:p206m9 — A member's lead is an authority
function recording(view: Leads, { lead }: Lead): View {
  const { memory, remember } = view;
  const { found, points } = memory;
  return section(
    "screen.leads.record",
    layout(
      "panel",
      form(
        field({
          name: "found",
          label: "screen.leads.found",
          takes: { one: FOUND.map((value) => ({ value, words: said(codeWord("looks", value)) })) },
          choices: "plain",
          atOnce: {
            stands: found ?? "",
            choose: (value) => remember({ found: FOUND.find((one) => one === value) ?? null }),
          },
        }),
        found === "present" || found === "partial"
          ? [
              field({
                name: "points",
                label: "screen.leads.points",
                takes: { one: POINTS.map(([value, words]) => ({ value, words: said(words) })) },
                choices: "menu",
                atOnce: {
                  stands: points,
                  choose: (value) =>
                    remember({ points: value === "address" || value === "record" ? value : "nothing" }),
                },
              }),
              points === "nothing"
                ? null
                : field({
                    name: of(view, "which"),
                    label: points === "address" ? "screen.leads.which-address" : "screen.leads.which-record",
                    ...(points === "record" && { help: "screen.leads.which-record-help" as const }),
                    takes: "line",
                  }),
            ]
          : null,
        field({
          name: of(view, "looked"),
          label: "screen.leads.where-looked",
          help: "screen.leads.where-looked-help",
          takes: "lines",
          ownWords: true,
        }),
        field({ name: of(view, "day"), label: "screen.leads.day", help: "screen.leads.day-help", takes: "day" }),
        field({ name: of(view, "clock"), label: "screen.leads.clock", takes: "line" }),
        layout(
          "acts",
          act(OPS.recordLeadLook, {
            on: lead,
            args: (
              given,
            ):
              | Arguments<{ lead: string; at: string | null; state: string; result: unknown; words: string }>
              | Missing => {
              if (found === null) return { missing: "screen.leads.found-needed" };
              const result = resultOf(view, given);
              if (result !== null && "missing" in result) return result as Missing;
              const words = given.typed(of(view, "looked")).trim();
              if (words === "") return { missing: "screen.leads.looked-needed" };
              const on = given.typed(of(view, "day")).trim();
              const clock = clockTyped(given.typed(of(view, "clock")));
              if (on !== "" && clock === null) return { missing: "screen.leads.clock-needed" };
              return { lead, at: on === "" ? null : instantOf(on, clock ?? ""), state: found, result, words };
            },
            reason: "own",
            label: "screen.leads.record-look",
            tone: "primary",
            then: () => remember({ recorded: memory.recorded + 1, found: null, points: "nothing" }),
          }),
        ),
      ),
    ),
  );
}

// canon:cntv9f — A lead is readable by its author and those it was shared with
function sharing(view: Leads, { lead, by, sharedWith }: Lead): View | null {
  if (by !== view.me?.member) return null;
  const project = fromProject(view);
  if (project !== null && sharedWith.some((one) => one.project === project)) return null;
  return section(
    "screen.leads.share",
    layout(
      "panel",
      project === null
        ? paragraph(said("screen.leads.share-from"))
        : together(
            paragraph(
              said("screen.leads.share-with"),
              space,
              projectNamed(project, [view.readings.project], "screen.add.the-project"),
            ),
            layout(
              "acts",
              act(OPS.shareLead, {
                on: lead,
                args: ({ reason }) => ({ lead, project, reason }),
                label: "screen.leads.share-it",
                tone: "primary",
              }),
            ),
          ),
      layout("small", said("screen.leads.share-says")),
    ),
  );
}

// ---- the screen ----

// canon:q8r5es — Leads
export const leads: Screen<Reads, Memory> = {
  id: "leads",
  at: AT.leads,
  frame: "working",
  title: "screen.leads.title",
  place: "add",
  opens: ["lead"],
  memory: { recorded: 0, found: null, points: "nothing", turned: [], turnedLooks: [] },
  asks: ({ subject, within }, memory): { readonly [K in keyof Reads]: Ask<Reads[K]> } => {
    const asked: { [K in keyof Reads]?: Ask<Reads[K]> } =
      subject === null || isProject(subject)
        ? { leads: look(OPS.listLeads, { after: pageAt(memory.turned), limit: PAGE }) }
        : {
            lead: withProjects(
              look(OPS.readLead, { lead: subject, after: pageAt(memory.turnedLooks), limit: PAGE }),
              ({ lead }) => lead.sharedWith.map(({ project }) => project),
            ),
            ...(within !== null && { project: standingOf(within) }),
          };
    return asked as { readonly [K in keyof Reads]: Ask<Reads[K]> };
  },
  draw: (view) => {
    const { subject } = view.address;
    const listing = subject === null || isProject(subject);
    return together(
      listing ? null : layout("top", link(screenAddress(AT.leads), said("screen.leads.all"))),
      heading(
        "screen.leads.purpose",
        listing ? "screen.leads.title" : { thing: said("screen.leads.one"), card: [said("screen.leads.lede")] },
        said("screen.leads.lede"),
      ),
      ...(listing ? [writing(view), listed(view)] : [story(view)]),
    );
  },
};
