// What other packages ask of action by its handle: its slots, and the readers the composition root hands on. What can't
// be read is withheld from whatever is published.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RestingReader } from "@civicsmith/intake-capture";
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { OutwardAct, RiskTier } from "@civicsmith/slice-case-document";
import type { AsJson } from "@civicsmith/substrate-entities";
import { obligationOf, type TriggerItem } from "@civicsmith/substrate-obligations";
import type { DueAsk, LiveDeadline, TimelineItem } from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import { type Action, actionHeld, actionRead, isEnded } from "./action.ts";
import { addresseeShown, basisHeld } from "./basis.ts";
import { clocksOf, dueFigure, dueOf, holdsDay, isOpen, standsOf, takeReminderIn } from "./clocks.ts";
import { type Entry, entriesOf, entryRead, quotedOf, receiptOf } from "./entry.ts";
import { actionId, entryId } from "./ids.ts";
import { accept, refuse } from "./outcome.ts";
import {
  kindOfRule,
  kindsOf,
  labelOf,
  RECORDS_REQUEST,
  REQUEST_FOR_COMMENT,
  riskOf,
  seeksEvidence,
  tierOf,
} from "./profile.ts";
import { recordSentIn } from "./recording.ts";
import { linkMatterIn } from "./replying.ts";
import { seeksOf, shownAtOnce } from "./shown.ts";
import { Eyes, Sight } from "./sight.ts";
import { createIn } from "./starting.ts";
import { ActionState, seesProject } from "./state.ts";
import { ACT, ACTION, BASIS, ENTRY, NOTICE, PRESSURE, RECEIPT, SEEKS } from "./tables.ts";
import { idOf, plain } from "./values.ts";
import { asDateTime, dayIn, dayNow, dayOf, spanOf, zoneOf } from "./when.ts";
import { wordsAt } from "./words.ts";

// ---- for the packages above ----

export const actionOf: typeof C.actionOf = (actions, ctx, id) => {
  const eyes = new Eyes(ActionState.of(actions), ctx);
  const read = actionId(id);
  const action = read === null ? null : eyes.action(read);
  return action === null ? refuse("action_unknown") : accept(shownAtOnce(eyes, action));
};
// canon:99rc80 — How the parts of Action connect
export const createFor: typeof C.createFor = (actions, tx, ctx, states, from) => {
  const state = ActionState.of(actions);
  return createIn(new Eyes(state, ctx), state.join(tx), states, from);
};
// canon:edrpre — Who does what in Action: the member, the assistant and the system
export const recordSentFor: typeof C.recordSentFor = (actions, tx, ctx, states) => {
  const state = ActionState.of(actions);
  return recordSentIn(new Eyes(state, ctx), state.join(tx), states);
};
export const linkMatter: typeof C.linkMatter = (actions, tx, ctx, entry, matter) => {
  const state = ActionState.of(actions);
  return linkMatterIn(new Eyes(state, ctx), state.join(tx), entry, matter);
};
export const takeReminder: typeof C.takeReminder = (actions, tx, ctx, asked) => {
  const state = ActionState.of(actions);
  return takeReminderIn(state, state.join(tx), ctx, asked);
};

// ---- the slots ----

const named = <T>(state: ActionState, held: Map<string, T>, name: string, one: T) => {
  if (state.served || held.has(name)) return refuse("source_taken");
  held.set(name, one);
  return accept(true as const);
};
export const registerBundleAction: typeof C.registerBundleAction = (actions, name, source) =>
  named(ActionState.of(actions), ActionState.of(actions).bundles, name, source);
export const registerRemovedUnderHold: typeof C.registerRemovedUnderHold = (actions, name, source) =>
  name === "action"
    ? refuse("source_taken")
    : named(ActionState.of(actions), ActionState.of(actions).removals, name, source);
export const registerOutwardActSource: typeof C.registerOutwardActSource = (actions, name, source) =>
  named(ActionState.of(actions), ActionState.of(actions).outward, name, source);
export const registerReplyFollower: typeof C.registerReplyFollower = (actions, follower) => {
  const state = ActionState.of(actions);
  if (state.follower !== null) return refuse("slot_filled");
  state.follower = follower;
  return accept(true);
};
export const registerOpened: typeof C.registerOpened = (actions, reader) => {
  const state = ActionState.of(actions);
  if (state.opened !== null) return refuse("slot_filled");
  state.opened = reader;
  return accept(true);
};

