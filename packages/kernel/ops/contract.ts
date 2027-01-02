// The contract of `kernel/ops`: how a package declares an act, who is asking, admission and dispatch, and the door.
// Ops imports no package that declares ops: `kernel/credentials` registers the resolver from a credential to a caller,
// and `kernel/authority` the producer of sight, through the seam below; the assistant's own package registers the gate
// every call of the assistant's class passes.

import type { Branded, Id, Instant, JsonValue, Outcome } from "@civicsmith/kernel-grammar";
import type { Actor, Clock, PackageDeclaration, PackageName } from "@civicsmith/kernel-store";
import { declareOp as declareOpImpl, describeOp as describeOpImpl } from "./src/declare.ts";
import {
  call as callImpl,
  dryRun as dryRunImpl,
  needs as needsImpl,
  offered as offeredImpl,
  provideOp as provideOpImpl,
} from "./src/dispatch.ts";
import { parseCountry as parseCountryImpl, serve as serveImpl } from "./src/door.ts";
import {
  admitCaller as admitCallerImpl,
  admitPackageCaller as admitPackageCallerImpl,
  bindOpsPackage as bindOpsPackageImpl,
  createOps as createOpsImpl,
  registerAssistantGate as registerAssistantGateImpl,
  registerClassResolver as registerClassResolverImpl,
  registerPasswordCheck as registerPasswordCheckImpl,
  registerSightProducer as registerSightProducerImpl,
  registerSourceKey as registerSourceKeyImpl,
  registerWriteCount as registerWriteCountImpl,
} from "./src/kernel.ts";
import { onceInCall as onceInCallImpl } from "./src/once.ts";
import { shapes as shapesImpl } from "./src/shapes.ts";
import { joinedOf as joinedOfImpl, sightWithin as sightWithinImpl } from "./src/sight.ts";

// ---- caller classes ----

/** A person's own signed-in session, through the interface. The only class an attested act is delivered by, and the
 *  only one a member acts through: no bearer token in a member's name reaches the ops. What is read for a member who is
 *  away is read in this class too, as that member would read it, and reaches no op (`CallContext`'s `away`). */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export type InterfaceClass = "interface";
/** The assistant: a named non-member with a credential of its own, never a member's token. Reaches only ops that look
 *  or propose. */
// canon:15nf6d — The assistant is a named non-member, and its credential holds no capabilities
// canon:8nygg5 — The assistant never travels on a member's token
export type AssistantClass = "assistant";
/** A caller who presents no credential. */
// canon:y34vs4 — Only an authenticated member's act writes record state
export type StrangerClass = "stranger";
/** The scheduler, calling on its own alarm. */
export type SchedulerClass = "scheduler";
/** The root of trust's bearer token. Admitted only to an op whose class list names it, and never to an attested op.
 *  Its sight is every project. Its acts are recorded as the operator's, and an act addressed to its credential as
 *  unattended. A probe's class is not decided, so no probe resolves to this or any class. */
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
// canon:hsk2aa — The operator's bearer token may still do some custodial acts, recorded as the operator's
// canon:fncg3b — Acts addressed to the operator's credential are recorded as unattended
export type OperatorClass = "operator";

/** The class a caller reaches the ops as. Every op lists the classes it admits. */
// canon:r615w4 — An op declares which classes of caller may call it; the assistant's class reaches only ops that look or propose
export type CallerClass = InterfaceClass | AssistantClass | StrangerClass | SchedulerClass | OperatorClass;

// ---- who is asking, and what they may see ----

/** Every project, as a caller who sees the whole record sees it. */
export type AllProjects = "all";

/** What a caller may see: the projects whose work they see (or every project); the projects they are invited to and
 *  have not joined, which they see only as a skeleton; and whether they administer. `skeleton` shares no project with
 *  `projects`, and is empty when `projects` is every project. `keptAway` holds the projects whose material the caller
 *  may never read whatever else it sees: material limited to several projects, one of them among these, is out of its
 *  sight though it sees another. It is absent where nothing is kept so, shares no project with `projects`, and is
 *  absent when `projects` is every project. `readsOnly` holds those of `projects` in which the caller takes no part: it
 *  reads their work, and they open nothing to it that is limited in confidence to projects. It is absent where there
 *  are none, names no project that `projects` doesn't hold, and is absent when `projects` is every project. A sight
 *  without it says that the caller takes part in all that it sees, so a limit in confidence is judged by `joinedOf`,
 *  and a narrower sight is made by `sightWithin`, which keeps it. Computed once at the start of a call and carried with
 *  it; each scope applies it in its own statements against the project recorded on each bundle. A scope that holds
 *  skeleton material shows only that material for a skeleton project; every other scope treats one as out of sight. A
 *  producer's sight that breaks these promises is a defect: admission throws. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
// canon:220rgy — The authority kernel produces the caller's sight as a value that travels with the call
// canon:hjk254 — The assistant never reads material under a keep-away limit
export type Sight = {
  readonly projects: AllProjects | readonly Id<string>[];
  readonly skeleton: readonly Id<string>[];
  readonly administers: boolean;
  readonly keptAway?: readonly Id<string>[];
  readonly readsOnly?: readonly Id<string>[];
};

/** Takes a sight, and answers the projects in it in which its caller takes part, the only ones that open to it what is
 *  limited in confidence to projects: `projects` without `readsOnly`, and every project where it sees every one. What
 *  is kept away from it (`keptAway`) is not judged here. */
// canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
export const joinedOf: (sight: Sight) => AllProjects | readonly Id<string>[] = joinedOfImpl;

/** Takes a sight and some projects, and answers that sight over those of its projects alone that are named, with no
 *  skeleton and not administering: a project that it only reads is only read still, and what is kept away stays so. Of
 *  a sight of every project it holds the projects named, as given. */
// canon:ckmj2n — The head computes a member's sight at the start of a call, and each scope applies it in its own SQL
export const sightWithin: (sight: Sight, projects: readonly Id<string>[]) => Sight = sightWithinImpl;

/** A run's id, as its credential's owner names it. */
export type RunId = Branded<string, "RunId">;

