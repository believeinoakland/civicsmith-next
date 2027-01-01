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
import type { HoldView } from "./hold-seen.ts";
import { type Answer, OPS } from "./ops.ts";
import { asked, space as gap, joined, note, small, valueOf, worded, wordsOf } from "./parts.ts";

/** The most characters of the sentence (`placeHold` of `slice/litigation-holds`). */
const SENTENCE_MOST = 300;
/** That nobody else is told, which is an answer too. */
const NOBODY = "nobody";
type Members = Reading<Answer<"membersByHandle"> | undefined> | undefined;
const namesOf = (place: string) => ({ dispute: `${place}-dispute`, tell: `${place}-tell`, also: `${place}-also` });

/** The sentence and the names, under the form they stand in. Nobody is chosen beforehand, nobody at all neither. */
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
export function disputeAsked(place: string, members: Members, before: readonly string[] = []): View {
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
/** The members named, by a tick or by their handle; and whether anything was answered, that it is nobody among it. */
function namedIn(
  place: string,
  { typed, ticked }: Given,
): { readonly isSaid: boolean; readonly tell: readonly string[] } {
  const names = namesOf(place);
  const ticks = ticked(names.tell);
  const also = typed(names.also)
    .split(",")
    .map((one) => one.trim())
    .filter((one) => one !== "");
  const tell = [...new Set([...ticks.filter((one) => one !== NOBODY), ...also])];
  return { isSaid: ticks.length > 0 || also.length > 0, tell };
}
/** What was given in those two, as `place_hold` takes it, or what is still missing. */
export function disputeFrom(
  place: string,
  given: Given,
): Missing | { readonly dispute: ReturnType<typeof worded>; readonly tell: readonly string[] } {
  const sentence = given.typed(namesOf(place).dispute).trim();
  if (sentence === "") return { missing: "screen.hold.dispute-needed" };
  const { isSaid, tell } = namedIn(place, given);
  return isSaid ? { dispute: worded(sentence), tell } : { missing: "screen.hold.tell-needed" };
}

/** What the dispute of a hold that stands is about and who was told of it, and telling more; each once it is asked for. */
export function telling({ memory, readings, remember, address }: HoldView, hold: string): View {
  const isAlone = address.subject === hold;
  const isOpen = isAlone || memory.telling === hold;
  return together(
    isAlone
      ? null
      : press({
          key: `tell-${hold}`,
          label: isOpen ? "screen.hold.dispute-close" : "screen.hold.dispute-open",
          means: isOpen ? "screen.hold.dispute-close-means" : "screen.hold.dispute-open-means",
          tone: "quiet",
          does: () => remember({ telling: isOpen ? null : hold }),
        }),
    !isOpen
      ? null
      : state(asked(readings.dispute), ({ dispute, told }) =>
          layout(
            "stack",
            dispute === null
              ? note(said("screen.hold.dispute-none"))
              : paragraph(said("screen.hold.dispute-is"), gap, wordsOf(dispute)),
            told.length === 0
              ? small(said("screen.hold.told-nobody"))
              : small(said("screen.hold.told"), gap, joined(told.map(({ member }) => called(String(member))))),
            note(said("screen.hold.keep-civicsmith")),
            form(
              disputeAsked(
                "more",
                readings.members,
                told.map(({ member }) => String(member)),
              ),
              act(OPS.tellOfHold, {
                key: hold,
                args: (given) => {
                  const sentence = given.typed(namesOf("more").dispute).trim();
                  const { tell } = namedIn("more", given);
                  if (sentence === "" && (dispute === null || dispute.words === null))
                    return { missing: "screen.hold.dispute-needed" };
                  if (sentence === "" && tell.length === 0) return { missing: "screen.hold.tell-needed" };
                  return { hold, dispute: sentence === "" ? null : worded(sentence), tell };
                },
              }),
            ),
          ),
        ),
  );
}
