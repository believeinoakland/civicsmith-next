// What this package offers the packages below it, each by the reader its slot takes, which the composition root passes on.
import type { PurposeWordsReader } from "@civicsmith/intake-acquisition";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { ActReader } from "@civicsmith/kernel-provenance";
import type { BundleView } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import type { WorkProduct, WorkProductSource } from "@civicsmith/slice-bias";
import type { FocusReader, TeamText } from "@civicsmith/slice-find";
import type { ProjectsReader } from "@civicsmith/slice-import";
import type { ProjectStandingReader, RestingReader } from "@civicsmith/slice-operations";
import { hasPublished } from "@civicsmith/slice-publication";
import type { ProjectFactsReader } from "@civicsmith/slice-registers";
import type { OpenGapReader, PursuitSource } from "@civicsmith/slice-understanding";
import type { EntityId } from "@civicsmith/substrate-entities";
import type { MoneyFactId } from "@civicsmith/substrate-money";
import type { ProjectConcernsReader } from "@civicsmith/substrate-organisations";
import type { TimelineItem, TimelineSource } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { foldAccount } from "./account.ts";
import { closedAccounts } from "./account-words.ts";
import { INTERVIEW_QUESTIONS } from "./accounts.ts";
import { type Act, isAct, type TextPart } from "./acts.ts";
import { type Book, bookOf, readBook } from "./books.ts";
import { asWhen, dayOf } from "./days.ts";
import { targetOf } from "./edges.ts";
import { drawnOn } from "./goes-on.ts";
import { TYPES } from "./ids.ts";
import { standingOf } from "./life.ts";
import { ownAfter } from "./moves.ts";
import { accept } from "./outcome.ts";
import { pageOf } from "./positions.ts";
import { readingOf, stanceShown } from "./reading.ts";
import { selectedNow } from "./selecting.ts";
import { Reading, readAs } from "./sight.ts";
import { everyShelf, ProjectsState, type Shelf } from "./state.ts";
import { HELD, MEASURED, READ_FROM } from "./tables.ts";
import { idOf, json, limitOf } from "./values.ts";
import { Said, wordRows } from "./words.ts";
import { foldWork } from "./work.ts";

/** A project as a call that sees it in full, or takes part in it, reads it; `null` for any other. */
function seen(state: ProjectsState, ctx: CallContext, project: string): Reading | null {
  const read = readAs(state, ctx, project);
  return read.ok ? read.value : null;
}

const actsOf = (shelf: Shelf): readonly Act[] => bookOf(shelf, "work")?.acts ?? [];

// canon:ejktdf — Search, traversal and the assistant's looking start inside the project's selection, with the whole record one visible step away
// canon:sj96jq — The focus decides what is shown first, never what a member may see
export const focusReader = (projects: C.Projects): FocusReader => {
  const state = ProjectsState.of(projects);
  return (ctx, project, after, limit) => {
    const reading = seen(state, ctx, project);
    if (reading === null) return null;
    const { eyes, shelf } = reading;
    const selected = selectedNow(bookOf(shelf, "selection")?.acts ?? []).map((one) => idOf(targetOf(one.selected)));
    const about = reading.work().work.objective?.about ?? [];
    const all = [
      ...selected.filter((id) => eyes.thing(id)),
      ...drawnOn(reading).filter((id) => eyes.question(id) !== null),
      ...about.filter((id) => eyes.entity(id) !== null),
    ];
    const page = pageOf(["focus", project], [...new Set(all)], (id) => id, after, limit);
    return page.ok ? { named: page.value.items, next: page.value.next } : null;
  };
};

// canon:d43k4p — A sweep does not run while unratified, paused, its project closed, or held
export const standingReader = (projects: C.Projects): ProjectStandingReader => {
  const state = ProjectsState.of(projects);
  return (project) => {
    if (state.given.owners(project) === null) return null;
    const shelf = state.shelf(project);
    return standingOf(shelf, actsOf(shelf));
  };
};

// canon:n7m2m0 — An unmonitored source that a live objective or published finding rests on is proposed for monitoring to its owners
export const restingReader = (projects: C.Projects): RestingReader => {
  const state = ProjectsState.of(projects);
  return (after, limit) => {
    const sources = everyShelf(state)
      .filter((shelf) => standingOf(shelf, actsOf(shelf)) === "open")
      .flatMap((shelf) =>
        shelf
          .rows(sql`SELECT thing FROM ${READ_FROM} WHERE project = ${shelf.project} AND how = 'source' ORDER BY thing`)
          .map(({ thing }) => ({ document: idOf(thing), project: shelf.project })),
      );
    const page = pageOf(["resting"], sources, ({ document, project }) => [project, document], after, limit);
    return page.ok ? { sources: page.value.items, next: page.value.next } : null;
  };
};