/** What a run is over: one question, or one project, by its id; or the team's record alone, for a run asked for outside
 *  any question and project, which names no item and sees what a run over a question sees. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type RunSubject =
  { readonly kind: "question" | "project"; readonly item: Id<string> } | { readonly kind: "record" };

/** The run an AI credential is for: its id, and what it is over; and `of`, whose AI works on it: the member's, the
 *  project's or the team's, by whose account serves the step. `of` is absent where whoever resolves the credential
 *  doesn't say, as none does yet. */
export type CallerRun = {
  readonly id: RunId;
  readonly context: RunSubject;
  readonly of?: "member" | "project" | "team";
};

/** Who is asking: the named caller whose act the call is, its class, and the sight it carries. Made only by
 *  `admitCaller`, so a package holding one holds an admitted caller; a package acting for a call passes it on as it is.
 *  An assistant's context names the assistant's own credential as the caller and carries the sight of the one it acts
 *  for, narrowed to its run, never more; `run` is the run its credential is for, `null` for a credential that has none
 *  and for every other class. `browser` is the member's own browser's identification, `null` for every class but the
 *  interface's, and `browserHints` what that browser sent beside it, empty for every other class; `country` is where a
 *  caller with no credential came from, `null` for every class but the stranger's. `away` says that nobody made the
 *  call: the system looks again for the member named, who asked it to, as their standing question does. Such a context
 *  carries that member's own sight, as it stands, and only reads: it reaches no op and is offered none, `kernel/record`
 *  writes nothing under it, and `kernel/work` takes no request. Any other package that keeps, changes or destroys
 *  something for a call must itself refuse one that is `away`, since nothing here can; it has no session, which
 *  whatever takes a member's own act must ask for. What it may ask of a package is a read the package offers as an item
 *  of its contract. A handler acts on the context it was given and no other: under the assistant's class that context
 *  says the gate was passed, so what the handler calls to answer is part of the call already judged. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
// canon:86wenk — An AI credential sees no more than the one it acts for
// canon:ca16ch — The credential that delivers an act decides when the record changes
// canon:2dg6xp — The record states both the signer and the session that delivered an attested act
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export type CallContext = Branded<
  {
    readonly caller: Actor;
    readonly class: CallerClass;
    readonly sight: Sight;
    readonly session: SessionId | null;
    readonly source: CallerSource | null;
    readonly run: CallerRun | null;
    readonly browser: BrowserIdentification | null;
    readonly browserHints: readonly BrowserHint[];
    readonly country: CallerCountry | null;
    readonly away: boolean;
  },
  "CallContext"
>;

/** Where a call came from, as an opaque digest: the door derives it, through `kernel/grammar`'s `sha256`, from the
 *  address the request came from keyed by the secret registered with `registerSourceKey`, so that nobody holding a
 *  source gets the address back by trying every address; ops neither keeps that address nor passes it on. The same
 *  address gives the same source for as long as the key is the same. `null` for a call that came through no door, or
 *  whose request named no address. Carried so that an owner can count a caller's refused attempts without holding its
 *  address. */
export type CallerSource = Branded<string, "CallerSource">;

/** How the member's own browser identifies itself, exactly as the request carried it. The door reads it from the
 *  request, for a call of the interface's class only, so it is never an op's argument and never composed. `null` for a
 *  call that came through no door, or whose request carried none, or carried anything but 1 to 1,000 printable ASCII
 *  characters that are not all spaces. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
// canon:dn5xhj — A search or capture presents as the act of the member behind it, never as a fabricated party
export type BrowserIdentification = Branded<string, "BrowserIdentification">;

/** One of the three headers in which a browser sends, beside its identification, its brand, whether it is a phone's and
 *  its system, exactly as the request carried it. Some browsers send none; one that sends them would not be itself
 *  without them. The door reads them as it reads `BrowserIdentification`, for a call of the interface's class only, and
 *  leaves out one that is not 1 to 1,000 printable ASCII characters that are not all spaces. They are given in the
 *  order of the names here, each once. */
// canon:m3nvka — The member's browser identification is read from the member's own browser, never composed
export type BrowserHint = {
  readonly name: "sec-ch-ua" | "sec-ch-ua-mobile" | "sec-ch-ua-platform";
  readonly value: string;
};

/** The country the platform says a request came from: two capital letters or digits, as it labels it. The door reads it
 *  for a call of the stranger's class only, so that nothing a member does while signed in is ever placed; it is kept
 *  apart from the caller's source, and is proof of nobody. Carried so that an owner can count refused attempts by
 *  country. `null` for a call that came through no door, and where the platform gave no such label or gave its label
 *  for a country it does not know. */
// canon:a48ekq — The security screen: a period, the level in a word, an hour grid, and counts by country
export type CallerCountry = Branded<string, "CallerCountry">;

/** Takes the platform's label for a request's country, and returns it as `CallerCountry` states, or `null`. */
export const parseCountry: (label: unknown) => CallerCountry | null = parseCountryImpl;

/** The signed-in session that delivered a call, as its credential's owner names it; `null` for a caller that acts
 *  through no session (the scheduler, a stranger, the operator's bearer token, an AI credential, a member away).
 *  Carried so that the record can state which session delivered an attested act. */
export type SessionId = Branded<string, "SessionId">;

/** A refusal code another package's contract declares, carried where ops cannot name that contract's codes: an op's
 *  own code at the door, and the resolver's or producer's code when a package, not the composition root, admits a
 *  caller. Branded, so a union with ops' own codes keeps them listed and checked. */
export type ForeignCode = Branded<string, "ForeignCode">;

/** What the class resolver makes of a presented credential: the named caller, its class, and the actor whose sight it
 *  carries (itself for a session, its principal for an assistant's credential), or `null` when it carries no member's
 *  sight, as the operator's bearer token and an AI credential minted for the team do; the session it was delivered
 *  through, or `null` when it came through none; and, for an AI credential, the run it is for. An AI credential whose
 *  run is absent or `null` has none, and a run named for any other class is ignored. `away` names a member for whom
 *  nobody signed in, whose context only reads (`CallContext`): one that names a session too, or another class than the
 *  interface's, is a defect, and admission throws. */
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
// canon:xrdpye — A member's standing question that runs without a member's act only reads
export type ResolvedCaller = {
  readonly caller: Actor;
  readonly class: CallerClass;
  readonly actsFor: Actor | null;
  readonly session: SessionId | null;
  readonly run?: CallerRun | null;
  readonly away?: boolean;
};