// ---- what a case is told ----

/** Whether something of an action may be in what is published, or read as the team's act. */
// canon:htx6k7 — A confidential act is seen inside the team and never in anything published
// canon:k8qf1p — A counsel matter is a project of its own, seen only by its members, never published or used as evidence
const mayBeTold = ({ given }: ActionState, { confidential, project }: Action): boolean =>
  !confidential && (project === null || !given.counselMatter(project));
const standing = (state: ActionState, action: string, is?: Entry["is"]): readonly Entry[] =>
  entriesOf(state, action).filter((entry) => entry.taken === null && (is === undefined || entry.is === is));

/** What an act is called in print: the action's name, or, where that is expunged or holds the reporter's name kept inside
 *  the team, what its kind is called. */
// canon:6rk4cv — A reporter's name is kept inside the team as the role's holder and never published by the system
function printed(state: ActionState, { said, kind }: Action): string {
  const { words } = wordsAt(state, said.name);
  const reporter = said.to.is === "press" && said.to.name !== null ? wordsAt(state, said.to.name).words : null;
  const isTold = reporter !== null && words?.toLowerCase().includes(reporter.toLowerCase()) === true;
  return words === null || isTold ? labelOf(state, kind) : words;
}

// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:62dj9f — Which escalation acts are public in a published record of actions, and evidence-seeking actions shown as context
// canon:pnhs15 — Evidence packages are classified in three risk tiers, undetermined where no member stated one
// canon:bdt86h — A kind's tier comes from the profile, an action's is set by a member, the stricter governs, and undetermined is never tier 1
export const outwardActs: typeof C.outwardActs = (actions) => {
  const state = ActionState.of(actions);
  return (ctx, project) => {
    try {
      if (state.given.counselMatter(project) || !seesProject(ctx, project)) return null;
      const held = state
        .rows(sql`SELECT * FROM ${ACTION} WHERE project = ${project} AND confidential = 0 ORDER BY n`)
        .map(actionRead);
      const acts: { readonly act: OutwardAct; readonly at: number }[] = [];
      for (const action of held) {
        const sent = standing(state, action.id, "sent");
        if (sent.length === 0) continue;
        const what = printed(state, action);
        const is = seeksEvidence(action.kind) && !action.claims ? "evidence_seeking" : "act";
        for (const entry of sent) acts.push({ act: { is, what, when: asDateTime(entry.at) }, at: entry.atMs });
        if (!isEnded(action.state)) continue;
        const ended = state.row(
          sql`SELECT at FROM ${ACT} WHERE action = ${action.id} AND did = 'moved' AND what = ${action.state} ORDER BY n DESC LIMIT 1`,
        );
        const day = dayOf(state, String(ended?.at));
        const when: DateTime = { value: day, precision: "day", zone: zoneOf(state) };
        const stopped = action.state === "abandoned" || action.resolution === "withdrawn";
        acts.push({
          // canon:nnqd0j — A published record of actions shows "stopped pursuing" with its date, the reason staying inside
          act: stopped
            ? { is: "stopped_pursuing", what, when, reason: null }
            : { is, what: `${what}: ${action.resolution}`, when },
          at: spanOf(when).first ?? 0,
        });
      }
      for (const source of state.outward.values()) {
        const others = source(ctx, project);
        if (others === null) return null;
        for (const act of others) acts.push({ act, at: act.when === null ? 0 : (spanOf(act.when).first ?? 0) });
      }
      return { acts: acts.sort((a, b) => a.at - b.at).map(({ act }) => act), risk: riskIn(state, held) };
    } catch {
      return null;
    }
  };
};
// canon:11j3g7 — The risk classification is included in the evidence package's metadata
function riskIn(state: ActionState, held: readonly Action[]): RiskTier {
  const tiers = held.filter(({ claims }) => claims).map((action) => tierOf(state, action));
  if (tiers.some(({ governs, stated }) => governs === "not_without_counsel" && stated !== "undetermined"))
    return "not_without_counsel";
  if (tiers.length === 0 || tiers.some(({ stated }) => stated === "undetermined")) return "undetermined";
  return tiers.map(({ governs }) => governs).sort((a, b) => riskOf(b) - riskOf(a))[0] ?? "undetermined";
}