// canon:962bct — An imported finding is shown against the importing team's own bar
// canon:vat4nm — The bar is a property of a project, and nothing composes across projects
export const importReader = (projects: C.Projects): ProjectsReader => {
  const state = ProjectsState.of(projects);
  return {
    bar: (ctx, project) => {
      if (project === null) return state.given.defaultBar();
      const reading = seen(state, ctx, project);
      return reading === null ? "undetermined" : (reading.work().work.bar?.bar ?? null);
    },
    reading: async (ctx, project, question) => {
      const reading = seen(state, ctx, project);
      const held = reading?.stance(question) ?? null;
      if (reading === null || held === null || held.stance.state === "left") return null;
      const read = await readingOf(reading, question);
      if (read === null) return null;
      return { claim: stanceShown(reading, held, null)?.conclusion?.claim ?? null, strength: read.reading.strength };
    },
  };
};

const readFrom = (shelf: Shelf, how: "gap" | "fact"): readonly Id<string>[] =>
  shelf
    .rows(sql`SELECT thing FROM ${READ_FROM} WHERE project = ${shelf.project} AND how = ${how} ORDER BY thing`)
    .map(({ thing }) => idOf(thing));

/** The entities the questions a project draws on are about, of those the call may see. */
const askedAbout = (reading: Reading): readonly EntityId[] =>
  drawnOn(reading).flatMap((question) =>
    (reading.eyes.question(question)?.about ?? []).flatMap((one) => ("entity" in one ? [one.entity] : [])),
  );

// canon:g14nxg — The machine checks a member's declared ties against a project's entities and vendors; only the member and administrators see the result
export const concernsReader = (projects: C.Projects): ProjectConcernsReader => {
  const state = ProjectsState.of(projects);
  return {
    projects: (ctx) => state.given.everyProject().filter((project) => seen(state, ctx, project) !== null),
    concerns: (ctx, project) => {
      const reading = seen(state, ctx, project);
      if (reading === null) return null;
      const { eyes, shelf } = reading;
      const { objective, condition } = reading.work().work;
      const selected = selectedNow(bookOf(shelf, "selection")?.acts ?? []).map((one) => targetOf(one.selected));
      const entities = [
        ...(objective?.about ?? []),
        ...(condition?.needs ?? []).flatMap((need) => (need.needs === "flow" ? [need.of] : [])),
        ...askedAbout(reading),
        ...selected,
      ];
      const facts = [...selected.filter((id) => id.startsWith("MNY-")), ...readFrom(shelf, "fact")];
      return {
        entities: [...new Set(entities)].filter(
          (id) => eyes.entity(id) !== null,
        ) as readonly string[] as readonly EntityId[],
        moneyFacts: [...new Set(facts)].filter((id) => eyes.thing(id)) as readonly string[] as readonly MoneyFactId[],
        published: hasPublished(state.given.publication, project),
      };
    },
  };
};

// canon:3gq50j — Public registers brought in whole or in part, mechanically, unassisted first
export const factsReader = (projects: C.Projects): ProjectFactsReader => {
  const state = ProjectsState.of(projects);
  return (ctx, project) => {
    const reading = seen(state, ctx, project);
    if (reading === null) return null;
    const { objective } = reading.work().work;
    const about = [...new Set([...(objective?.about ?? []), ...askedAbout(reading)])]
      .map((id) => reading.eyes.entity(id))
      .filter((entity) => entity !== null);
    const isPlace = (kind: string): boolean => kind === "parcel";
    return {
      about: about.filter(({ kind }) => !isPlace(kind)).map(({ id }) => ({ entity: id })),
      days:
        objective === null || (objective.from === null && objective.to === null)
          ? null
          : { from: objective.from, to: objective.to },
      places: about.filter(({ kind }) => isPlace(kind)).map(({ label }) => label),
    };
  };
};

// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export const openGapReader = (projects: C.Projects): OpenGapReader => {
  const state = ProjectsState.of(projects);
  return (over, project) => {
    const shelves = project === null ? everyShelf(state) : [state.shelf(project)];
    return shelves.some(
      (shelf) =>
        shelf.row(
          sql`SELECT 1 AS held FROM ${READ_FROM} WHERE project = ${shelf.project} AND how = 'gap' AND thing = ${over}`,
        ) !== null,
    );
  };
};