/** Takes a credential as presented, from outside (absent when `undefined`), and returns the caller it names, or one of
 *  its owner's refusal codes `R`. A credential is resolved to its own class: a member's credential never resolves to
 *  the assistant's class, nor the assistant's to a member. No credential resolves to the stranger's class, and a
 *  member's own credential resolves only as a signed-in session: no bearer token in a member's name resolves. What
 *  resolves to a member away is no credential of theirs, and nothing a request could carry. */
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export type ClassResolver<R extends string> = (presented: unknown) => Promise<Outcome<ResolvedCaller, R>>;

/** Takes a resolved caller and returns its sight, as the record stands at the start of the call, or one of its owner's
 *  refusal codes `P`. */
export type SightProducer<P extends string> = (caller: ResolvedCaller) => Outcome<Sight, P>;

// ---- the ops kernel ----

declare const sealCodes: unique symbol;

/** The ops kernel: every package's ops, the registered resolver and producer, and the door. `R` and `P` are the
 *  refusal codes of the resolver and the producer it takes, which the composition root, importing both owners'
 *  contracts, names. Held by the composition root alone. */
export type Ops<R extends string, P extends string> = Branded<
  { readonly [sealCodes]: { readonly resolver: R; readonly producer: P } },
  "Ops"
>;

/** Takes the clock receipts are stamped by, and returns an empty ops kernel, which refuses every call until both the
 *  class resolver and the sight producer are registered. */
export const createOps: <R extends string, P extends string>(clock: Clock) => Ops<R, P> = createOpsImpl;

/** A class resolver is already registered. */
export type ResolverRegistered = "resolver_registered";
/** A sight producer is already registered. */
export type ProducerRegistered = "producer_registered";

/** Takes the ops kernel and the resolver from a credential to its caller, and registers it; there is one. */
export const registerClassResolver: <R extends string, P extends string>(
  ops: Ops<R, P>,
  resolver: ClassResolver<R>,
) => Outcome<true, ResolverRegistered> = registerClassResolverImpl;

/** Takes the ops kernel and the producer of sight, and registers it; there is one. */
export const registerSightProducer: <R extends string, P extends string>(
  ops: Ops<R, P>,
  producer: SightProducer<P>,
) => Outcome<true, ProducerRegistered> = registerSightProducerImpl;

/** Judges one call of the assistant's class: takes the call's context and the op as published, and accepts it, or
 *  refuses with one of its owner's codes `G`: the run is not live, the op is not among those its part may use, a bound
 *  is spent. It refuses a run over a project whose project is not in the context's sight, as when its member has left
 *  it, or it is kept from AI, after the run opened; admitted, such a run would go on as one over nothing. It only
 *  judges and writes nothing, since it is also asked what may be offered; what a call spent is counted by its owner
 *  elsewhere. A gate that cannot read what it judges by refuses. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
// canon:4d7cme — A run names its context: a question, a project, or the team's record alone
export type AssistantGate<G extends string> = (ctx: CallContext, op: OpDescription) => Outcome<true, G>;

/** An assistant's gate is already registered. */
export type GateRegistered = "gate_registered";

/** Takes the ops kernel and the assistant's gate, and registers it; there is one. Until it is registered every call of
 *  the assistant's class is refused `assistant_gate_unready`, and nothing is offered to that class. */
// canon:kh3511 — The assistant's fences are admission rules on its caller class, stated once in the kernel
export const registerAssistantGate: <R extends string, P extends string, G extends string>(
  ops: Ops<R, P>,
  gate: AssistantGate<G>,
) => Outcome<true, GateRegistered> = registerAssistantGateImpl;

/** The key of caller sources is already registered. */
export type SourceKeyRegistered = "source_key_registered";
/** The key given is not text of at least 32 characters. */
export type SourceKeyMalformed = "source_key_malformed";

/** Takes the ops kernel and the secret the door digests each request's address under, which the composition root
 *  holds as a binding and keeps the same across restarts, so a caller's source, and the counts kept under it, outlive
 *  them; and registers it; there is one. It is never answered. */
export const registerSourceKey: <R extends string, P extends string>(
  ops: Ops<R, P>,
  key: unknown,
) => Outcome<true, SourceKeyRegistered | SourceKeyMalformed> = registerSourceKeyImpl;

/** The password given is judged: takes the call's context and the password as presented, and accepts it where it is that
 *  of the member whose own session makes the call, or refuses with one of its owner's codes `K`. It answers for the
 *  caller alone and for this once, and counts and pauses wrong ones as its owner states. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export type PasswordCheck<K extends string> = (ctx: CallContext, password: unknown) => Promise<Outcome<true, K>>;

/** A check of passwords is already registered. */
export type PasswordCheckRegistered = "password_check_registered";

/** Takes the ops kernel and the check of a member's own password, which the package that holds passwords gives, and
 *  registers it; there is one. Until it is registered, an act that asks for the password is refused at the door
 *  `admission_unready`. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export const registerPasswordCheck: <R extends string, P extends string, K extends string>(
  ops: Ops<R, P>,
  check: PasswordCheck<K>,
) => Outcome<true, PasswordCheckRegistered> = registerPasswordCheckImpl;

/** A count of writes is already registered. */
export type WriteCountRegistered = "write_count_registered";

/** Takes the ops kernel and what tells whether anything was written in the storage object the calls run in, a number
 *  that has grown wherever something was, or was undone (`kernel/store`'s `writesSoFar`), and registers it; there is
 *  one. Until it is registered nothing is kept for a call (`onceInCall`). */
// canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
export const registerWriteCount: <R extends string, P extends string>(
  ops: Ops<R, P>,
  count: () => number,
) => Outcome<true, WriteCountRegistered> = registerWriteCountImpl;

/** The class resolver or the sight producer is not registered yet, or, at the door, the key of caller sources, or the
 *  check of the password an act asks for; nothing was asked. */
export type AdmissionUnready = "admission_unready";

