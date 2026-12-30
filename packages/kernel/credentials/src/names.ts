// The names machine callers act under. Each holds a character no handle holds, so no member can be taken for a
// machine, nor a machine for a member, wherever the record names an actor.
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Actor, parseActor } from "@civicsmith/kernel-store";
import type { AiCredentialId } from "../contract.ts";

function named(name: string): Actor {
  const actor = parseActor(name);
  if (!actor.ok) throw new TypeError(`credentials: the name ${name} is no actor`);
  return actor.value;
}

// An act a machine credential delivers is recorded under its class's name, never as a person.
// canon:pnz6j9 — An act delivered by a machine credential is recorded as the credential's class
export const STRANGER: Actor = named("class:stranger");
export const SCHEDULER: Actor = named("class:scheduler");
export const OPERATOR: Actor = named("class:operator");

/** Who writes what no caller decided: credentials itself, ending what a deactivation ended. */
// canon:mva30j — A write names its author: the deciding member, or the mechanical writer
export const CREDENTIALS: Actor = named("package:credentials");

const AI_PREFIX = "ai:";

/** The name an AI credential acts under: the credential itself. */
// canon:b9vgvb — Minting a credential for the assistant is a member's act, never an AI's
export const aiCaller = (credential: string): Actor => named(`${AI_PREFIX}${credential}`);

/** The AI credential that acts under a name, or `null` where the name is a member's or another machine's. */
export const aiCredentialNamed = (caller: string): AiCredentialId | null =>
  caller.startsWith(AI_PREFIX) ? (caller.slice(AI_PREFIX.length) as AiCredentialId) : null;

/** The AI credential a call's context was resolved from, or `null` when it was resolved from none. */
export const aiCredentialOf = (ctx: CallContext): AiCredentialId | null =>
  ctx.class === "assistant" ? aiCredentialNamed(ctx.caller) : null;
