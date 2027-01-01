// A project's drafts and cases, where one is begun; and what is done with a draft as a whole: which it is of the
// project's, whose next edition it is to be, setting it aside and taking it up.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  called,
  changed,
  expunged,
  field,
  form,
  heading,
  layout,
  link,
  row,
  said,
  section,
  state,
  strong,
  tag,
  together,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { type CaseView, type Draft, draftOf, projectOf } from "./case-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  at as addressOf,
  asked,
  byAndWhen,
  choicesOf,
  contributes,
  courtOver,
  docketOf,
  formDone,
  formOf,
  isIn,
  isOwner,
  isUnread,
  line,
  member,
  missing,
  orNull,
  projectNamed,
  publicCase,
  sentences,
  small,
  space,
  told,
  turning,
  valueIn,
  way,
} from "./parts.ts";

type Listed = Answer<"drafts">["items"][number];
/** What a draft is called: its title, or that it has none yet. */
export const draftNamed = ({ title }: Pick<Listed, "title">): View =>
  title === null ? said("screen.case.untitled") : called(title);
const editionSaid = (edition: number): View => said({ key: "screen.published.edition", values: { edition } });
/** That an edition was withdrawn, as its docket has it, in a word. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
const withdrawnMark = (): View => changed(codeWord("public-docket", "withdrawn"));
/** Which edition of its case a draft would be, or became, and that this was withdrawn since. */
export const standsAs = ({ stands, withdrawn }: Pick<Listed, "stands" | "withdrawn">): View =>
  stands.as === "new_case"
    ? said(codeWord("case-drafts", "new_case"))
    : line(
        said(codeWord("case-drafts", stands.as)),
        stands.as === "published"
          ? link(publicCase(stands.case, stands.edition), editionSaid(stands.edition))
          : editionSaid(stands.edition),
        withdrawn === true ? withdrawnMark() : null,
      );
/** What changed last in a draft, by whom and when. */
export const lastChanged = ({ lastChange: { what, by, at } }: Pick<Listed, "lastChange">): View =>
  sentences(
    said(codeWord("case-drafts.last-change.what", what)),
    "member" in by
      ? byAndWhen(by.member, at)
      : line(by.recipient === null ? expunged : called(by.recipient), byAndWhen(null, at)),
  );
const readersOf = ({ readers }: Pick<Listed, "readers">): View | null =>
  readers === 0 ? null : said({ key: "screen.case.links-live", values: { count: readers } });

export const draftRow = (project: string, one: Listed, screen: "case" | "review-copy" | "publish" = "case"): View =>
  row({
    key: one.draft,
    mark: withIcon("document"),
    words: strong(link(addressOf(screen, project, one.draft), draftNamed(one))),
    beneath: line(
      standsAs(one),
      one.aside ? tag("screen.case.set-aside", { as: "plain" }) : null,
      readersOf(one),
      together(said("screen.case.written-by"), space, member(one.author)),
    ),
    says: small(lastChanged(one)),
  });