/** Takes the ops kernel and a credential as presented, and returns the call's context: the resolver names the caller
 *  and its class, then the producer gives its sight. Or refuses, with ops' code or the resolver's or producer's own,
 *  typed. The door and every other entry of the composition root make a context here. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export const admitCaller: <R extends string, P extends string>(
  ops: Ops<R, P>,
  presented: unknown,
) => Promise<Outcome<CallContext, AdmissionUnready | R | P>> = admitCallerImpl;

/** Takes a package's hold and a credential that package holds, as presented, and returns the call's context by the same
 *  resolver and producer as `admitCaller`, or refuses with ops' code or theirs, carried as foreign codes since a
 *  package does not import their owners. The scheduler makes its context here from its own credential, calling on its
 *  own alarm; and the package that asks a member's question again while they are away makes the member's here, each
 *  time it asks. A context is made nowhere else. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export const admitPackageCaller: (
  pkg: PackageOps,
  presented: unknown,
) => Promise<Outcome<CallContext, AdmissionUnready | ForeignCode>> = admitPackageCallerImpl;

// ---- declaring an op ----

/** An op's name: lower-case words of `[a-z0-9]` joined by underscores, unique among every package's ops. */
export type OpName = Branded<string, "OpName">;

/** The op only reads; it changes nothing. */
export type LookNature = "look";
/** The op receives a proposal, held apart from the record until a member acts. */
// canon:fz5105 — Nothing the assistant sends becomes record state until a member acts
export type ProposeNature = "propose";
/** The op is an act a caller authors: it changes the record. */
// canon:rq7hww — Act
export type AuthoredNature = "authored";

/** What an op does: looks, proposes or is authored. */
export type Nature = LookNature | ProposeNature | AuthoredNature;

/** The rungs, from lightest to heaviest. */
// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
export type Rung = "reversible" | "reasoned" | "terminal" | "attested" | "irreversible";

/** The act is the way a decided act lands, not a decision a member makes. */
export type MachineryGround = "machinery";
/** The act changes who can write, such as adding a member or minting a credential. */
export type WhoMayActGround = "who_may_act";
/** The act changes only the caller's own settings, such as a muted feed. */
export type OwnSettingsGround = "own_settings";
/** The act records what was observed. */
export type ObservationGround = "observation";

/** The grounds on which an act that changes the record carries no rung. There is no other ground: an act whose rung is
 *  not yet assigned states none, and is declared as reasoned. */
// canon:bw2r6f — An act whose rung is not yet assigned is treated as reasoned
// canon:fxwaxk — An act with no rung states one of four grounds: machinery, who may act, your own settings, or an observation
export type Ground = MachineryGround | WhoMayActGround | OwnSettingsGround | ObservationGround;

/** An authored op's rung, or the ground on which it has none. */
// canon:15d877 — Every act that changes the record carries a rung, or states the ground on which it has none
export type RungOrGround = { readonly rung: Rung } | { readonly rung: null; readonly ground: Ground };

/** What an authored op weighs, as the system publishes it: its rung or ground; whether it can never be undone,
 *  whatever its rung; and whether its effect cannot be taken back outside the record. */
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
// canon:jzwjqt — An act that can never be undone shows the Irreversible weight, and opens the full dialog where it is not a publication
// canon:1952m5 — An act whose effect cannot be taken back outside the record opens the full dialog, whatever its rung
export type Weight = RungOrGround & { readonly neverUndone: boolean; readonly effectOutside: boolean };

/** The op acts on one object, or on nothing in particular. */
export type OneTarget = "one";
/** How an act applies to a set: all or nothing; proceed and report; or item by item. */
// canon:61z1nq — Application mode
export type ApplicationMode = "all_or_nothing" | "proceed_and_report" | "item_by_item";

/** What an op applies to: one target, or a set in an application mode. */
// canon:my39fm — A member can tell, before acting, which application mode an act has
// canon:kp10sn — Bulk is the same act scoped to a selection
export type Applies = OneTarget | ApplicationMode;

/** The modes whose answer is given item by item. */
export type ItemModes = "proceed_and_report" | "item_by_item";

/** One item's outcome in a set act's answer. A set act answering in proceed-and-report or item-by-item mode gives one
 *  for every item of the set it was given. Each reaches the caller as its item and its value, or its code and why it is
 *  refused (`RefusedWhy`), and nothing else; an answer not of this shape is a defect, and the call throws. */
// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
export type ItemOutcome<T extends JsonValue, C extends string> = {
  readonly item: Id<string>;
  readonly outcome: Outcome<T, C, RefusedWhy>;
};

/** The answer an op's handler gives for each mode: any JSON value, or, item by item, one outcome per item. */
export type AnswerFor<M extends Applies> = M extends ItemModes ? readonly ItemOutcome<JsonValue, string>[] : JsonValue;

/** The kind of object an op acts on: lower-case words of `[a-z0-9]` joined by underscores, a name its owner declares.
 *  Ops whose kinds match are published together for an object of that kind. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export type TargetKind = Branded<string, "TargetKind">;

/** An object a caller asks what acts on it need: its kind and its id. */
export type Target = { readonly kind: TargetKind; readonly id: Id<string> };

/** The shape of one argument, or of all of them, as data a model is told: a subset of JSON Schema. A `description` says
 *  what the value is, in plain English, to the model; no member reads it. Of one that may be `null` (`orNull` of
 *  `shapes`) it stands once, on the choice, and the shape within has none, though its type here asks for one. */
export type ArgumentShape =
  | { readonly type: "string"; readonly description: string; readonly enum?: readonly string[] }
  | {
      readonly type: "integer" | "number";
      readonly description: string;
      readonly minimum?: number;
      readonly maximum?: number;
    }
  | { readonly type: "boolean"; readonly description: string }
  | { readonly type: "null" }
  | {
      readonly type: "array";
      readonly description: string;
      readonly items: ArgumentShape;
      readonly minItems?: number;
      readonly maxItems?: number;
    }
  | RecordShape
  | { readonly type: "object"; readonly description: string }
  | { readonly anyOf: readonly ArgumentShape[]; readonly description: string };

/** The shape of an object: its fields, those that must be given, and that it takes no other. */
export type RecordShape = {
  readonly type: "object";
  readonly description: string;
  readonly properties: Readonly<Record<string, ArgumentShape>>;
  readonly required: readonly string[];
  readonly additionalProperties: false;
};

/** The least and most a number may be, or a list may hold. */
export type Bounds = { readonly least?: number; readonly most?: number };

