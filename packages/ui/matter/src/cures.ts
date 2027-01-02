// What cured a rule that wasn't followed: a later act of the office that followed it, or the act itself undone by the
// office. Which of the two it is stands with every one, and the second is nowhere told as the rule followed.

import { codeWord } from "@civicsmith/edge-words";
import {
  act,
  field,
  form,
  layout,
  link,
  linkBeside,
  paragraph,
  press,
  said,
  screenAddress,
  state,
  strong,
  subsection,
  together,
  undetermined,
  type View,
  withIcon,
} from "@civicsmith/ui-shell";
import { carrying, mayGo } from "./carrying.ts";
import { choosingPiece, chosenRow, offeredRows } from "./choosing.ts";
import { dateShown, daysOf } from "./dates.ts";
import { leavingForm } from "./laying.ts";
import { fieldOf, openForm, remakeOf } from "./laying-seen.ts";
import { type Judged, type Known, type MatterView, wording } from "./matter-seen.ts";
import { OPS } from "./ops.ts";
import {
  AT,
  asked,
  byWhom,
  choosingAtOnce,
  courtBefore,
  dateOf,
  line,
  matterAt,
  small,
  space,
  untold,
  wordsOf,
} from "./parts.ts";
import { followsAll, isOfLost, type Rule, ruleKey } from "./rule-seen.ts";
import { speaksOf } from "./standing.ts";
import { type CureMade, curePlace, namedByLater } from "./telling-seen.ts";
import { eventNamed, pieceShown, plain, type Things, thingsOf, whenIt } from "./things.ts";

export type Cure = Judged["curedBy"][number];
/** The cures of one rule, those that ended or stand no more with them. */
export const curesOf = ({ curedBy }: Pick<Judged, "curedBy">, one: Rule): readonly Cure[] =>
  curedBy.filter(({ norm, portion }) => norm !== null && ruleKey({ norm, portion }) === ruleKey(one));

/** Which of the two it is, in one sentence, with the act or the passage that shows it. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const cureSaid = (things: Things, { by, part }: Pick<Cure, "by" | "part">): View =>
  "followed" in by
    ? layout(
        "stack",
        paragraph(
          strong(said("screen.matter.cure-followed")),
          space,
          link(matterAt(String(by.followed)), said("screen.matter.see-the-act")),
        ),
        part === null ? null : small(speaksOf(part)),
      )
    : layout(
        "stack",
        paragraph(
          strong(said("screen.matter.cure-undone")),
          space,
          by.on === null
            ? undetermined(said("screen.matter.cure-day-untold"))
            : together(said("screen.matter.cure-by-document"), space, dateShown(by.on)),
        ),
        pieceShown(things, plain(by.undone)),
      );

/** Why a cure counts no more. One of an act of which nothing is stated, since what it rests on fell, says that, and not that the
 *  evidence shows otherwise. */
// canon:e2accy — A determination is worked out anew when what it rests on changes, and reads "undetermined" while something it needs has fallen away
function whyNoMore({ judged: { standing } }: Known, because: Cure["because"]): readonly View[] {
  if (because === null) return [];
  const fell = because === "breach_reads_otherwise" && standing.is === "undetermined" ? standing.because : [];
  return fell.length > 0
    ? fell.map((code) => said(codeWord("determinations", code)))
    : [said(codeWord("determinations.cure-shown.because", because))];
}

/** One cure: that it counts no more, and why, before all else, where so it is; which it is, and by whom it was linked; with
 *  the way to end the link. */
export function cureShown(view: MatterView, known: Known, one: Rule, cure: Cure, takesPart: boolean): View {
  const { things } = known;
  const { linkedBy, at, why, ended, stands, because, withheld } = cure;
  const may = mayGo(known.judged, one) && ended === null && stands;
  return layout(
    "box",
    ended !== null
      ? small(
          together(strong(said("screen.matter.cure-ended")), space, byWhom(String(ended.by), ended.at)),
          wordsOf(ended.why),
        )
      : stands
        ? null
        : small(strong(said("screen.matter.cure-stands-no-more")), ...whyNoMore(known, because)),
    cureSaid(things, cure),
    small(
      together(said("screen.matter.linked-by"), space, byWhom(String(linkedBy), at)),
      why === null ? null : wordsOf(why),
      withheld ? said("screen.projects.some-withheld") : null,
    ),
    ended !== null || !takesPart
      ? null
      : layout(
          "acts",
          act(OPS.endCure, {
            key: `end ${String(cure.cure)}`,
            tone: "quiet",
            args: ({ reason }) => ({ cure: String(cure.cure), why: { words: reason, drafted: null } }),
          }),
        ),
    carrying(view, known, { cure: String(cure.cure) }, { may, takesPart }),
  );
}

