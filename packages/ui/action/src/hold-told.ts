// What the dispute of a hold is about, in one sentence, and who is told of it: asked as the hold is placed, and shown,
// worded anew and told to more afterwards.
import {
  act,
  called,
  field,
  form,
  type Given,
  layout,
  type Missing,
  paragraph,
  press,
  type Reading,
  said,
  state,
  together,
  type View,
} from "@civicsmith/ui-shell";
import { formOf, type HoldView, nowSent } from "./hold-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, space as gap, joined, note, small, valueOf, worded, wordsOf } from "./parts.ts";

/** The most characters of the sentence (`placeHold` of `slice/litigation-holds`). */
const SENTENCE_MOST = 300;
/** That nobody else is told, which is an answer too. */
const NOBODY = "nobody";
type Members = Reading<Answer<"membersByHandle"> | undefined> | undefined;
const namesOf = (place: string) => ({ dispute: `${place}-dispute`, tell: `${place}-tell`, also: `${place}-also` });

/** The sentence and the names, under the form they stand in, without those who know of it already (`before`), the reader
 *  among them. Nobody is chosen beforehand, nobody at all neither. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function disputeAsked(place: string, members: Members, before: readonly string[]): View {
  const names = namesOf(place);
  const page = valueOf(members);
  const all = (page?.members ?? []).map(String).filter((one) => !before.includes(one));
  return together(
    field({
      name: names.dispute,
      label: "screen.hold.dispute",
      help: "screen.hold.dispute-help",
      takes: "line",
      most: SENTENCE_MOST,
      ownWords: true,
    }),
    state(asked(members), () => null),
    field({
      name: names.tell,
      label: "screen.hold.tell",
      help: "screen.hold.tell-help",
      takes: {
        any: [
          ...all.map((one) => ({ value: one, words: called(one) })),
          { value: NOBODY, words: said("screen.hold.tell-nobody") },
        ],
      },
      choices: "plain",
    }),
    // A page holds so many members at most: whoever isn't on it is named by their handle.
    page?.more === true
      ? field({ name: names.also, label: "screen.hold.tell-also", help: "screen.hold.tell-also-help", takes: "line" })
      : null,
  );
}
/** The members named, by a tick or by their handle; whether anything was answered, that it is nobody among it; and whether
 *  both were, which is no answer. */
function namedIn(
  place: string,
  { typed, ticked }: Given,
): { readonly isSaid: boolean; readonly isBoth: boolean; readonly tell: readonly string[] } {
  const names = namesOf(place);
  const ticks = ticked(names.tell);
  const also = typed(names.also)
    .split(",")
    .map((one) => one.trim())
    .filter((one) => one !== "");
  const tell = [...new Set([...ticks.filter((one) => one !== NOBODY), ...also])];
  return { isSaid: ticks.length > 0 || also.length > 0, isBoth: ticks.includes(NOBODY) && tell.length > 0, tell };
}
/** What was given in those two, as `place_hold` takes it, or what is still missing. */
export function disputeFrom(
  place: string,
  given: Given,
): Missing | { readonly dispute: ReturnType<typeof worded>; readonly tell: readonly string[] } {
  const sentence = given.typed(namesOf(place).dispute).trim();
  if (sentence === "") return { missing: "screen.hold.dispute-needed" };
  const { isSaid, isBoth, tell } = namedIn(place, given);
  if (isBoth) return { missing: "screen.hold.tell-either" };
  return isSaid ? { dispute: worded(sentence), tell } : { missing: "screen.hold.tell-needed" };
}

/** What the dispute of a hold is about and who was told of it, and, while the hold stands, telling more; each once it is asked
 *  for. */
export function telling(view: HoldView, hold: string, stands: boolean): View {
  const { memory, readings, remember, address, me } = view;
  const of = formOf(view, "more");
  const isAlone = address.subject === hold;
  const isOpen = isAlone || memory.telling === hold;
  return together(
    isAlone
      ? null
      : press({
          key: `tell-${hold}`,
          label: isOpen ? "screen.hold.dispute-close" : "screen.hold.dispute-open",
          means: isOpen
            ? "screen.hold.dispute-close-means"
            : stands
              ? "screen.hold.dispute-open-means"
              : "screen.hold.dispute-read-means",
          tone: "quiet",
          does: () => remember({ telling: isOpen ? null : hold }),
        }),
    !isOpen
      ? null
      : state(asked(readings.dispute), ({ dispute, told }) =>
          layout(
            "stack",
            dispute === null
              ? stands
                ? note(said("screen.hold.dispute-none"))
                : null
              : paragraph(said("screen.hold.dispute-is"), gap, wordsOf(dispute)),
            told.length === 0
              ? small(said("screen.hold.told-nobody"))
              : small(said("screen.hold.told"), gap, joined(told.map(({ member }) => called(String(member))))),
            !stands
              ? null
              : form(
                  disputeAsked(of, readings.members, [
                    ...told.map(({ member }) => String(member)),
                    ...(me === null ? [] : [String(me.member)]),
                  ]),
                  act(OPS.tellOfHold, {
                    key: hold,
                    args: (given) => {
                      const sentence = given.typed(namesOf(of).dispute).trim();
                      const { isBoth, tell } = namedIn(of, given);
                      if (isBoth) return { missing: "screen.hold.tell-either" };
                      if (sentence === "" && (dispute === null || dispute.words === null))
                        return { missing: "screen.hold.dispute-needed" };
                      if (sentence === "" && tell.length === 0) return { missing: "screen.hold.tell-needed" };
                      return { hold, dispute: sentence === "" ? null : worded(sentence), tell };
                    },
                    then: () => remember(nowSent(view, "more")),
                  }),
                ),
          ),
        ),
  );
}