// canon:z0917b — Pursuit record
// canon:2x4bv8 — Why the evidence is shared and the thinking is not
export const measurements = (projects: C.Projects): PursuitSource => {
  const state = ProjectsState.of(projects);
  return async (ctx, { projects: asked, before, limit }) => {
    const taken = asked.flatMap((project) => {
      const reading = seen(state, ctx, project);
      if (reading === null) return [];
      const { eyes, shelf } = reading;
      const rows = shelf.rows(sql`SELECT * FROM ${MEASURED} WHERE project = ${project} ORDER BY n DESC`);
      return rows
        .filter(({ read_from }) => json<readonly string[]>(read_from).every((id) => eyes.thing(id)))
        .map(({ at, work }) => ({
          at: String(at) as Instant,
          by: null,
          project,
          what: "measured" as const,
          of: idOf(work),
          source: "projects",
        }));
    });
    return taken
      .filter(({ at }) => before === null || Date.parse(at) < Date.parse(before))
      .sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
      .slice(0, limitOf(limit, 200));
  };
};

export const projectPurposeWords = (projects: C.Projects): PurposeWordsReader => {
  const state = ProjectsState.of(projects);
  return (ctx, { project }) => {
    const reading = project === null ? null : seen(state, ctx, project);
    const { book = null, work = null } = reading?.work() ?? {};
    if (reading === null || book === null || work?.objective == null) return null;
    const { words } = reading.said(book.id).must(work.objective, "text");
    const names = work.objective.about.flatMap((id) => reading.eyes.entity(id)?.label ?? []);
    return [...(words === null ? [] : [words]), ...names];
  };
};

// canon:7senfn — Authority, for a look
// canon:5cnh6y — A hidden project's run output keeps its bytes shared and its attribution withheld
export const objectiveReader = (projects: C.Projects): ActReader => {
  const state = ProjectsState.of(projects);
  const holds = (shelf: Shelf, act: string): boolean =>
    shelf.row(
      sql`SELECT 1 AS held FROM ${HELD} WHERE project = ${shelf.project} AND kind = 'work' AND bundle = ${act}`,
    ) !== null;
  return (ctx, act) => everyShelf(state).some((shelf) => holds(shelf, act) && seen(state, ctx, shelf.project) !== null);
};

// ---- findings made under the project's lens ----

type Finding = { readonly position: number; readonly product: WorkProduct };
const PRODUCT = /^(.+)\/(act-[0-9a-f]+)$/;

/** Every entry of a project's records of conclusions that stands under its lens: of a stance still concluded, each that
 *  concluded or looked again since the last withdrawal, a later one re-making the one before. */
// canon:3ez2qf — A shared question is read under the team's statements; each project applies its own lens to its own reading, and owes that reading's bias debt
// canon:psnfrw — Work product
function findingsIn(shelf: Shelf): readonly Finding[] {
  const positions = new Map(
    changesOf(shelf).flatMap(({ act, position }) => (act === null ? [] : [[act, position] as const])),
  );
  const found: Finding[] = [];
  for (const { book, stance } of new Reading(shelf, shelf.whole, null).stances()) {
    if (stance.conclusion === null || stance.state !== "concluded") continue;
    const since = book.acts.findLastIndex(({ did }) => did === "withdrawn");
    let before: string | null = null;
    for (const act of book.acts.slice(since + 1)) {
      if (!isAct(act, "concluded") && !isAct(act, "looked_again")) continue;
      const id = `${shelf.project}/${act.act}`;
      found.push({
        position: positions.get(act.act) ?? 0,
        product: {
          id,
          over: stance.question,
          project: shelf.project,
          member: null,
          lens: act.lens,
          since: act.at,
          finished: true,
          remakes: before,
        },
      });
      before = id;
    }
  }
  return found;
}
function changesOf(shelf: Shelf) {
  const all: ReturnType<typeof ownAfter>["items"][number][] = [];
  let after: number | null = null;
  for (;;) {
    const { items, next }: ReturnType<typeof ownAfter> = ownAfter(shelf, after, 1000);
    all.push(...items);
    if (items.length === 0) return all;
    after = next;
  }
}

export const findingsUnderLens = (projects: C.Projects): WorkProductSource => {
  const state = ProjectsState.of(projects);
  const placeOf = ({ position, product }: Finding): string => `${String(position).padStart(16, "0")} ${product.id}`;
  return {
    page: (after, limit) => {
      // One made in this very instant waits for the next, since another project's may still come before it.
      const now = state.now();
      const all = everyShelf(state)
        .flatMap(findingsIn)
        .filter(({ position }) => position < now)
        .sort((a, b) => (placeOf(a) < placeOf(b) ? -1 : 1));
      const items = all.filter((one) => after === null || placeOf(one) > after).slice(0, limitOf(limit, 200));
      const last = items.at(-1);
      return { products: items.map(({ product }) => product), next: last === undefined ? after : placeOf(last) };
    },
    read: (id) => {
      const [, project] = PRODUCT.exec(id) ?? [];
      if (project === undefined || state.given.owners(idOf(project)) === null) return null;
      return findingsIn(state.shelf(idOf(project))).find(({ product }) => product.id === id)?.product ?? null;
    },
    sees: (ctx, id) => {
      const [, project = ""] = PRODUCT.exec(id) ?? [];
      const reading = seen(state, ctx, project);
      const found = reading === null ? undefined : findingsIn(reading.shelf).find(({ product }) => product.id === id);
      return found !== undefined && reading?.eyes.question(found.product.over) != null;
    },
  };
};