/** Linking what cured it: the press, or the form where that is open. `may`, whether a cure may be linked now. */
export function cureForm(view: MatterView, known: Known, one: Rule, may: boolean): View | null {
  const { judged } = known;
  const { open } = view.memory;
  const place = curePlace(one);
  if (open?.does === "cure" && open.place === place) return linking(view, open, known, one);
  if (!may || curesOf(judged, one).some(({ stands }) => stands)) return null;
  return layout(
    "acts",
    press({
      key: place,
      label: "screen.matter.link-cure",
      means: "screen.matter.opens-form-means",
      does: () =>
        openForm(view, {
          does: "cure",
          place,
          determination: String(judged.determination),
          project: String(judged.project),
          rule: { norm: String(one.norm), portion: one.portion === null ? null : String(one.portion) },
          office: String(judged.act.office),
          by: null,
          later: null,
          passage: null,
          isNoCure: false,
        }),
    }),
  );
}

function linking(view: MatterView, made: CureMade, known: Known, one: Rule): View {
  const remake = remakeOf(view, made);
  const court = courtBefore(view.readings.court, "link_cure");
  const why = fieldOf(made, "cure-why");
  return subsection(
    "screen.matter.link-cure",
    form(
      layout("note", said("screen.matter.cure-none")),
      choosingAtOnce({
        name: fieldOf(made, "cure-by"),
        label: "screen.matter.cure-which",
        all: [
          { value: "followed", words: said("screen.matter.cure-followed") },
          { value: "undone", words: said("screen.matter.cure-undone") },
        ],
        stands: made.by,
        choose: (value) => remake({ by: value === "undone" ? "undone" : "followed", looking: null, isNoCure: false }),
      }),
      made.by === "followed" ? laterToChoose(view, made, known, one) : null,
      made.by === "undone" ? undoneToChoose(view, made) : null,
      made.by === null
        ? null
        : field({ name: why, label: "screen.matter.cure-why", takes: "lines", ownWords: true, most: 2000 }),
      court.note,
      layout(
        "acts",
        act(OPS.linkCure, {
          key: fieldOf(made, "cure"),
          tone: "primary",
          ...court.after,
          args: (given) => {
            const to = { breach: made.determination, ...made.rule, why: wording(given, why) };
            if (made.by === null) return { missing: "screen.matter.cure-which-needed" };
            if (made.by === "followed")
              return made.later === null
                ? { missing: "screen.matter.cure-act-needed" }
                : { ...to, cure: { by: made.later.id } };
            if (made.passage === null) return { missing: "screen.matter.passage-needed" };
            const { document, address } = made.passage;
            return { ...to, cure: { undone: { document, address } } };
          },
          then: () => view.remember({ open: null }),
          refused: ({ code, facts }) => {
            if (code === "not_a_cure")
              remake({ isNoCure: facts?.some((one) => MENDED_THERE.has(one.code ?? "")) === true });
          },
        }),
        leavingForm(view),
      ),
      made.isNoCure ? wantedThere(made) : null,
    ),
  );
}
/** The first and the last day of an event, `null` where they aren't known for certain. */
function daysOn(things: Things, event: Judged["act"]["event"]): ReturnType<typeof daysOf> {
  const read = event === null ? null : things.read("event", String(event));
  const date = read?.is !== "read" || read.value.putOff || read.value.when === null ? null : dateOf(read.value.when);
  return date === null || /[?~%]/.test(date) ? null : daysOf(date);
}
/** The other acts of the same office that the evidence shows to have followed the rule on all of it that wasn't followed
 *  by this one, each with the part that this speaks of: the earliest first, those without a certain day last, and none
 *  that surely came before this one, which cures nothing. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
function laterToChoose(view: MatterView, made: CureMade, known: Known, rule: Rule): View {
  const own = known.judged.act.event;
  const remake = remakeOf(view, made);
  if (made.later !== null) return chosenRow("later", made.later.shown, () => remake({ later: null, isNoCure: false }));
  return layout(
    "stack",
    strong(said("screen.matter.cure-acts")),
    state(asked(view.readings.later), (read) => {
      const things = thingsOf(read, namedByLater);
      const { items, next } = read.given;
      const waits = items
        .flatMap(({ act: { event } }) => (event === null ? [] : [things.read("event", String(event))]))
        .find(({ is }) => is === "waiting");
      if (waits !== undefined) return untold(waits);
      const began = daysOn(known.things, own)?.first ?? "";
      const all = items.flatMap(({ determination, act: { event }, norms }) => {
        const one = norms.find((each) => ruleKey(each) === ruleKey(rule) && each.reads === "followed");
        const isOwn = String(determination) === made.determination || (event !== null && event === own);
        if (one === undefined || isOwn || !followsAll(rule, one.part)) return [];
        const days = daysOn(things, event);
        if (days !== null && days.last < began) return [];
        const held = event === null ? null : things.read("event", String(event));
        const shown = line(
          event === null ? said("screen.queue.an-event") : eventNamed(things, String(event)),
          held?.is === "read" ? whenIt(held.value) : null,
        );
        return [
          {
            key: String(determination),
            from: days?.first ?? ((held?.is === "read" && !held.value.putOff && held.value.when?.value) || "undated"),
            shown,
            says: speaksOf(one.part),
            take: () => remake({ later: { id: String(determination), shown } }),
          },
        ];
      });
      return together(
        all.length === 0
          ? small(said(next === null ? "screen.matter.cure-no-act" : "screen.matter.cure-no-act-so-far"))
          : offeredRows(
              "later",
              all.toSorted((one, other) => (one.from < other.from ? -1 : one.from > other.from ? 1 : 0)),
            ),
        next === null || all.length === 0 ? null : small(said("screen.find.look-more")),
      );
    }),
  );
}
/** The way to the timeline of the act's office: who wrote, sent or signed a document is recorded there, and which of two acts
 *  came first. */