/** Makers of argument shapes, each taking what the value is in plain English: `text`; `word`, one of a closed list;
 *  `whole` and `number`, within bounds; `flag`, true or false; `list`, of one shape, within bounds; `record`, an object
 *  whose fields must all be given; `json`, an object whose form only its description states, such as one an earlier
 *  read answered and that is given back unchanged; `either`, one of several shapes; and `orNull`, a shape or `null`. */
export const shapes: {
  readonly text: (description: string) => ArgumentShape;
  readonly word: (description: string, words: readonly string[]) => ArgumentShape;
  readonly whole: (description: string, bounds?: Bounds) => ArgumentShape;
  readonly number: (description: string, bounds?: Bounds) => ArgumentShape;
  readonly flag: (description: string) => ArgumentShape;
  readonly list: (description: string, items: ArgumentShape, bounds?: Bounds) => ArgumentShape;
  readonly record: (description: string, fields: Readonly<Record<string, ArgumentShape>>) => RecordShape;
  readonly json: (description: string) => ArgumentShape;
  readonly either: (description: string, options: readonly ArgumentShape[]) => ArgumentShape;
  readonly orNull: (shape: ArgumentShape) => ArgumentShape;
} = shapesImpl;

/** What an op tells a model: its purpose, in plain English, and the shape of its arguments as its parser takes them.
 *  It instructs nothing and is no fence. */
// canon:4j877t — Every capability is an op, and the interface and the assistant are two clients of the same ops
export type ModelUse = { readonly purpose: string; readonly args: RecordShape };

/** Whether an act asks for the password of the member whose session makes the call: always, never, or by its arguments,
 *  as one that lets somebody in and also shuts them out does. The door asks it, once for each call and before the act
 *  runs; no handler sees it. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
export type AsksPassword = "always" | "by_arguments" | "never";

/** What a declaration states, whatever its nature: its owner and name; the classes it admits; what it applies to;
 *  the kind of object it acts on, or `null` when it acts on no object; whether it has a dry run; the parser its
 *  arguments enter by, from outside, giving their type or one of the op's own codes; and, for an op that admits the
 *  assistant's class, what it tells a model. */
type SpecBase<A, C extends string, M extends Applies> = {
  readonly owner: PackageName;
  readonly name: string;
  readonly classes: readonly CallerClass[];
  readonly applies: M;
  readonly target: string | null;
  readonly dryRun: boolean;
  readonly parse: (input: unknown) => Outcome<A, C>;
  readonly model?: ModelUse | undefined;
};

/** A declaration of an op of nature `N`: an authored op also states its weight, and `asksPassword`: `true` where the act
 *  changes who administers the team, gives someone access, destroys something for good, releases a policy, publishes or
 *  connects an AI account, or, where only some of its arguments do so, which. An act that can never be undone, by its
 *  weight's `neverUndone` or its rung, always states it, `false` where it does none of these: left out, the declaration
 *  throws. Any other act that leaves it out asks for none. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
// canon:7gsw18 — Connect an AI
// canon:t6q5xx — Friction is as low as it can be, and rises with the rung
export type OpSpec<A, C extends string, N extends Nature, M extends Applies> = SpecBase<A, C, M> &
  (N extends AuthoredNature
    ? {
        readonly nature: N;
        readonly weight: Weight;
        readonly asksPassword?: boolean | ((args: A) => boolean) | undefined;
      }
    : { readonly nature: N });

/** An op as every client and package reads it: what its declaration states, short of its parser. `model` is what it
 *  tells a model, `null` for an op that states none; an op that admits the assistant's class always states it. An
 *  `asksPassword` of `never` is every look's and proposal's. */
export type OpDescription = {
  readonly name: OpName;
  readonly owner: PackageName;
  readonly classes: readonly CallerClass[];
  readonly nature: Nature;
  readonly weight: Weight | null;
  readonly asksPassword: AsksPassword;
  readonly applies: Applies;
  readonly target: TargetKind | null;
  readonly dryRun: boolean;
  readonly model: ModelUse | null;
};

declare const opTypes: unique symbol;

/** An op's handle: its declaration, and the types of its arguments, its answer, its refusal codes and its nature. A
 *  package calls another's op only by holding this handle, which the owner declares as an item of its contract. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type Op<A, T extends JsonValue, C extends string, N extends Nature> = Branded<
  {
    readonly description: OpDescription;
    readonly [opTypes]: { readonly args: A; readonly answer: T; readonly codes: C; readonly nature: N };
  },
  "Op"
>;

/** The name is not lower-case words of `[a-z0-9]` joined by underscores. */
export type OpNameMalformed = "op_name_malformed";
/** The kind of object the op acts on is not lower-case words of `[a-z0-9]` joined by underscores. */
export type TargetKindMalformed = "target_kind_malformed";
/** The op admits no class. */
export type ClassesEmpty = "classes_empty";
/** The op admits the assistant's class and is authored: the assistant holds no op that accepts. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export type AssistantCannotAuthor = "assistant_cannot_author";
/** The op's rung is attested and it admits a class other than the interface's. */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
export type AttestedNeedsSession = "attested_needs_session";

/** Takes a declaration and returns the op's handle, or refuses a declaration that breaks a fence; an authored op
 *  declared without its weight, or an op that admits the assistant's class without a purpose and the shape of its
 *  arguments, is a defect and throws. Pure: it registers nothing. A package declares each op once, in its contract;
 *  `provideOp` registers its handler at startup. An op whose class list names the stranger's or the scheduler's class
 *  takes no value from that caller that becomes record state: what such a caller sends is material held apart until a
 *  member acts. An op invoked from outside without a member's session, as on a scheduled trigger, is a constrained
 *  endpoint: it takes only a selector checked against the record, and is idempotent, so a replay or a race converges to
 *  the same state. Ops cannot see what a handler writes; the owner's tests hold it to this. */
// canon:y34vs4 — Only an authenticated member's act writes record state
// canon:qsmmrd — A constrained endpoint takes only a selector, and is idempotent
export const declareOp: <A, M extends Applies, T extends AnswerFor<M>, C extends string, N extends Nature>(
  spec: OpSpec<A, C, N, M>,
) => Outcome<
  Op<A, T, C, N>,
  OpNameMalformed | TargetKindMalformed | ClassesEmpty | AssistantCannotAuthor | AttestedNeedsSession
