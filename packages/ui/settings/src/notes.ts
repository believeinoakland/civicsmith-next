// A member's private notes: writing one, those kept, and what became of them.

import type { Note } from "@civicsmith/slice-understanding";
import { askPersons } from "@civicsmith/ui-apart";
import {
  act,
  empty,
  field,
  form,
  heading,
  layout,
  look,
  moment,
  press,
  row,
  type Screen,
  said,
  section,
  state,
  together,
  type View,
  withIcon,
  written,
} from "@civicsmith/ui-shell";
import { type Becoming, becoming, NOTHING_MADE, type NotesRead, type NotesView, thingMade } from "./becoming.ts";
import { OPS } from "./ops.ts";
import { AT, line, pageAt, space, type Turned, turning } from "./parts.ts";

/** The occasion on which a member is told what a court can reach, by the name of the act it is told before. */
const WRITING: typeof OPS.writeNote.name = "write_note";

export type Memory = {
  readonly turned: Turned;
  /** The note being changed, and how many were written on this visit: the field for the next begins blank. */
  readonly changing: string | null;
  readonly written: number;
} & Becoming;

const PAGE = 50;
/** The most open questions offered to hold a hunch on. */
const QUESTIONS = 100;

/** That a court can reach what is not public, once, before a member's first note, where the team chose so. */
// canon:6skcb0 — Each team's administrator chooses whether members are told that a court order can still require material to be shown
const tellsOfCourt = ({ readings: { court } }: NotesView): boolean =>
  court.is === "read" && court.value.tell === true && !court.value.told.some(({ occasion }) => occasion === WRITING);

function writing(view: NotesView): View {
  const { memory, remember } = view;
  const name = `note-${memory.written}`;
  const tells = tellsOfCourt(view);
  return form(
    field({ name, label: "screen.notes.new", takes: "lines", ownWords: true }),
    tells ? layout("note", said("screen.setup.court-says")) : null,
    act(OPS.writeNote, {
      tone: "primary",
      args: ({ typed }) => {
        const text = typed(name);
        return text.trim() === "" ? { missing: "screen.notes.words-needed" } : { text };
      },
      ...(tells && {
        next: async (_answer, _given, send) => {
          await send(OPS.toldOfCourt, { occasion: WRITING });
        },
      }),
      then: () => remember({ written: memory.written + 1 }),
    }),
  );
}

// canon:nrsqcw — A member may keep their own notes, seen only by them, never cited or published
function noteRow(view: NotesView, one: Note): View {
  const { memory, remember } = view;
  const isChanged = memory.changing === one.note;
  const isTurned = memory.from === one.note;
  const leaving = (some: Partial<Memory>): View =>
    press({
      label: "screen.shell.cancel",
      means: "screen.notes.leave-means",
      tone: "quiet",
      does: () => remember(some),
    });
  const words = `words-${one.note}-${one.changedAt}`;
  return row({
    key: one.note,
    mark: withIcon("case"),
    words: isChanged
      ? form(
          field({ name: words, label: "screen.notes.words", takes: "lines", ownWords: true, starts: one.text }),
          layout(
            "acts",
            act(OPS.reviseNote, {
              label: "screen.notes.save",
              tone: "primary",
              args: ({ typed }) => {
                const text = typed(words);
                return text.trim() === ""
                  ? { missing: "screen.notes.words-needed" }
                  : { note: one.note, text, was: one.changedAt };
              },
              then: () => remember({ changing: null }),
            }),
            leaving({ changing: null }),
          ),
        )
      : isTurned
        ? layout("stack", written(one.text), becoming(view, one), leaving(NOTHING_MADE))
        : written(one.text),
    beneath: line(
      together(said("screen.notes.written"), space, moment(one.at)),
      one.changedAt === one.at ? null : together(said("screen.notes.changed"), space, moment(one.changedAt)),
      said("screen.notes.only-you"),
      ...one.became.map(({ made, at }) =>
        together(said("screen.notes.became"), space, thingMade(made), space, moment(at)),
      ),
    ),
    end:
      isChanged || isTurned
        ? null
        : layout(
            "acts",
            press({
              label: "screen.notes.change",
              means: "screen.notes.change-means",
              does: () => remember({ changing: one.note }),
            }),
            press({
              label: "screen.notes.turn",
              means: "screen.notes.turn-means",
              does: () => remember({ ...NOTHING_MADE, from: one.note }),
            }),
            act(OPS.deleteNote, { args: () => ({ note: one.note }) }),
          ),
  });
}

// canon:zrk13m — Your notes
export const notes: Screen<NotesRead, Memory> = {
  id: "notes",
  at: AT.notes,
  frame: "working",
  title: "screen.notes.title",
  place: "settings",
  memory: { turned: [], changing: null, written: 0, ...NOTHING_MADE },
  band: () => ({ is: "working", words: said("screen.notes.band") }),
  asks: (_address, { turned, into, naming }, _me, _beside, now) => ({
    notes: look(OPS.notes, { after: pageAt(turned), limit: PAGE }),
    court: look(OPS.courtNotice, {}),
    ...(into === "hunch" && {
      questions: look(OPS.questions, { states: ["open"], about: null, project: null, after: null, limit: QUESTIONS }),
    }),
    ...(naming !== null && {
      persons: askPersons(look(OPS.personsNamed, { text: naming, subjects: [] }), now),
    }),
  }),
  draw: (view) =>
    together(
      heading("screen.notes.purpose", "screen.notes.title", said("screen.notes.says")),
      writing(view),
      section(
        "screen.notes.kept",
        state(view.readings.notes, ({ items, next }) =>
          together(
            items.length === 0
              ? empty("screen.notes.none")
              : layout("sheet", ...items.map((one) => noteRow(view, one))),
            turning("notes", view.memory.turned, next, (turned) => view.remember({ turned })),
          ),
        ),
      ),
    ),
};