const toTimeline = (made: CureMade): View =>
  layout(
    "links",
    linkBeside(
      screenAddress(AT.timeline, { subject: made.office }),
      withIcon("timeline", said("screen.matter.cure-to-timeline")),
    ),
  );
/** Why a link was refused, where something recorded on the timeline may mend it: whose the document is, and which came
 *  first. What came before the act, or doesn't read that the rule was followed, is mended by nothing there. */
const MENDED_THERE: ReadonlySet<string> = new Set(["not_the_office", "order_untold"]);
/** Beneath a link that was refused for one of these: what may be recorded first, and where; of the office's own document,
 *  from which. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
const wantedThere = (made: CureMade): View =>
  layout(
    "stack",
    small(said(made.by === "undone" ? "screen.matter.cure-record-from" : "screen.matter.cure-record-order")),
    made.by === "undone" && made.passage !== null ? made.passage.shown : null,
    toTimeline(made),
  );
/** Choosing what shows the act undone; and, since it counts only once the record tells whose the document is and its day,
 *  the way to where that is recorded. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
const undoneToChoose = (view: MatterView, made: CureMade): View =>
  layout(
    "stack",
    small(said("screen.matter.cure-undone-help")),
    small(said("screen.matter.cure-who-signed")),
    toTimeline(made),
    made.passage !== null
      ? chosenRow("undone", made.passage.shown, () => remakeOf(view, made)({ passage: null, isNoCure: false }))
      : choosingPiece(view, made, remakeOf(view, made), {
          slot: "undone",
          label: "screen.matter.look-undone",
          take: (passage) => ({ passage }),
        }),
  );

/** That this act was linked as what put an earlier one right, also where the event of either was withdrawn for the reader, or
 *  the papers went by which they knew it, which is said. */
export const earlierRighted = ({ cures }: Pick<Judged, "cures">): View | null => {
  const all = cures.filter((cure) => cure.stands || isOfLost(cure));
  return all.length === 0
    ? null
    : small(
        said("screen.matter.cures-earlier"),
        ...all.flatMap(({ breach, stands, because }) => [
          link(matterAt(String(breach)), said("screen.matter.see-that-act")),
          stands
            ? null
            : said(
                because === "act_gone"
                  ? codeWord("determinations.cure-shown.because", because)
                  : "screen.matter.event-withdrawn",
              ),
        ]),
      );
};