> = declareOpImpl;

/** Takes an op's handle and returns its description. */
export const describeOp: <A, T extends JsonValue, C extends string, N extends Nature>(
  op: Op<A, T, C, N>,
) => OpDescription = describeOpImpl;

// ---- binding a package and providing its ops ----

/** A package's hold on the ops kernel: it provides that package's own ops, and calls the ops of the packages it
 *  depends on and no others. Held by that package alone. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type PackageOps = Branded<object, "PackageOps">;

/** A package of that name is already bound. */
export type PackageBound = "package_bound";

/** Takes the ops kernel and the package's declaration, the same value the store binds (`bindPackage`), and returns the
 *  package's hold, or refuses. The ops are dispatched to the declaration's scope, and the package may call the ops of
 *  the packages it names as dependencies and no others. Called once per package by the composition root, at startup;
 *  once a caller has been admitted, a binding is a defect and throws. */
// canon:rzqj80 — Every use of another package names an item of its contract
export const bindOpsPackage: <R extends string, P extends string>(
  ops: Ops<R, P>,
  declaration: PackageDeclaration,
) => Outcome<PackageOps, PackageBound> = bindOpsPackageImpl;

/** What a cited passage lies outside, as the judge of its bounds refused it: its code; and, where it has them, which
 *  field of the place cited, the value given and the figure it is past (`null` where there is none, as for a sheet the
 *  document does not have). `found/passages`' refusals have this shape, and may be given as they are: what else they
 *  hold is left behind. */
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export type OutsideBound = {
  readonly code: string;
  readonly field?: string;
  readonly value?: string | number;
  readonly figure?: number | null;
};

/** One thing a refusal tells beyond its code, so that whoever reads it learns what was wrong: its `name`, one or more
 *  lower-case words of `[a-z0-9]` joined by underscores, such as `size`, `bound`, `field` or `role`; and either its
 *  `value`, a text as it stands, a finite number, or `null` for a thing there is none of; or its `code`, which is bound
 *  to words at the edge, as no value is: runs of `[A-Za-z0-9]` joined by hyphens, underscores, points or strokes, never
 *  prose. `owner` is the package whose code it is, stated wherever that is not the op's owner, since two packages may
 *  mean different things by one code. The name says what the thing is, not which op refuses, so that it reads alike
 *  everywhere. A fact of any other form, or with both a value and a code, is a defect of the op's, and the call throws.
 *
 *  Every fact reaches the caller whole, however many or long, so an op tells what helps the reader and no more: of a text
 *  over its limit its size, never the text. It tells only what the caller may know. A thing hidden from the caller is
 *  never told or hinted at: not by its name, by a count or a size that includes it, or by a fact that is told only where
 *  nothing is hidden. What the op does not know it leaves out. */
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusalFact =
  | {
      readonly name: string;
      readonly value: string | number | null;
      readonly code?: never;
      readonly owner?: never;
    }
  | { readonly name: string; readonly code: string; readonly owner?: PackageName; readonly value?: never };

/** Why an item is refused, beyond its code: `heldFor`, the code for which a document the caller may see is held out of
 *  use, as `kernel/record` answers it, or cannot be cited now, as `kernel/passages` does; `outside`, the bound a cited
 *  passage lies outside; `browser`, the code for what is wrong with the team's own browser, as `intake/fetch` answers it
 *  (`BrowserFault`), where that is why nothing was carried; `askAgain`, the instant from which the same may be asked
 *  again, where the op knows one, which promises no answer then; and `facts`, whatever else the op tells of it, each by
 *  its name and in the order given (`RefusalFact`), such as a table's size and the bound it is
 *  over, or the field that is blank. The first two are of the one document `items` names; an op whose refusal names
 *  several states neither. The others are of the call, whatever it names, or, in one item's outcome, of that item; an op
 *  states them only where the caller may know them. What one of the other fields says is not told again as a fact. An
 *  op's parser refuses by its code alone, so a refusal that tells anything more is its handler's. */
// canon:b1pq6n — A threat found, or no verdict, leaves the bytes held as evidence and out of use
// canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
export type RefusedWhy = {
  readonly heldFor?: string;
  readonly outside?: OutsideBound;
  readonly browser?: string;
  readonly askAgain?: Instant;
  readonly facts?: readonly RefusalFact[];
};

/** A refusal's detail: the items of the set it was given that the refusal concerns, named so none is left unsaid, and
 *  why, what is told by name in `facts` included. Whatever else a handler's refusal carries goes no further, so an op
 *  whose contract promises that its refusal names or carries something gives it in one of these fields. */
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
export type OffendingItems = { readonly items?: readonly Id<string>[] } & RefusedWhy;

/** Runs an op: takes the call's context and the arguments, and returns the op's answer or one of its own codes. Writes
 *  only through the owning package's own handles. An op with a target runs its standing check first, and refuses with
 *  the first refusal it finds. */
export type Handler<A, T extends JsonValue, C extends string> = (
  ctx: CallContext,
  args: A,
) => Promise<Outcome<T, C, OffendingItems>>;

/** One refusal a preview foresees: the op's own code, the items of the set it would refuse, named, and why. */
// canon:bva8mf — A refusal is shown in the system's own words, naming the offending items, and nothing is written
export type WouldRefuse<C extends string> = { readonly code: C } & OffendingItems;

