import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import {
  actsHeld,
  type HeldAct,
  type HeldNext,
  type HeldQuestion,
  type HeldVersion,
  heldChangesAfter,
  heldFlag,
  legsNaming,
  versionRole,
} from "../../contract.ts";
import {
  AT,
  asked,
  type Ctx,
  code,
  concludedOn,
  content,
  divide,
  expunged,
  on,
  onQuestion,
  SURFACED,
  statement,
  versionOf,
  type World,
  wait,
  write,
  wrote,
} from "./support.ts";
import { MINE, value, world } from "./world.ts";

/** Where a question stands as the walk finds it; `unasked` is one deferred that nobody has asked. */
const PLACES = ["surfaced", "open", "deferred", "unasked", "dismissed", "concluded", "divided"] as const;
type Place = (typeof PLACES)[number];
type Step = {
  readonly did: HeldAct["did"] | "expunged";
  readonly next?: (question: HeldQuestion, w: World) => HeldNext;
  /** What comes of it: the state it leaves the question in, `stays`, or the code it is refused with. */
  readonly comes: Readonly<Record<Place, string>>;
  /** What is told, and where something else is too. */
  readonly tells: readonly string[];
  readonly also?: Partial<Readonly<Record<Place, readonly string[]>>>;
  /** Where each question that rests on this one is flagged. */
  readonly flags: readonly Place[];
};
const comes = (all: string, but: Partial<Record<Place, string>> = {}): Record<Place, string> => ({
  ...(Object.fromEntries(PLACES.map((place) => [place, all])) as Record<Place, string>),
  divided: "question_divided",
  ...but,
});
const NOWHERE: readonly Place[] = [];
const noted = ({ live }: HeldQuestion): HeldNext => ({
  live: { ...live, legs: live.legs.map((leg) => ({ ...leg, note: "Page 4" })) },
});
const onLegs = (did: HeldAct["did"]): Step => ({
  did,
  next: noted,
  comes: comes("stays"),
  tells: ["basis"],
  flags: PLACES.filter((place) => place !== "concluded"),
});
const another = versionOf("B", []);
const CLOSED = { deferred: "question_aside", unasked: "question_aside", dismissed: "question_aside" } as const;
const ENDS = { surfaced: ["waits"], open: ["waits"] } as const;