// canon:havbwy — At signing, each open request for comment on the case is shown once as one line of fact, never a gate
export const openRequestsFor: typeof C.openRequestsFor = (actions, ctx, findings) => {
  const state = ActionState.of(actions);
  try {
    const eyes = new Eyes(state, ctx);
    const rows = state.rows(
      sql`SELECT * FROM ${ACTION} WHERE kind = ${REQUEST_FOR_COMMENT} AND state NOT IN ('resolved', 'abandoned') AND action IN (SELECT action FROM ${BASIS} WHERE kind = 'question' AND target IN (SELECT value FROM json_each(${JSON.stringify(findings)}))) ORDER BY n`,
    );
    return rows.map(actionRead).flatMap((action): C.OpenRequest[] => {
      if (!eyes.within(action.project) || !mayBeTold(state, action)) return [];
      const [asked] = standing(state, action.id, "sent");
      if (asked === undefined) return [];
      const closing = clocksOf(state, action.id)
        .filter(({ owedBy }) => owedBy === "them")
        .map((clock) => ({ clock, due: dueOf(eyes, clock.basis) }))
        .filter(({ clock, due }) => isOpen(standsOf(state, clock, due)))
        .sort((a, b) => dueFigure(a.due) - dueFigure(b.due))[0];
      return [
        {
          action: action.id,
          to: addresseeShown(new Sight(eyes, action.project), action),
          asked: asked.at,
          closes: closing?.due == null ? null : plain<never>(closing.due),
          replies: standing(state, action.id, "received")
            .filter(({ saidBy }) => saidBy === "addressee")
            .map((entry) => ({
              entry: entry.id,
              came: entry.at,
              answers:
                entry.claims
                  ?.filter(({ claim }) => eyes.question(claim))
                  .map(({ claim, bearing }) => ({ claim, bearing })) ?? null,
              quotable: quotedOf(state, entry.id).notQuotable == null && !entry.expunged,
            })),
        },
      ];
    });
  } catch {
    return null;
  }
};

// ---- readers handed on ----

// canon:xenz0n — One date gives one reminder
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
export const actionReader: typeof C.actionReader = (actions) => {
  const state = ActionState.of(actions);
  return {
    seen: (ctx, action) => new Eyes(state, ctx).action(action) !== null,
    // Only the addressee's own words answer it; whose a reply is, untold, leaves it untold.
    answered: (id) => {
      const received = standing(state, id, "received");
      if (received.some(({ saidBy }) => saidBy === "addressee")) return true;
      return received.some(({ saidBy }) => saidBy === "undetermined") ? null : false;
    },
    holdsDay: (ctx, step, day) => holdsDay(new Eyes(state, ctx), step, day),
  };
};

export const noneExistsReader: typeof C.noneExistsReader = (actions) => {
  const state = ActionState.of(actions);
  return (ctx, { progression, of, stage }) => {
    const eyes = new Eyes(state, ctx);
    return state
      .rows(
        sql`SELECT e.* FROM ${ENTRY} e JOIN ${SEEKS} s ON s.action = e.action WHERE s.progression = ${progression} AND s.of_entity = ${of} AND s.stage = ${stage} AND e.none_exists = 1 AND e.said_by = 'addressee' AND e.taken_at IS NULL ORDER BY e.at_ms, e.n`,
      )
      .map(entryRead)
      .filter(({ action }) => eyes.action(action) !== null)
      .map(({ action, recordedAt }) => ({ request: action as Id<string>, at: recordedAt }));
  };
};

// canon:z0917b — Pursuit record
export const requestsPursued: typeof C.requestsPursued = (actions) => {
  const state = ActionState.of(actions);
  return async (ctx, { projects, before, limit }) => {
    const eyes = new Eyes(state, ctx);
    const made = projects
      .filter((project) => eyes.within(project))
      .flatMap((project) =>
        state.rows(sql`SELECT * FROM ${ACTION} WHERE project = ${project} ORDER BY n`).map(actionRead),
      )
      .filter(({ kind }) => seeksEvidence(kind))
      .flatMap(({ id, project }) => {
        const [first] = [...standing(state, id, "sent")].sort((a, b) => a.n - b.n);
        if (first === undefined || (before !== null && first.recordedAt >= before)) return [];
        const { recordedAt: at, by } = first;
        return [{ what: "request_made" as const, of: id as Id<string>, source: "action", at, by, project }];
      });
    return made.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0)).slice(0, limit);
  };
};