// ---- the timeline's lane ----

// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:d36gem — A milestone, like every date of the team's own, is never a finding about government
export const projectsTimeline = (projects: C.Projects): TimelineSource => {
  const state = ProjectsState.of(projects);
  return (ctx, { over, from, to }) => {
    const items: TimelineItem[] = [];
    const add = (id: string, kind: string, day: string, concerns: readonly Id<string>[]): void => {
      if ((from !== null && day < from) || (to !== null && day > to)) return;
      items.push({
        id: idOf(id),
        lane: "what_we_did",
        kind,
        when: asWhen(state, day),
        cites: [],
        concerns,
        source: "projects",
      });
    };
    const among = (entities: readonly Id<string>[]): readonly Id<string>[] =>
      [...new Set(entities)].filter((id) => over.includes(id)).sort();
    for (const project of state.given.everyProject()) {
      const reading = seen(state, ctx, project);
      if (reading === null) continue;
      const about = among(reading.work().work.objective?.about ?? []);
      if (about.length > 0)
        for (const { key, off, set } of reading.work().work.milestones.values())
          if (off === null) add(key, "project_milestone", set.day, about);
      for (const { stance, book } of reading.stances()) {
        const asked = stance.conclusion === null ? null : reading.eyes.question(stance.question);
        const named = among((asked?.about ?? []).flatMap((one) => ("entity" in one ? [one.entity] : [])));
        if (stance.conclusion !== null && named.length > 0)
          add(book.id, "project_concluded", dayOf(state, stance.conclusion.at), named);
      }
    }
    return accept(items);
  };
};

// ---- what a search is told ----

type Read = ReturnType<TeamText["read"]>;
const NOTHING = { fields: [], awaitsReview: [] } as const;

/** What a search may know of one bundle: only what whoever sees the project may read. */
// canon:r8sy7g — The team's notes and what the documents say are searched by two arms, labeled apart
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const projectsTeamTexts = (projects: C.Projects): readonly TeamText[] => {
  const state = ProjectsState.of(projects);
  const read = (item: BundleView, kind: "work" | "account", parts: (shelf: Shelf, book: Book, said: Said) => Parts) => {
    if (item.project === null) return null;
    const shelf = state.shelf(item.project);
    const book = readBook(shelf, kind, item.id);
    const found = parts(shelf, book, new Said(wordRows(shelf, book.id))).flatMap(([part, written]) =>
      written === null || written.words === null
        ? []
        : [{ part, text: written.words, machineWritten: written.drafted !== null && !written.drafted.edited }],
    );
    return found.length === 0 ? null : ({ title: null, parts: found, about: [], values: {} } satisfies Read);
  };
  return Object.freeze([
    {
      type: TYPES.work.name,
      ...NOTHING,
      read: (item: BundleView) =>
        read(item, "work", (_shelf, book, said): Parts => {
          const { objective, milestones } = foldWork(book.acts);
          const named = [...milestones.values()].filter(({ off }) => off === null);
          return [
            ...(objective === null ? [] : [["objective", said.of(objective, "text")] as const]),
            ...named.map(({ set }) => ["milestone", said.of(set, "text")] as const),
          ];
        }),
    },
    // Who sees a project may not see every question it draws on, or every thing it selected.
    { type: TYPES.selection.name, ...NOTHING, read: () => null },
    { type: TYPES.stance.name, ...NOTHING, read: () => null },
    {
      type: TYPES.account.name,
      ...NOTHING,
      read: (item: BundleView) =>
        read(item, "account", (shelf, book, said): Parts => {
          const { kept } = foldAccount(book);
          if (kept.question !== null || closedAccounts(shelf).gone(book.id) !== null) return [];
          const all: readonly TextPart[] = kept.is === "interview" ? INTERVIEW_QUESTIONS : ["text"];
          return all.map((part) => [kept.is, said.of(kept, part)] as const);
        }),
    },
  ]);
};
type Parts = readonly (readonly [string, C.Written | null])[];