/** The table before `HeldNext`, with the moves of the one at `QuestionState`. */
const STEPS: readonly Step[] = [
  {
    did: "taken_up",
    comes: comes("open", {
      open: "state_unchanged",
      deferred: "question_aside",
      dismissed: "question_aside",
      concluded: "conclusion_stands",
    }),
    tells: ["state"],
    flags: NOWHERE,
  },
  {
    did: "taken_up",
    next: () => ({ words: "In other words?" }),
    comes: comes("open", {
      open: "state_unchanged",
      deferred: "question_aside",
      dismissed: "question_aside",
      concluded: "conclusion_stands",
    }),
    tells: ["state", "words"],
    flags: PLACES,
  },
  {
    did: "reworded",
    next: () => ({ words: "In other words?" }),
    comes: comes("stays", { concluded: "conclusion_stands" }),
    tells: ["words"],
    flags: PLACES,
  },
  { did: "subjects_tied", next: () => ({ about: [] }), comes: comes("stays"), tells: ["subjects"], flags: PLACES },
  {
    // The project's statement on its legs comes off.
    did: "made_team_question",
    next: () => ({ limitedTo: null }),
    comes: comes("stays", { surfaced: "not_the_asker", unasked: "not_the_asker" }),
    tells: ["basis"],
    flags: PLACES,
  },
  ...(
    [
      "leg_cited",
      "leg_changed",
      "leg_withdrawn",
      "leg_restored",
      "leg_narrowed",
      "newer_copy_adopted",
      "hunch_cleared",
      "legs_grouped",
      "statement_applied",
    ] as const
  ).map(onLegs),
  ...(["leg_narrowed", "version_written"] as const).map((did) => ({
    did,
    next: ({ versions }: HeldQuestion) => ({ versions: [...versions, another] }),
    comes: comes("stays"),
    tells: ["version"],
    flags: NOWHERE,
  })),
  {
    did: "suggestion_taken_up",
    next: ({ versions }) => ({
      versions: [
        ...versions,
        { ...another, state: "accepted", suggested: { proposal: "p", run: null, over: null, uptake: "as_proposed" } },
      ] as unknown as readonly HeldVersion[],
    }),
    comes: comes("stays"),
    tells: ["version"],
    flags: NOWHERE,
  },
  {
    did: "version_moved",
    next: ({ versions }) => ({ versions: versions.map((version) => ({ ...version, state: "rejected" })) }),
    comes: comes("stays", { concluded: "version_concluded_on" }),
    tells: ["version"],
    flags: NOWHERE,
  },
  {
    did: "version_hidden",
    next: ({ versions }) => ({ versions: versions.map((version) => ({ ...version, hidden: true })) }),
    comes: comes("stays"),
    tells: [],
    flags: NOWHERE,
  },
  { did: "cited_copy_kept", comes: comes("stays", { divided: "stays" }), tells: [], flags: NOWHERE },
  { did: "suggestion_set_aside", comes: comes("stays", { divided: "stays" }), tells: [], flags: NOWHERE },
  {
    did: "concluded",
    next: ({ versions: [one] }) => concludedOn(one as HeldVersion),
    comes: comes("concluded", { ...CLOSED, concluded: "conclusion_stands" }),
    tells: ["state", "conclusion", "version"],
    also: ENDS,
    flags: PLACES,
  },
  {
    did: "reopened",
    comes: comes("open", { open: "nothing_to_reopen" }),
    tells: ["state"],
    also: { concluded: ["conclusion"] },
    flags: PLACES,
  },
  ...(["deferred", "dismissed"] as const).map(
    (state): Step => ({
      did: "set_aside",
      next: () => ({ state }),
      comes: comes(state, {
        ...(state === "deferred"
          ? { deferred: "state_unchanged", unasked: "state_unchanged" }
          : { dismissed: "state_unchanged" }),
        concluded: "conclusion_stands",
      }),
      tells: ["state"],
      also: ENDS,
      flags: PLACES,
    }),
  ),
  {
    did: "divided",
    comes: comes("divided", CLOSED),
    tells: ["state"],
    also: { ...ENDS, concluded: ["conclusion"] },
    flags: PLACES,
  },
  {
    did: "handed_back",
    next: () => ({ concludedBy: null }),
    comes: comes("stays", { divided: "stays" }),
    tells: [],
    flags: NOWHERE,
  },
  {
    did: "wait_set",
    next: ({ waits, id }) => ({ waits: [...waits, wait(`${id} again`)] }),
    comes: comes("stays"),
    tells: ["waits"],
    flags: NOWHERE,
  },
  {
    // Of its one account.
    did: "expunged",
    comes: comes("stays", { concluded: "version_concluded_on", divided: "stays" }),
    tells: ["version_expunged"],
    flags: NOWHERE,
  },
  { did: "wait_answered", next: ({ waits }) => ({ waits }), comes: comes("stays"), tells: ["waits"], flags: NOWHERE },
];
const ASKS: readonly string[] = ["taken_up", "concluded", "reopened", "divided"];

/** A question of bo's own matter with a leg, an account, a subject and a wait, brought to a place; and one that rested on
 *  it once. */
function given(w: World, bo: Ctx, document: string, place: Place): { question: HeldQuestion; above: HeldQuestion } {
  const leg = on(content(document), { applied: [statement(MINE)] });
  const surfaced = place === "surfaced" || place === "unasked" ? SURFACED : null;
  const about = [{ document }];
  const words = `Which of them is it, ${crypto.randomUUID()}?`;
  const made = asked(w, bo, { words, project: MINE, legs: [leg], about, surfaced });
  const cites = asked(w, bo, { words: "What follows?", project: MINE, legs: [onQuestion(made)] });
  const above = wrote(w, bo, cites, "leg_withdrawn", {
    live: { legs: [], grounds: [] },
    withdrawn: cites.live.legs.map((one) => ({ leg: one, by: "" as never, at: AT })),
  });
  const written = wrote(w, bo, made, "version_written", { versions: [versionOf("A", [leg])] });
  const waiting = wrote(w, bo, written, "wait_set", { waits: [wait(written.id)] });
  const question = ((): HeldQuestion => {
    switch (place) {
      case "surfaced":
      case "open":
        return waiting;
      case "unasked":
        return wrote(w, bo, waiting, "set_aside", { state: "deferred" });
      case "deferred":
      case "dismissed":
        return wrote(w, bo, waiting, "set_aside", { state: place });
      case "concluded":
        return wrote(w, bo, waiting, "concluded", concludedOn(waiting.versions[0] as HeldVersion));
      case "divided":
        return value(divide(w, bo, waiting));
    }
  })();
  return { question, above };
}

