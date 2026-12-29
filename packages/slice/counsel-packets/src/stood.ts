// How a thing pinned stands: in parts, each with what tells of it, so that a part is compared for one call alone where
// that call may know both how it stood and how it stands.
import { type Id, sha256 } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { actionOf } from "@civicsmith/slice-action";
import { contentNamed } from "@civicsmith/slice-content";
import { determinationOf, findingStands } from "@civicsmith/slice-determinations";
import { questionOf } from "@civicsmith/slice-inquiry";
import { pressureSeen } from "@civicsmith/slice-litigation-holds";
import { type NormId, normOf, versionInForce } from "@civicsmith/substrate-norms";
import { datedFactOf, dateGiven, type Event, eventDocuments, eventOf } from "@civicsmith/substrate-time";
import type { Eyes, Named } from "./eyes.ts";
import type { State } from "./state.ts";
import { laidFor, statesOf } from "./stated.ts";
import { keyOf } from "./values.ts";

/** One part of how a thing stands: which part, a digest of how it is under this copy's secret, since a day may come from
 *  a document that is expunged later, and what tells of it (`by`), so that whoever may see all of that may know the part:
 *  nothing where whoever sees the thing knows it, and `null` where only its owner can say, by whether it withholds
 *  anything. The digest is of what names the thing too, or two events of one day would have the same, and the one that is still
 *  told would tell the other. No part holds a member's words, but at most the act that wrote them. */
export type Part = { readonly part: string; readonly is: string; readonly by: readonly Id<string>[] | null };
/** How a thing stands for one call: `whole` says that its owner withholds nothing of it from that call. */
type Standing = { readonly whole: boolean; readonly parts: readonly Part[] };

type PartOf = (part: string, is: unknown, by?: Part["by"]) => Part;
// canon:qx9bnd — An expunging leaves no fingerprint of the content that somebody outside the team's copy could test
const partUnder =
  (secret: string, named: Named): PartOf =>
  (part, is, by = []) => ({ part, is: sha256(`${secret}\n${keyOf([named, part, is])}`), by });

/** The documents that an event's day, or that it has none, is read from. */
function documentsOfDay(state: State, ctx: CallContext, event: Event): readonly Id<string>[] {
  return event.attestations.flatMap(({ id, by, governs }) => {
    if ((!governs && id !== event.statusBy) || !("datedFact" in by)) return [];
    const stated = datedFactOf(state.given.time, ctx, by.datedFact);
    return [stated?.passage.document, by.passage?.document].flatMap((document) => document ?? []);
  });
}
/** The norm that takes this one's place, the documents of its text, and whether it has ended by a day. Where another's
 *  fact ended it, nothing here says who may see what that was read in, and no answer of its owner does. */
function partsOfNorm(state: State, ctx: CallContext, partOf: PartOf, norm: NormId): readonly Part[] | null {
  const { norms, time } = state.given;
  const read = normOf(norms, ctx, norm);
  const force = versionInForce(norms, ctx, { norm, date: state.instant().slice(0, 10) });
  if (!read.ok || !force.ok) return null;
  const { held, supersededBy, period } = read.value;
  const { reason } = force.value.answer;
  const ended = "excludedBy" in reason && reason.excludedBy === "end" ? reason : null;
  const endedBy = (): Part["by"] => {
    if (ended?.boundBy != null || !period.end.stated) return null;
    if ("cites" in period.end) return [period.end.cites.document];
    const documents = eventDocuments(time, ctx, period.end.event);
    return documents.ok ? documents.value : null;
  };
  const documents = new Set(held.state === "text" ? held.text.map(({ document }) => document) : []);
  return [
    partOf("superseded", supersededBy, supersededBy === null ? [] : [supersededBy]),
    partOf("ended", ended !== null, ended === null ? [] : endedBy()),
    ...[...documents].map((document) => partOf(`text ${document}`, true, [document])),
  ];
}

/** How a thing stands as a call may read it, or `null` where it can't be read for that call. A question's strength is
 *  one for whoever asks it, and is asked for the call that looks. */