/** Previews an op: takes the call's context and the arguments, performs the op's real checks against the record as it
 *  stands, writes nothing, and returns the refusals the op would meet, in the order it would meet them, each naming
 *  the items it concerns; none when it would be accepted. An op with a target runs its standing check first, so its
 *  refusals come first. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
// canon:33xz5s — Every act has four beats: choose, see what it will refuse, author the reason, get a receipt
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
export type DryRun<A, C extends string> = (ctx: CallContext, args: A) => Promise<readonly WouldRefuse<C>[]>;

/** An op's standing check: takes the call's context and the id of an object of the op's target kind, performs the
 *  op's checks that turn only on the caller and the object as it stands, writes nothing, and returns the refusals they
 *  find, in the order the op would meet them; none when they pass. Checks that turn on the arguments are not in it.
 *  The handler, the dry run and `needs` run the same check, so the three cannot disagree. Ops cannot see what a
 *  handler runs; the owner's tests hold it to this. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:v00sb1 — A pre-flight that is a good guess is worse than none
export type StandingCheck<C extends string> = (
  ctx: CallContext,
  target: Id<string>,
) => Promise<readonly WouldRefuse<C>[]>;

/** The op is another package's. */
export type OpNotOwned = "op_not_owned";
/** Another op already registered holds the name; the detail names its owner. */
export type OpNameTaken = "op_name_taken";
/** A dry run was given for an op declared without one, or none for an op declared with one. */
export type DryRunMismatch = "dry_run_mismatch";
/** A standing check was given for an op declared with no target, or none for an op declared with one. */
export type StandingCheckMismatch = "standing_check_mismatch";

/** Takes a package's hold, one of its own ops, the op's handler, its dry run (or `null`) and its standing check (or
 *  `null`), and registers them, or refuses. Called once per op at startup, before the first call; once a caller has
 *  been admitted, a provision is a defect and throws. */
export const provideOp: <A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  op: Op<A, T, C, N>,
  handler: Handler<A, T, C>,
  dryRun: DryRun<A, C> | null,
  standing: StandingCheck<C> | null,
) => Outcome<
  true,
  OpNotOwned | OpNameTaken | DryRunMismatch | StandingCheckMismatch,
  { readonly heldBy?: PackageName }
> = provideOpImpl;

// ---- admission and dispatch ----

/** What an authored op answers: what it wrote, who wrote it and when. */
// canon:ne7r9a — The receipt says what was written, by whom and when; a preview writes nothing
export type Receipt<T extends JsonValue> = { readonly written: T; readonly by: Actor; readonly at: Instant };

/** What an op of nature `N` answers: an authored op's receipt, or a look's or a proposal's value. */
export type Answer<T extends JsonValue, N extends Nature> = N extends AuthoredNature ? Receipt<T> : T;

/** The op's owner is not a package the calling package declared it depends on. */
// canon:rzqj80 — Every use of another package names an item of its contract
export type NotADependency = "not_a_dependency";
/** No handler is registered for the op. */
export type OpUnprovided = "op_unprovided";
/** The caller is the assistant and the op is authored. */
// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
export type AssistantFenced = "assistant_fenced";
/** The op is attested and the caller is not a person's own signed-in session; or the call was made for a member who is
 *  away, which reaches no op. */
// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:ync1qf — No bearer token in a member's name reaches the ops; a member acts through their own signed-in session
export type SessionRequired = "session_required";
/** The op does not admit the caller's class; the detail names the class. */
export type ClassRefused = "class_refused";
/** The act asks for the member's password again, and none was given: nothing was judged, counted or done. */
// canon:0ww3af — Changing administrators, giving someone access, destroying something for good, releasing a policy and publishing ask for the member's password again
export type PasswordRequired = "password_required";

/** The caller is the assistant and no gate is registered to judge its call. */
export type AssistantGateUnready = "assistant_gate_unready";
/** The caller is the assistant and its gate refused the call; the detail carries the gate's own code. */
// canon:7rnmsg — Every AI call passes the assistant's one seam, and every read it makes goes through its caller class's ops
export type AssistantGateRefused = "assistant_gate_refused";

/** A refusal's detail at admission: the class refused, named, so a refusal of the operator's class says so; and the
 *  code of the assistant's gate, where the gate refused. */
// canon:ecaq42 — No operator bearer token delivers an authored act
export type RefusedClass = { readonly refusedClass?: CallerClass; readonly gateCode?: ForeignCode };

/** What admission refuses with, before an op runs. */
export type AdmissionCode =
  | OpUnprovided
  | AssistantFenced
  | SessionRequired
  | ClassRefused
  | AssistantGateUnready
  | AssistantGateRefused
  | PasswordRequired;

/** Takes the calling package's hold, the call's context, an op of a package it depends on and the arguments; admits
 *  the context's class to the op, the fences first, then runs the op's handler in its owner's scope; and returns the
 *  answer, an authored op's with its receipt stamped by the context's caller and the clock, or a refusal. Nothing runs
 *  when admission refuses. The door and a package's call reach the same ops through the same admission. A call of the
 *  assistant's class is judged by its gate last, once for the op called: what that op's own handler, dry run or
 *  standing check calls under the context it was given is part of the same call, and is not judged again. The password
 *  is asked once for a request too, at the door: an act that asks for it, called to answer a request that gave none, is
 *  refused `password_required`. Of a context that came through no door, made by `admitCaller`, none is asked. An act
 *  whose handler calls such a one therefore says itself that it asks (`asksPassword`). */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export const call: <A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
) => Promise<Outcome<Answer<T, N>, C | NotADependency | AdmissionCode, OffendingItems & RefusedClass>> = callImpl;

/** The op has no dry run. */
export type DryRunAbsent = "dry_run_absent";

/** Takes the calling package's hold, the call's context, an op of a package it depends on and the arguments; admits the
 *  context's class as `call` does; and returns the refusals the op would meet, in order, each naming its items and why,
 *  having written nothing. */
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
export const dryRun: <A, T extends JsonValue, C extends string, N extends Nature>(
  pkg: PackageOps,
  ctx: CallContext,
  op: Op<A, T, C, N>,
  args: A,
) => Promise<Outcome<readonly WouldRefuse<C>[], NotADependency | AdmissionCode | DryRunAbsent, RefusedClass>> =
  dryRunImpl;

/** Takes the ops kernel and a call's context, and returns every op the context's class would be admitted to, with
 *  what each publishes: its nature, its weight, what it applies to, the kind of object it acts on and whether it has a
 *  dry run, and what it tells a model. An op the class, or for the assistant its gate, would refuse is not listed. */
// canon:74nses — An act the caller's class would be refused is not offered to that class
// canon:2044b9 — A rung is read off what the system enforces, and the system assigns and publishes it
export const offered: <R extends string, P extends string>(
  ops: Ops<R, P>,
  ctx: CallContext,
) => readonly OpDescription[] = offeredImpl;

