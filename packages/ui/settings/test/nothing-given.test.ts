// What a settings page does with what a member left as it stood: who sees what the team says of itself, and a look with
// nothing typed.
import assert from "node:assert/strict";
import test from "node:test";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { identity } from "../src/identity.ts";
import { translations } from "../src/translations.ts";

const yes = (value: unknown): Reading<never> => ({ is: "read", value: value as never });

// canon:8b7npp — An administrator chooses who sees it: members only (the default) or also the public page and the network directory
test("what a team first says of itself is for its members alone unless an administrator chooses otherwise", () => {
  const view = identity.draw({
    me: { administrator: true },
    readings: { said: yes({ description: null }), page: yes({ account: null }) },
    memory: identity.memory,
    remember: () => {},
  } as unknown as Parameters<typeof identity.draw>[0]);
  type Saving = { readonly args: (given: object) => object };
  const saving: Saving[] = [];
  JSON.stringify(view, (_, at: { readonly is?: string; readonly op?: string; readonly options?: Saving } | null) => {
    if (at?.is === "act" && at.op === "set_team_description" && at.options !== undefined) saving.push(at.options);
    return at;
  });
  const given = { typed: () => "", ticked: (name: string) => (name === "kinds" ? ["community"] : []) };
  const said = { kinds: ["community"], ownKind: null, focus: [], purpose: null };
  assert.deepEqual(
    saving.map(({ args }) => args(given)),
    [{ description: { ...said, seenBy: "members", warned: false } }],
  );
});

// canon:r7njab — Translations
test("a press with nothing typed says what to type, and before any press nothing is said", () => {
  const needed = (words: string | null): boolean =>
    (
      keysIn(
        translations.draw({
          me: null,
          readings: { languages: yes({ languages: [] }) },
          memory: { words },
          remember: () => {},
          liking: { language: "en" },
        } as unknown as Parameters<typeof translations.draw>[0]),
      ) as readonly string[]
    ).includes("screen.find.look-words-needed");
  assert.deepEqual([needed(null), needed("")], [false, true]);
});