// canon:6zes3v — A success record says the team's action caused the change only on evidence other than the team's own act
// canon:zs5006 — The body's response is evidence, and the team's own act never is
export const ownActsReader: typeof C.ownActsReader = (actions) => {
  const state = ActionState.of(actions);
  return (of) => {
    try {
      return of.map((id) => {
        if (actionId(id) !== null) return actionHeld(state, id) !== null;
        const entry = entryId(id);
        const found =
          entry === null
            ? sql`SELECT 1 AS held FROM ${ENTRY} WHERE document = ${id} AND is_what = 'sent' LIMIT 1`
            : sql`SELECT 1 AS held FROM ${ENTRY} WHERE entry = ${entry} AND is_what = 'sent' LIMIT 1`;
        return state.row(found) !== null;
      });
    } catch {
      return null;
    }
  };
};

// canon:d8jx0s — The product's own kinds of action are only records request, request for comment and other
export const actionKindReader: typeof C.actionKindReader = (actions) => {
  const state = ActionState.of(actions);
  return () => kindsOf(state).map(({ kind }) => kind);
};

const TIMELINE_KIND = { sent: "action_sent", received: "action_reply", no_response: "action_no_response" } as const;
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
export const actionTimeline: typeof C.actionTimeline = (actions) => {
  const state = ActionState.of(actions);
  return (ctx, { over, from, to }) => {
    const eyes = new Eyes(state, ctx);
    const asked = JSON.stringify(over);
    const rows = state.rows(
      sql`SELECT * FROM ${ACTION} WHERE to_entity IN (SELECT value FROM json_each(${asked})) OR action IN (SELECT action FROM ${BASIS} WHERE target IN (SELECT value FROM json_each(${asked})) UNION SELECT action FROM ${SEEKS} WHERE of_entity IN (SELECT value FROM json_each(${asked}))) ORDER BY n`,
    );
    const items: TimelineItem[] = [];
    for (const action of rows.map(actionRead)) {
      if (!eyes.within(action.project) || !mayBeTold(state, action)) continue;
      const entries = standing(state, action.id);
      if (!entries.some(({ is }) => is === "sent")) continue;
      const about = [
        ...(action.entity === null ? [] : [action.entity as Id<string>]),
        ...basisHeld(state, action.id).map(({ target }) => idOf(target)),
        ...seeksOf(eyes, action.id).map(({ of }) => of as Id<string>),
      ];
      // What it rests on tells of nothing the call may not see.
      const concerns = [
        ...new Set(
          about.filter((one) => over.includes(one) && (one === action.entity || eyes.thing(one) || eyes.question(one))),
        ),
      ].sort();
      if (concerns.length === 0) continue;
      for (const entry of entries) {
        const when = asDateTime(entry.at);
        const day = dayIn(state, when);
        if ((from !== null && day < from) || (to !== null && day > to)) continue;
        items.push({
          id: entry.id as Id<string>,
          lane: "what_we_did",
          kind: TIMELINE_KIND[entry.is],
          when,
          cites: [],
          concerns,
          source: "team_acts",
        } as TimelineItem);
      }
    }
    return accept(items);
  };
};

// canon:c6qy4p — A confirmation lapses at its horizon, and the facts a live deadline reads that are due for confirmation are listed
// canon:6gszzy — A time rule due for re-reading still applies, marked so, and administrators see which of their live deadlines rest on one
export const actionDeadlines: typeof C.actionDeadlines = (actions) => {
  const state = ActionState.of(actions);
  return (ctx) => {
    const eyes = new Eyes(state, ctx);
    const open = state
      .rows(sql`SELECT * FROM ${ACTION} WHERE state NOT IN ('resolved', 'abandoned') ORDER BY n`)
      .map(actionRead)
      .filter(({ project }) => eyes.within(project));
    return accept(
      open.flatMap(({ id }) =>
        clocksOf(state, id).flatMap((clock): LiveDeadline[] => {
          const { basis } = clock;
          if (clock.settled !== null || basis.basis === "other_side") return [];
          return isOpen(standsOf(state, clock, dueOf(eyes, basis)))
            ? [{ deadline: clock.id, ask: basis as DueAsk }]
            : [];
        }),
      ),
    );
  };
};