/** Beginning a draft: of a new case, or of the next edition of one that is published. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
function beginning(view: CaseView): View | null {
  if (!isIn(view) || !contributes(view)) return null;
  const project = projectOf(view.address);
  const published = asked(view.readings.published);
  const cases = valueIn(published)?.cases ?? [];
  const more = choicesOf([published, valueIn(published)?.next != null]);
  const of = formOf(view, "begin");
  const offered = cases.length > 0 || isUnread(published);
  return section(
    "screen.case.begin",
    form(
      courtOver(view, OPS.startDraft),
      layout("note", said("screen.case.begin-say")),
      offered
        ? field({
            name: `${of}-for`,
            label: "screen.case.begin-for",
            help: "screen.case.begin-for-help",
            takes: {
              one: [
                { value: "new", words: said(codeWord("case-drafts", "new_case")) },
                ...cases.map((one) => ({
                  value: one.case as string,
                  words: line(said(codeWord("case-drafts", "next_edition")), called(one.title)),
                })),
              ],
            },
            choices: "plain",
          })
        : null,
      offered ? more.beside : null,
      field({
        name: `${of}-title`,
        label: codeWord("case-document", "title"),
        help: "screen.case.begin-title-help",
        takes: "line",
        most: 300,
      }),
      layout(
        "acts",
        act(OPS.startDraft, {
          tone: "primary",
          reason: "none",
          args: ({ chosen, typed }) => {
            const of_ = offered ? chosen(`${of}-for`) : "new";
            return of_ === null
              ? missing("screen.case.begin-for-needed")
              : { project, case: of_ === "new" ? null : of_, title: orNull(typed(`${of}-title`)) };
          },
          ...told(view, OPS.startDraft),
          then: ({ written: { draft } }) => view.go(addressOf("case", project, draft)),
        }),
      ),
    ),
    { means: "screen.case.begin-means" },
  );
}

/** The page of a project's drafts and cases. */
// canon:enk06k — Only a concluded finding may be a member of a case
export function drafts(view: CaseView): View {
  const { readings, memory, remember } = view;
  const project = projectOf(view.address);
  const standing = valueIn(readings.standing);
  return together(
    heading(
      "screen.case.purpose",
      "screen.case.of-project",
      standing === null ? null : projectNamed(project, standing.name),
    ),
    standing !== null && !isIn(view) ? layout("note", said("screen.case.outside")) : null,
    section(
      "screen.case.drafts",
      state(readings.drafts, ({ items, next }) => [
        items.length === 0 && memory.draftsOn.length === 0
          ? layout("note", said("screen.case.drafts-none"))
          : layout("sheet", ...items.map((one) => draftRow(project, one))),
        turning("drafts", memory.draftsOn, next, (draftsOn) => remember({ draftsOn })),
      ]),
      { means: "screen.case.drafts-means" },
    ),
    beginning(view),
    section(
      "screen.case.published",
      state(asked(readings.published), ({ cases, next }) => [
        cases.length === 0 && memory.publishedOn.length === 0
          ? layout("note", said("screen.case.published-none"))
          : layout(
              "sheet",
              ...cases.map((one) =>
                row({
                  key: one.case,
                  mark: withIcon("signed"),
                  words: strong(link(publicCase(one.case), called(one.title))),
                  beneath: one.standing.withdrawn ? line(editionSaid(one.newest), withdrawnMark()) : null,
                  end: way(docketOf(one.case), "screen.case.to-docket"),
                }),
              ),
            ),
        turning("published", memory.publishedOn, next, (publishedOn) => remember({ publishedOn })),
      ]),
      { means: "screen.case.published-means" },
    ),
  );
}

/** A draft that was opened by its own id alone: which of the member's projects it is in, and the way there. */
export function finding(view: CaseView): View {
  const id = projectOf(view.address);
  return together(
    heading("screen.case.purpose", "screen.case.title"),
    state(asked(view.readings.whose), ({ given, each }) => {
      const joinedIn = given.filter(({ position }) => position === "joined" || position === "owner");
      const at = each.findIndex((one) => one.is === "read" && one.value.items.some(({ draft }) => draft === id));
      const [held, project] = [each[at], joinedIn[at]];
      if (held?.is === "read" && project !== undefined) {
        const one = held.value.items.find(({ draft }) => draft === id);
        return one === undefined ? null : layout("sheet", draftRow(project.project, one));
      }
      if (each.some(({ is }) => is === "waiting")) return layout("note", said("screen.case.looking"));
      const isWhole = each.every((one) => one.is === "read" && one.value.next === null);
      return layout("note", said(isWhole ? "screen.case.not-found" : "screen.case.not-found-so-far"));
    }),
  );
}

// ---- one draft as a whole ----

/** A screen of one of the project's drafts. */
type OfDraft = Pick<CaseView, "address" | "go"> & { readonly readings: Pick<CaseView["readings"], "drafts"> };
/** Which of the project's drafts is shown, and first of all that the edition it became was withdrawn, where it was; choosing
 *  another opens it on the same screen. */
