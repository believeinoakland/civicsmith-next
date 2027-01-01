// What a machine found in a filing's document that reads as a street address or a phone number, and why each is nobody's
// home: shown on the filing's own page to whoever filed it and to the owner who signs there.

import { codeWord } from "@civicsmith/edge-words";
import type { FilingStated } from "@civicsmith/slice-docket";
import {
  act,
  called,
  field,
  form,
  layout,
  list,
  said,
  section,
  strong,
  type View,
  written,
} from "@civicsmith/ui-shell";
import { type DocketView, type Filing, statedIn } from "./docket-seen.ts";
import { OPS, type Taken } from "./ops.ts";
import { formOf, line, missing, note, told } from "./parts.ts";

type Looked = NonNullable<Extract<FilingStated, { readonly kind: "response" }>["looked"]>;
const lookedIn = (states: FilingStated | null): Looked =>
  states === null || states.kind === "reaction" ? [] : (states.looked ?? []);

/** What is stated anew, with what was said before of each thing found, which the form beside it doesn't hold. */
export function withLooked(next: FilingStated, before: FilingStated | null): FilingStated {
  const all = lookedIn(before);
  return next.kind === "reaction" || all.length === 0 ? next : { ...next, looked: all };
}

/** Everything found, with why it may stand; and the form that says it of each where nobody has, and takes back what was
 *  said of another. */
// canon:vkn739 — No import bulk-copies home addresses or phone numbers, and none of a person's is published but as a public document itself prints it
// canon:grd3vj — The member is told what a redacted copy leaves out unmarked, and where it may show words nobody could read
export function contactsShown(view: DocketView, one: Filing, may: boolean): View | null {
  const { contacts } = one;
  if (contacts === null) return null;
  const { found, unread, readsStreets } = contacts;
  const states = statedIn(one);
  const open = found.filter(({ why }) => why === null);
  const stated = found.filter(({ why }) => why !== null);
  const nameOf = (key: string): string => `${formOf(view, "contacts")}-${key}`;
  const [back, backWhy] = [nameOf("back"), nameOf("back-why")];
  const none = readsStreets ? "screen.docket.contacts-none" : "screen.docket.contacts-none-numbers";
  return section(
    "screen.docket.contacts",
    layout(
      "stack",
      found.length > 0 || unread === "all" || unread === "not_now" ? null : note(none),
      found.length === 0
        ? null
        : list(
            found.map(({ what, words, why }) =>
              line(
                strong(called(words)),
                said(codeWord("case-facts", what)),
                why === null ? said("screen.docket.contacts-unsaid") : written(why),
              ),
            ),
          ),
      unread === null
        ? null
        : note(
            unread === "not_now"
              ? codeWord("docket", "contacts_not_looked")
              : `screen.docket.contacts-unread-${unread}`,
          ),
      readsStreets || unread === "all" || unread === "not_now" ? null : note("screen.docket.told-no-streets"),
      found.length === 0 || states === null || states.kind === "reaction" || !may
        ? null
        : form(
            ...open.map(({ key, words }) =>
              layout(
                "stack",
                strong(called(words)),
                field({
                  ...{ name: nameOf(key), label: "screen.docket.contacts-why", takes: "lines" },
                  ...{ ownWords: true, most: 2000 },
                }),
              ),
            ),
            stated.length === 0
              ? null
              : field({
                  ...{ name: back, label: "screen.docket.contacts-back", choices: "plain" },
                  takes: { any: stated.map(({ key, words }) => ({ value: key, words: called(words) })) },
                }),
            stated.length === 0
              ? null
              : field({
                  ...{ name: backWhy, label: "screen.docket.contacts-back-why", takes: "lines" },
                  ...{ ownWords: true, most: 2000 },
                }),
            layout(
              "acts",
              act(OPS.restateFiling, {
                reason: "own",
                label: "screen.docket.contacts-say",
                args: ({ typed, ticked }) => {
                  const more = open.flatMap(({ key }) => {
                    const why = typed(nameOf(key)).trim();
                    return why === "" ? [] : [{ key, why }];
                  });
                  const undone = stated.length === 0 ? [] : ticked(back);
                  if (more.length + undone.length === 0) return missing("screen.docket.contacts-needed");
                  const because = undone.length === 0 ? "" : typed(backWhy).trim();
                  if (undone.length > 0 && because === "") return missing("screen.docket.restate-why-needed");
                  const why = [because, ...more.map((each) => each.why)].filter((each) => each !== "").join("\n");
                  const looked = [...lookedIn(states).filter(({ key }) => !undone.includes(key)), ...more];
                  return {
                    ...{ filing: one.filing, seen: one.seen, why: [...why].slice(0, 2000).join(""), copy: null },
                    states: { ...states, looked },
                  } as unknown as Taken<"restateFiling">;
                },
                ...told(view, OPS.restateFiling),
              }),
            ),
          ),
    ),
    { means: "screen.docket.contacts-means" },
  );
}