// canon:yref5t — A body's duty to respond is triggered by the team's own request
// canon:8ynaf1 — A deadline in a jurisdiction's profile is a generic obligation, and a records request's clock is one occurrence of the addressed office's obligation
// canon:687gyk — "Received" is defined once: the counterparty's receipt of the team's request
export const requestsSent: typeof C.requestsSent = (actions) => {
  const state = ActionState.of(actions);
  return (ctx, { obligation, from, to, ref }) => {
    const held = obligationOf(state.given.obligations, ctx, obligation, dayNow(state));
    if (!held.ok) return accept([]);
    const { obligor, due } = held.value.fields;
    const kind = (due.basis === "rule" ? kindOfRule(state, due.rule) : null) ?? RECORDS_REQUEST;
    const eyes = new Eyes(state, ctx);
    const rows = state.rows(
      sql`SELECT e.* FROM ${ENTRY} e JOIN ${ACTION} a ON a.action = e.action WHERE a.to_entity = ${obligor} AND a.kind = ${kind} AND e.is_what = 'sent' AND e.taken_at IS NULL AND (${ref} IS NULL OR e.entry = ${ref}) ORDER BY e.at_ms, e.n`,
    );
    const items = rows.map(entryRead).flatMap((entry): TriggerItem[] => {
      if (eyes.action(entry.action) === null) return [];
      // Asking for a fee to be waived, or for another look, starts no duty to answer the request anew.
      if (entry.stage !== null && entry.stage !== "request") return [];
      const receipt = receiptOf(state, entry.id);
      const when = receipt === null ? null : asDateTime(receipt.at);
      const day = when === null ? null : dayIn(state, when);
      if (ref === null && day !== null && (day < from || day > to)) return [];
      return [{ ref: entry.id as Id<string>, when: when as AsJson<DateTime> | null, label: null }];
    });
    return accept(items);
  };
};

// canon:xjcen7 — The team's own confirming letter is not the body's confirmation
export const ownSendingCheck: typeof C.ownSendingCheck = (actions) => {
  const state = ActionState.of(actions);
  return (_ctx, document) =>
    state.row(
      sql`SELECT 1 AS held FROM ${ENTRY} WHERE document = ${document} AND is_what = 'sent' AND taken_at IS NULL LIMIT 1`,
    ) === null
      ? null
      : "team_sending";
};

/** What here rests on documents about to be limited to some projects, by no link of the record: each action whose
 *  correspondence names one, each hold whose notice does, and pressure held as one, where somebody outside them sees
 *  it. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may open it to the team later
export const restingReader = (actions: C.Actions): RestingReader => {
  const state = ActionState.of(actions);
  return (documents, within) => {
    const asked = JSON.stringify(documents);
    const isOutside = (project: string | null): boolean =>
      project === null || !(within as readonly string[]).includes(project);
    const inActions = state
      .rows(
        sql`SELECT * FROM ${ACTION} WHERE action IN (SELECT action FROM ${ENTRY} WHERE document IN (SELECT value FROM json_each(${asked})) UNION SELECT action FROM ${RECEIPT} WHERE document IN (SELECT value FROM json_each(${asked}))) ORDER BY n`,
      )
      .map(actionRead)
      .filter(({ project }) => isOutside(project))
      .map(({ id }) => id as Id<string>);
    const outside = state
      .rows(
        sql`SELECT pressure, bundle FROM ${PRESSURE} WHERE document IN (SELECT value FROM json_each(${asked})) ORDER BY n`,
      )
      .filter((row) => isOutside(row.bundle === null ? null : String(row.bundle)))
      .map((row) => idOf(row.pressure));
    const notices = state
      .rows(
        sql`SELECT hold, bundle FROM ${NOTICE} WHERE document IN (SELECT value FROM json_each(${asked})) ORDER BY n`,
      )
      .filter((row) => {
        const bundle = row.bundle === null ? null : String(row.bundle);
        return isOutside(
          bundle === null ? null : (actionHeld(state, bundle)?.project ?? (actionId(bundle) === null ? bundle : null)),
        );
      })
      .map((row) => idOf(row.hold));
    return [...new Set([...inActions, ...outside, ...notices])];
  };
};
