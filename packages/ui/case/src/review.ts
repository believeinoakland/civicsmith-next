// Review copy: a draft as somebody outside the team is shown it, marked as what it is; who can read it; and what came
// back. Its parts stand in files of their own.

import {
  called,
  heading,
  layout,
  paragraph,
  refusal,
  type Screen,
  said,
  section,
  state,
  strong,
  together,
  type View,
  whereItStands,
} from "@civicsmith/ui-shell";
import { draftNamed, draftRow, lastChanged, whichDraft } from "./case-drafts.ts";
import { type Answer, OPS } from "./ops.ts";
import {
  AT,
  asked,
  at,
  courtOver,
  isIn,
  line,
  member,
  note,
  projectNamed,
  publicCase,
  sentences,
  small,
  turning,
  unreadSaid,
  valueIn,
} from "./parts.ts";
import { partsRemoved } from "./review-removing.ts";
import { comments } from "./review-said.ts";
import { asks, type Memory, NOTHING, type Reads, type ReviewView } from "./review-seen.ts";
import { shared } from "./review-sharing.ts";
import { evidenceStands, hidden, leftOut, stillMissing, whole } from "./review-shown.ts";

/** What the copy is, before anything of it: neither signed nor a publication; who wrote it, and what changed last. */
// canon:872ndz — A review copy is marked as what it is, as complete as a publication can be, and names what is missing
// canon:vsvryq — A review copy's date is the date of its last change of any kind
// canon:nsags8 — Publication is the only act here that cannot be walked back; a review copy is not a small publication
const marking = (read: Answer<"readReviewCopy">): View =>
  layout(
    "box",
    paragraph(strong(said("screen.review-copy.mark"))),
    paragraph(said("screen.review-copy.marking")),
    small(line(lastChanged(read), sentences(said("screen.case.written-by"), member(read.author)))),
  );

function oneCopy(view: ReviewView, read: Answer<"readReviewCopy">): View {
  const draft = valueIn(view.readings.draft);
  const project = view.address.subject ?? "";
  const { edition, words } = read.copy;
  const stands = draft?.stands ?? null;
  return together(
    heading(
      "screen.review-copy.purpose",
      {
        thing: line(
          draftNamed(words),
          edition === "first" ? null : said({ key: "screen.published.edition", values: { edition: edition.edition } }),
        ),
        card: [said("screen.review-copy.purpose")],
      },
      said("screen.review-copy.says"),
    ),
    whereItStands(stands?.as === "published" ? "published" : (draft?.readers ?? 0) > 0 ? "shared" : "working", {
      working: at("case", project, read.draft),
      ...(stands?.as === "published" && { published: publicCase(stands.case, stands.edition) }),
    }),
    draft === null ? null : whichDraft(view, draft, "review-copy"),
    marking(read),
    // The one notice of what this page's acts have in common; an act of another kind has its own beside it.
    isIn(view)
      ? courtOver(view, OPS.drawCopy, OPS.writeDraft, OPS.recordReading, OPS.discardItems, OPS.revokeReview)
      : null,
    draft?.stands.as === "published" ? note("screen.case.fixed") : null,
    draft?.aside === true ? note("screen.case.aside-say") : null,
    leftOut(view, read, draft),
    stillMissing(view, read),
    hidden(view, read),
    evidenceStands(view, read, draft),
    shared(view, draft, read),
    comments(view, draft),
    whole(view, read),
    draft === null ? null : partsRemoved(view, draft),
  );
}

/** The drafts of the project, where the address names none. */
function choosing(view: ReviewView): View {
  const { memory, readings, remember } = view;
  const project = view.address.subject ?? "";
  const standing = valueIn(readings.standing);
  return together(
    heading(
      "screen.review-copy.purpose",
      "screen.review-copy.title",
      standing === null ? null : projectNamed(project, standing.name),
    ),
    standing !== null && !isIn(view) ? note("screen.case.outside") : null,
    section(
      "screen.case.which",
      state(readings.drafts, ({ items, next }) => [
        items.length === 0 && memory.draftsOn.length === 0
          ? note("screen.case.drafts-none")
          : layout("sheet", ...items.map((one) => draftRow(project, one, "review-copy"))),
        turning("drafts", memory.draftsOn, next, (draftsOn) => remember({ draftsOn })),
      ]),
      { means: "screen.case.drafts-means" },
    ),
  );
}

// canon:mxpb5m — Review copy
export const reviewCopy: Screen<Reads, Memory> = {
  id: "review-copy",
  at: AT.reviewCopy,
  frame: "working",
  title: "screen.review-copy.title",
  place: "projects",
  path: ({ address, readings: { standing, draft } }) => {
    const project = address.subject ?? "";
    if (standing.is !== "read") return [];
    const named = valueIn(draft);
    return [
      { words: called(standing.value.name), to: `/app/project/${encodeURIComponent(project)}` },
      { words: said("screen.case.of-project"), to: at("case", project) },
      ...(named === null ? [] : [{ words: draftNamed(named), to: at("case", project, named.draft) }]),
    ];
  },
  // canon:0wgzgq — The frames differ at a glance by ground, masthead and band
  band: ({ readings: { draft } }) => {
    const count = valueIn(draft)?.readers ?? null;
    if (count === null) return { is: "working", words: said("screen.review-copy.band-members") };
    return count > 0
      ? { is: "review", words: said({ key: "screen.review-copy.band", values: { count } }) }
      : { is: "working", words: said("screen.review-copy.band-none") };
  },
  memory: NOTHING,
  asks,
  draw: (view) => {
    if (view.address.within === null) return choosing(view);
    const read = asked(view.readings.copy);
    if (read.is === "read") return oneCopy(view, read.value);
    const project = valueIn(view.readings.standing);
    return together(
      heading(
        "screen.review-copy.purpose",
        "screen.review-copy.title",
        project === null ? null : projectNamed(view.address.subject ?? "", project.name),
      ),
      read.is === "refused" ? refusal({ refusal: read.refusal, op: read.op }) : unreadSaid(read),
    );
  },
};