export async function standingOf(eyes: Eyes, ctx: CallContext, named: Named): Promise<Standing | null> {
  const { state } = eyes;
  const { given } = state;
  const partOf = partUnder(state.markSecret(), named);
  const all = (parts: readonly Part[] | null): Standing | null => (parts === null ? null : { whole: true, parts });
  switch (named.is) {
    case "action": {
      const held = actionOf(given.actions, ctx, named.action);
      if (!held.ok) return null;
      const { tier, to, laws, rests, states, stake, withheld } = held.value;
      const toward = "office" in to ? to.office : "outlet" in to ? to.outlet : "of" in to ? to.of : to.is;
      return {
        whole: !withheld,
        parts: [
          partOf("itself", [tier.governs, toward, stake?.act ?? null]),
          ...laws.map(({ law, level }) => partOf(`law ${law}`, level)),
          ...laws.flatMap(({ law, norm }) => (norm === null ? [] : [partOf(`norm of ${law}`, norm, [norm])])),
          ...rests.map(({ on, as }) => {
            const thing = Object.values(on)[0] as Id<string>;
            return partOf(`rests ${thing}`, as, [thing]);
          }),
          // By their ids, whoever is kept from a norm's answers would learn that an outcome changed.
          ...states.map(({ determination, norm, portion, gave, stands }) =>
            partOf(`states ${keyOf([determination, norm, portion])}`, [gave, stands], null),
          ),
        ],
      };
    }
    case "determination": {
      const held = determinationOf(given.determinations, ctx, named.determination);
      if (!held.ok) return null;
      const { standing, norms, curedBy, withheld } = held.value;
      const states = statesOf(state, ctx, held.value);
      const laid = laidFor(held.value, states);
      return {
        // A statement may be kept from a call that nothing else of the determination is.
        whole: !withheld && states.every(({ why }) => why !== "withheld"),
        parts: [
          partOf("itself", { ...standing, because: null }),
          ...("because" in standing ? standing.because.map((why) => partOf(`because ${why}`, true, null)) : []),
          ...norms.map(({ norm, portion, reads }) => partOf(`reads ${keyOf([norm, portion])}`, reads, null)),
          // Its words, or the papers and passages it was worked out from, can change while the outcome stays, and there may
          // come to be none that can stand outside.
          ...states.map(({ norm, portion, says, from, why }, n) =>
            partOf(`stated ${keyOf([norm, portion])}`, [says, from, laid[n], why], null),
          ),
          ...curedBy.map(({ cure }) => partOf(`cure ${cure}`, true, null)),
        ],
      };
    }
    case "question": {
      const held = questionOf(given.inquiries, ctx, named.question);
      if (!held.ok) return null;
      const { capture, connection, testimony } = (await eyes.strength(named.question)).letters;
      const letters = [capture, connection, testimony].map(({ state: is, letter }) => [is, letter]);
      return all([partOf("itself", [held.value.state, held.value.conclusion?.digest ?? null, letters])]);
    }
    case "finding":
      return all([partOf("itself", findingStands(given.determinations, named.pin))]);
    case "pressure": {
      const held = pressureSeen(given.holds, ctx, named.from);
      return held.ok ? all([partOf("itself", held.value.kind)]) : null;
    }
    case "event": {
      const event = eventOf(given.time, ctx, named.event);
      return event.ok ? all([partOf("day", dateGiven(event.value), documentsOfDay(state, ctx, event.value))]) : null;
    }
    case "norm": {
      const parts = partsOfNorm(state, ctx, partOf, named.norm);
      // A norm's owner never says that it withholds something, so a part that only it could tell of is told to nobody.
      return parts === null ? null : { whole: false, parts };
    }
    case "piece": {
      const [content] = contentNamed(given.contents, ctx, [named.piece]);
      return content == null ? null : all([partOf("itself", [content.stale, content.current, content.withdrawn])]);
    }
  }
}

/** Whether a thing stands otherwise than it did, as far as one call may know: a part is compared only where the call
 *  reads it now, or `isSeen` lets it know what told of it then. */
// canon:m3nb22 — A count is a disclosure
export function hasMoved(
  before: readonly Part[],
  now: Standing | null,
  isSeen: (thing: Id<string>) => boolean,
): boolean {
  if (now === null) return false;
  const isTold = ({ by }: Part) => (by === null ? now.whole : by.every(isSeen));
  const parts = new Map(now.parts.map((one) => [one.part, one.is]));
  const were = new Set(before.map(({ part }) => part));
  return (
    now.parts.some(({ part }) => !were.has(part)) || before.some((one) => parts.get(one.part) !== one.is && isTold(one))
  );
}