export const Cases = casesObject({
  // canon:8tt2jx — An inquiry's states
  // canon:c9dcdt — State and its transitions are legal for the type
  // canon:z5zsfd — When something a finding rests on changes, the system says which findings are affected, and changes nothing
  // canon:5sa174 — History is append-only; purge and expunging are its only sanctioned removals
  "each act on a question in each state comes to what the tables say, and tells, flags and writes in its history just that":
    async (state, env) => {
      const w = await world(state, env);
      const bo = await w.as("bo");
      const document = await w.document(null);
      let after = heldChangesAfter(w.held, null, 10_000).next;
      for (const step of STEPS)
        for (const place of PLACES) {
          const { did } = step;
          const { question, above } = given(w, bo, document, place);
          after = heldChangesAfter(w.held, after, 10_000).next;
          const flags = heldFlag(w.held, above.id).length;
          const lines = actsHeld(w.held, question.id, null, 100).length;
          // Two events of one question at one instant are read as one.
          w.clock.advance(1);
          const outcome = await (async () => {
            if (did === "expunged")
              return expunged(w, bo, question, [{ at: "version", version: "A" }], { ground: "unlawful_to_hold" });
            if (did !== "divided") return write(w, bo, question, did, step.next?.(question, w));
            try {
              return divide(w, bo, question);
            } catch (error) {
              // The parts are made first, so a division refused is thrown by the helper that makes them.
              return { ok: false, code: String(error) } as const;
            }
          })();
          const label = `${did} where ${place}`;
          const expected = step.comes[place];
          const moved = PLACES.includes(expected as Place) || expected === "stays";
          assert.equal(code(outcome), moved ? "ok" : expected, label);
          const told = heldChangesAfter(w.held, after, 10_000).changes;
          const now = w.read(bo, question.id);
          const newLines = actsHeld(w.held, question.id, null, 100).slice(0, -lines);
          if (!moved) {
            assert.deepEqual([told, now, newLines], [[], question, []], label);
            continue;
          }
          assert.equal(now.state, expected === "stays" ? question.state : expected, label);
          assert.equal(now.askedBy, ASKS.includes(did) ? "bo" : question.askedBy, label);
          assert.equal(
            now.askedBy === null,
            !ASKS.includes(did) && (place === "surfaced" || place === "unasked"),
            label,
          );
          assert.deepEqual(
            told
              .filter((one) => one.question === question.id)
              .map(({ what }) => what)
              .sort(),
            [...step.tells, ...(step.also?.[place] ?? [])].sort(),
            label,
          );
          const flagged = step.flags.includes(place) ? 1 : 0;
          assert.equal(heldFlag(w.held, above.id).length - flags, flagged, label);
          assert.deepEqual(
            told.filter((one) => one.question === above.id).map(({ what }) => what),
            flagged === 1 ? ["flagged"] : [],
            label,
          );
          // A part hears of what is done to the question later, and not of the division that made it.
          if (did === "divided")
            for (const part of now.dividedInto) assert.deepEqual(heldFlag(w.held, part.question), [], label);
          assert.deepEqual(
            newLines.map((line) => [line.did, line.by]),
            did === "handed_back" ? [] : [[did, "bo"]],
            label,
          );
          const open = now.waits.filter(({ ended }) => ended === null).length;
          if (["concluded", "set_aside", "divided"].includes(did)) assert.equal(open, 0, label);
        }
    },

  // canon:ak61a3 — A version is suggested, considering, accepted or rejected, and only a member moves it
  // canon:75741y — Severing an edge discharges support, never connection
  "a version's legs count, and their edges hold, as its state's row says, wherever it was moved from": async (
    state,
    env,
  ) => {
    const w = await world(state, env);
    const ann = await w.as("ann");
    const document = await w.document(null);
    const plain = asked(w, ann);
    const rows = [
      ["considering", "severed", true],
      ["accepted", "confirmed", true],
      ["rejected", "severed", false],
    ] as const;
    let question = wrote(w, ann, plain, "version_written", { versions: [versionOf("A", [on(content(document))])] });
    const check = () => {
      const [version] = question.versions as readonly [HeldVersion];
      const [, edge, counts] = rows.find(([state]) => state === version.state) ?? [];
      const [leg] = legsNaming(w.held, document as never, null, 10).legs;
      assert.deepEqual([leg?.version, leg?.live, versionRole(version).counts], ["A", counts, counts]);
      assert.equal(w.edges(question.id).find(({ target }) => target === document)?.status, edge);
    };
    check();
    for (const to of ["accepted", "considering", "rejected", "accepted", "rejected", "considering"] as const) {
      question = wrote(w, ann, question, "version_moved", {
        versions: question.versions.map((version) => ({ ...version, state: to })),
      });
      check();
    }
  },
});
