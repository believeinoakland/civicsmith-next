// Drives a matter to its end as a caller does, with replies written in the test: no AI is asked.

import assert from "node:assert/strict";
import { begin, type Job, type Message, next, outcomeOf, take, takenUp } from "@civicsmith/found-ai-exchange";
import type { Came, Made } from "../contract.ts";

/** Where a message belongs: its list, the place of its job there, and which of that job's messages it is, from 1. */
export type Place = { readonly list: "first" | "second"; readonly place: number; readonly turn: number };
export type Sent = Message & Place;
/** The reply to a message: a text as it stands, any other value as JSON, or `undefined` where the job is left as it is. */
export type Replies = (message: Message, at: Place) => unknown;
/** These in turn, and the last of them as often as it is asked for. */
export const inTurn =
  (...replies: readonly unknown[]): Replies =>
  (_, { turn }) =>
    replies[Math.min(turn, replies.length) - 1];

/** What came of every message, of both lists. After each reply the state is written out and taken up again by its job. */
export function drive<Result>(made: Made<Result>, replies: Replies) {
  assert.ok(made.ok);
  const sent: Sent[] = [];
  const through =
    (list: Place["list"]) =>
    (job: Job, place: number): Came => {
      let state = begin(job);
      let turn = 0;
      for (let message = next(job, state); message !== null; message = next(job, state)) {
        const at = { list, place, turn: ++turn };
        sent.push({ ...message, ...at });
        const reply = replies(message, at);
        if (reply === undefined) break;
        const given = take(job, state, message.id, typeof reply === "string" ? reply : JSON.stringify(reply));
        const kept = takenUp(job, JSON.parse(JSON.stringify(given)));
        assert.ok(kept !== null);
        state = kept;
      }
      return outcomeOf(job, state);
    };
  const first = made.jobs.map(through("first"));
  const second = (made.more(first) ?? []).map(through("second"));
  assert.ok(second.length <= made.mostMore);
  return { sent, first, second, result: made.resultOf(first, second) };
}
/** The one job of a matter that fits one message. */
export function onlyJob<Result>(made: Made<Result>): Job {
  assert.ok(made.ok);
  const [job, ...others] = made.jobs;
  assert.ok(job !== undefined && others.length === 0);
  return job;
}