// canon:66req8 — The withdrawn edition stays readable under a stamp linked to the notice
export function whichDraft(view: OfDraft, draft: Listed, screen: "case" | "review-copy" | "publish" = "case"): View {
  const project = projectOf(view.address);
  const { drafts: all } = view.readings;
  const listed = valueIn(all)?.items ?? [];
  const others = listed.filter((one) => one.draft !== draft.draft);
  const read = choicesOf([all, valueIn(all)?.next != null]);
  return layout(
    "stack",
    draft.withdrawn !== true || draft.stands.as !== "published"
      ? null
      : layout(
          "note",
          sentences(
            withdrawnMark(),
            said("screen.case.withdrawn-says"),
            way(docketOf(draft.stands.case), "screen.case.to-docket"),
          ),
        ),
    others.length === 0
      ? read.instead
      : field({
          name: "which",
          label: "screen.case.which",
          help: "screen.case.which-help",
          takes: {
            one: [draft, ...others].map((one) => ({
              value: one.draft as string,
              words: line(
                draftNamed(one),
                one.aside ? said("screen.case.set-aside") : null,
                byAndWhen(null, one.lastChange.at),
              ),
            })),
          },
          choices: "menu",
          atOnce: { stands: draft.draft, choose: (chosen) => view.go(addressOf(screen, project, chosen)) },
        }),
    others.length === 0 ? null : read.beside,
    screen === "case" ? small(way(addressOf("case", project), "screen.case.all-drafts")) : null,
  );
}

/** Whether the reader may take this draft from its case or set it aside: while somebody outside reads it, an owner
 *  alone. */
const mayEndLinks = (view: CaseView, { readers }: Draft): boolean => readers === 0 || isOwner(view);

/** Moving a draft to another case, setting it aside, and taking it up again, each with what goes with it. */
// canon:w2wh7f — Anyone with edit permission writes a draft; only the project's owner issues or revokes a grant
export function whole(view: CaseView, draft: Draft): View | null {
  if (!isIn(view) || !contributes(view) || draft.stands.as === "published") return null;
  const which = { project: projectOf(view.address), draft: draftOf(view.address) ?? "" };
  if (draft.aside)
    return section(
      "screen.case.whole",
      layout(
        "stack",
        layout("note", said("screen.case.aside-say")),
        courtOver(view, OPS.takeUpDraft),
        layout("acts", act(OPS.takeUpDraft, { reason: "none", args: () => which, ...told(view, OPS.takeUpDraft) })),
      ),
    );
  const published = asked(view.readings.published);
  const now = draft.stands.as === "next_edition" ? (draft.stands.case as string) : null;
  const cases = (valueIn(published)?.cases ?? []).filter((one) => one.case !== now);
  const of = formOf(view, "move");
  const more = choicesOf([published, valueIn(published)?.next != null]);
  const mayMove = mayEndLinks(view, draft);
  return section(
    "screen.case.whole",
    layout(
      "stack",
      draft.readers > 0
        ? layout("note", said({ key: "screen.case.links-end", values: { count: draft.readers } }))
        : null,
      mayMove ? null : layout("note", said("screen.case.links-owner")),
      mayMove ? courtOver(view, OPS.setDraftCase, OPS.setDraftAside) : null,
      !mayMove || (cases.length === 0 && now === null)
        ? null
        : form(
            field({
              name: of,
              label: "screen.case.move",
              help: "screen.case.move-help",
              takes: {
                one: [
                  ...(now === null ? [] : [{ value: "new", words: said(codeWord("case-drafts", "new_case")) }]),
                  ...cases.map((one) => ({
                    value: one.case as string,
                    words: line(said(codeWord("case-drafts", "next_edition")), called(one.title)),
                  })),
                ],
              },
              choices: "plain",
            }),
            more.beside,
            layout(
              "acts",
              act(OPS.setDraftCase, {
                reason: "none",
                args: ({ chosen }) => {
                  const to = chosen(of);
                  return to === null
                    ? missing("screen.case.move-needed")
                    : { ...which, case: to === "new" ? null : to, from: draft.stands };
                },
                ...told(view, OPS.setDraftCase),
                then: () => view.remember(formDone(view, "move")),
              }),
            ),
          ),
      mayMove
        ? layout(
            "acts",
            act(OPS.setDraftAside, { reason: "none", args: () => which, ...told(view, OPS.setDraftAside) }),
          )
        : null,
    ),
    { means: "screen.case.whole-means" },
  );
}