/** One act published for an object: the op as published, and the refusals its standing check finds for the caller on
 *  the object as it stands, in the order the op would meet them; none where it would be accepted. The codes are the
 *  op's own, carried as foreign codes since the list spans owners. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
export type ActNeeds = { readonly op: OpDescription; readonly refusals: readonly WouldRefuse<ForeignCode>[] };

/** Takes the calling package's hold, the call's context and an object, and returns, for each provided op of the
 *  packages it depends on that acts on the object's kind and that the context's class, and for the assistant its gate,
 *  would admit, what the act needs: its standing check's refusals for this caller on the object as it stands. A refusal
 *  that turns on arguments is not foreseen here; the op's dry run answers it once they are given. Writes nothing. */
// canon:d4my3b — What an act needs is published as the refusals its own checks find on the object as it stands
// canon:0j14dc — What an act needs is published for who is asking and the object as it stands
// canon:26aehp — The system publishes what each act needs; where a refusal turns on unseen state, the act has a dry run
// canon:74nses — An act the caller's class would be refused is not offered to that class
export const needs: (pkg: PackageOps, ctx: CallContext, target: Target) => Promise<readonly ActNeeds[]> = needsImpl;

// ---- what is worked out once in a call ----

/** Takes a package's hold, the context of the call being answered, a key of that package's own, and work that answers at
 *  once; and returns what the work answers: the same answer again, without the work, for the same package, call and key,
 *  while nothing was written since by anybody, in an open transaction either. It only spares work: a package gets the
 *  same answer with it as without it, and may never rely on one being kept.
 *
 *  An answer belongs to the call it was worked out in, a call being one admission of its caller: no other call finds it,
 *  the same member's included, nor another package. It goes with the call's context, and once the door has answered a
 *  request nothing is kept under that request's any more. What an op's handler calls under the context it was given is
 *  the same call. With `null`, and under the scheduler's class, whose one context many runs share, the work is done each
 *  time. Work that throws keeps nothing.
 *
 *  The key names all that the answer turns on beside the record: what was asked, and in whose sight. What is so, what
 *  this call may see and what another member would see are different answers, and under one key the first would be given
 *  for the second, which nothing here can tell. So the work reads the record and what its key names; what turns on the
 *  time of day, on chance or on anything else that changes without a write is not worked out here, which nothing here can
 *  see either.
 *
 *  The answer is plain data: a text, a number, a bigint, a flag, `null` or `undefined`, or a list or a record of such,
 *  however deep. It is frozen, whether or not it is kept. Anything else in it (a promise, a function, a `Map`, bytes, a
 *  handle, a value worked out as it is read), and work that writes, is a defect and throws. For all calls together at
 *  most about 8 MiB is kept: past that all of it is let go and keeping begins anew, and an answer larger than that alone
 *  is not kept. */
// canon:jc5qp7 — What a call has worked out is kept for that call, and worked out anew only after a write
// canon:kr2j97 — Code is safe for Workers: no state between requests, no lost promises, clock and randomness passed in
export const onceInCall: <T>(pkg: PackageOps, within: CallContext | null, key: string, work: () => T) => T =
  onceInCallImpl;

// ---- the door ----

/** A request as the door receives it, every part from outside: the op's name, its arguments, the credential presented,
 *  whether a dry run is asked, the object whose acts' needs are asked (`undefined` for a call; when given, the op, its
 *  arguments and the dry-run flag are `undefined`), the member's own password, where the act asks for it (absent when none
 *  is given; read for nothing else, and handed to no op), the address the request came from, as the platform reports it to
 *  the composition root (absent when it reports none), the browser identification the request itself carried (absent
 *  when it carried none), the headers it carried that `BrowserHint` names, as an object by those names (absent when it
 *  carried none), and the platform's label for the country it came from (absent when it gives none). The address is
 *  read only to derive the call's `CallerSource`, and a value that is not non-empty text gives none; the identification
 *  and its hints are read only for a call of the interface's class, as `BrowserIdentification` and `BrowserHint` state,
 *  and the country only for one of the stranger's, as `CallerCountry` does. None of them refuses a request. */
export type DoorRequest = {
  readonly op: unknown;
  readonly args: unknown;
  readonly credential: unknown;
  readonly dryRun: unknown;
  readonly target: unknown;
  readonly password?: unknown;
  readonly source?: unknown;
  readonly browser?: unknown;
  readonly browserHints?: unknown;
  readonly country?: unknown;
};

/** The request's op name, dry-run flag or object is not of its type, or it asks both a call and an object's needs. */
export type DoorMalformed = "door_malformed";
/** No op of that name is registered. */
export type OpUnknown = "op_unknown";

/** What the door answers: the op's answer (a receipt, a value or a dry run's foreseen refusals), or an object's acts
 *  and what each needs, as JSON; or a refusal carrying a code of ops', of the resolver's (`R`) or the producer's (`P`),
 *  or of the op's own contract or the check of passwords (foreign, as the op is found by name), with the offending items and why where the op
 *  says them and the class where admission refused it. One shape serves every op. */
export type DoorAnswer<R extends string, P extends string> = Outcome<
  JsonValue,
  DoorMalformed | OpUnknown | AdmissionUnready | R | P | AdmissionCode | DryRunAbsent | ForeignCode,
  OffendingItems & RefusedClass
>;

/** Takes the ops kernel and a request; refuses a malformed one before its credential is read, and any while no key of
 *  caller sources is registered; makes the call's context from its credential (`admitCaller`), carrying the source
 *  derived from the request's address under that key; then either finds the op by name, admits the context's class to
 *  it as `call` does, the assistant's gate included, parses the arguments by the op's parser (after admission, so a
 *  caller the op refuses learns nothing of them), has the password judged and runs it as `call` (or `dryRun`) does, or,
 *  for an object, answers what `needs` answers over every package's ops, refusing the assistant while no gate is
 *  registered; and returns the answer. The password is judged only of an act that asks for it, called by a member's own
 *  session, no other class having one, and not of a dry run, which writes nothing. The interface and the assistant reach the ops only through here, by the same path. */
// canon:m167ak — Every call starts at the head, and carries the head's answer on to the scope that owns the data
export const serve: <R extends string, P extends string>(
  ops: Ops<R, P>,
  request: DoorRequest,
) => Promise<DoorAnswer<R, P>> = serveImpl;
