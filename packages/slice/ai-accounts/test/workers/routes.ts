// Stand-ins for the two programs that keep a subscription's sign-in: providers' own programs, and the keyholder. Each
// keeps what its contract says and answers its codes; a case changes what the provider does. Neither has a provider
// behind it, and no token of any is made.
import type { ConnectionName, Keyholder, Receipt } from "@civicsmith/fleet-keyholder";
import { type Holder, type ProviderPrograms, programCatalog, type SignInId } from "@civicsmith/fleet-provider-programs";

/** What stands for a secret no table, answer or log may hold in the clear. */
export const PLANTED = "sk-planted-0123456789";

type Clock = { readonly now: () => number };
const MINUTE = 60_000;
const iso = (ms: number): string => new Date(ms).toISOString();
const neverAsked = (): never => {
  throw new Error("this package asks no provider for an answer");
};

const giveForm = (name: string) => ({
  action: "https://keyholder.example.org/give",
  ticket: `ticket of ${name}`,
  ticketField: "ticket",
  givenField: "given",
});

type FinishCode = Extract<Awaited<ReturnType<ProviderPrograms["finishSignIn"]>>, { readonly ok: false }>;
type OpenCode = Extract<Awaited<ReturnType<ProviderPrograms["openSignIn"]>>, { readonly ok: false }>;
type OpenKeyCode = Extract<Awaited<ReturnType<ProviderPrograms["openKey"]>>, { readonly ok: false }>;
type OutCode = Extract<Awaited<ReturnType<ProviderPrograms["signOut"]>>, { readonly ok: false }>;

export function fakePrograms(clock: Clock) {
  const signIns = new Map<string, { member: string; holder: string; program: string; waits: boolean; isIn: boolean }>();
  const does = {
    opens: null as OpenCode | null,
    opensKey: null as OpenKeyCode | null,
    finishes: null as FinishCode | null,
    signsOut: null as OutCode | null,
    /** Whether the program's own sign-out ends well. */
    saysOut: true,
    codeToType: null as string | null,
    /** Done while a sign-in is being ended. */
    meanwhile: async () => {},
  };
  const endsByCode = (program: string) =>
    programCatalog.find((one) => one.program === program)?.signInEnds === "code-pasted";
  let made = 0;
  const of = (ref: { readonly signIn: string; readonly member: string; readonly holder: string }) => {
    const held = signIns.get(ref.signIn);
    return held?.member === ref.member && held.holder === ref.holder ? held : undefined;
  };
  const client: ProviderPrograms = {
    version: async () => ({ ok: false, code: "worker-absent" }),
    openSignIn: async ({ program, member }) => {
      if (does.opens !== null) return does.opens;
      made += 1;
      const [signIn, holder] = [`sign-in-${made}`.padEnd(22, "0"), `${PLANTED}-holder-${made}`.padEnd(43, "0")];
      const waits = endsByCode(program);
      signIns.set(signIn, { member, holder, program, waits, isIn: false });
      return {
        ok: true,
        signIn: signIn as SignInId,
        holder: holder as Holder,
        page: "https://north.example.com/sign-in",
        codeToType: does.codeToType,
        give: waits ? giveForm(signIn) : null,
        lapses: iso(clock.now() + 10 * MINUTE),
      };
    },
    openKey: async ({ program, member }) => {
      if (does.opensKey !== null) return does.opensKey;
      made += 1;
      const [signIn, holder] = [`key-${made}`.padEnd(22, "0"), `${PLANTED}-holder-${made}`.padEnd(43, "0")];
      signIns.set(signIn, { member, holder, program, waits: true, isIn: false });
      return {
        ok: true,
        signIn: signIn as SignInId,
        holder: holder as Holder,
        give: giveForm(signIn),
        lapses: iso(clock.now() + 10 * MINUTE),
      };
    },
    finishSignIn: async ({ code, ...ref }) => {
      if (typeof code === "string") return { ok: false, code: "code-by-form" };
      const held = of(ref);
      if (held === undefined) return { ok: false, code: "sign-in-unknown" };
      if (held.isIn) return { ok: false, code: "sign-in-finished" };
      if (does.finishes !== null) return does.finishes;
      if (held.waits) return { ok: false, code: "code-needed" };
      held.isIn = true;
      return { ok: true };
    },
    ask: neverAsked,
    standing: neverAsked,
    update: neverAsked,
    forget: async ({ signIn, member }) => {
      if (does.signsOut !== null) return does.signsOut;
      if (signIns.get(signIn)?.member !== member) return { ok: false, code: "sign-in-unknown" };
      signIns.delete(signIn);
      return { ok: true };
    },
    signOut: async (ref) => {
      if (does.signsOut !== null) return does.signsOut;
      await does.meanwhile();
      if (of(ref) === undefined) return { ok: false, code: "sign-in-unknown" };
      signIns.delete(ref.signIn);
      return { ok: true, programSignedOut: does.saysOut };
    },
  };
  /** The person sends the code of a sign-in, or of each there is, by the form. */
  const gave = (signIn?: string) => {
    for (const [name, held] of signIns) if (signIn === undefined || name === signIn) held.waits = false;
  };
  return { client, does, gave, signIns };
}

type BeginCode = Extract<Awaited<ReturnType<Keyholder["begin"]>>, { readonly ok: false }>;
type ConfirmCode = Extract<Awaited<ReturnType<Keyholder["confirm"]>>, { readonly ok: false }>;
type UndoCode = Extract<Awaited<ReturnType<Keyholder["disconnect"]>>, { readonly ok: false }>;

export function fakeKeyholder(clock: Clock) {
  type Held = { provider: string; way: "sign-in" | "entered"; connectedAt: number | null; waiting: string | null };
  const connections = new Map<string, Held>();
  const does = {
    begins: null as BeginCode | null,
    confirms: null as ConfirmCode | null,
    /** What the keyholder says of every connection it holds, where not that it is held; and when a token ends. */
    stands: null as Awaited<ReturnType<Keyholder["state"]>> | null,
    endsAt: null as string | null,
    /** Done while a receipt is being confirmed. */
    meanwhile: async () => {},
    /** Done once what a receipt stands for is in use, before that is answered. */
    afterwards: async () => {},
    undoes: null as UndoCode | null,
    withdrawn: "confirmed" as "confirmed" | "not-confirmed" | "not-offered",
    replaced: "left" as "confirmed" | "not-confirmed" | "left",
    ends: "returned" as "returned" | "address-pasted",
  };
  let receipts = 0;
  const client: Keyholder = {
    version: async () => ({ ok: false, code: "keyholder-absent" }),
    begin: async ({ connection, provider, way }) => {
      if (does.begins !== null) return does.begins;
      const held = connections.get(connection);
      if (held !== undefined && held.provider !== provider) return { ok: false, code: "other-provider" };
      connections.set(connection, { provider, way, connectedAt: held?.connectedAt ?? null, waiting: null });
      const lapsesAt = iso(clock.now() + 15 * MINUTE);
      if (way === "entered") return { ok: true, lapsesAt, way, give: giveForm(connection) };
      const page = "https://north.example.com/authorize";
      return does.ends === "returned"
        ? { ok: true, lapsesAt, way, page, ends: "returned", give: null }
        : { ok: true, lapsesAt, way, page, ends: "address-pasted", give: giveForm(connection) };
    },
    confirm: async ({ connection, receipt }) => {
      if (does.confirms !== null) return does.confirms;
      await does.meanwhile();
      const held = connections.get(connection);
      if (held === undefined || held.waiting !== receipt) return { ok: false, code: "receipt-unknown" };
      const replaced = held.connectedAt === null ? "nothing-held" : does.replaced;
      held.connectedAt = clock.now();
      held.waiting = null;
      const answer = { ok: true, held: heldOf(held), replaced } as const;
      await does.afterwards();
      return answer;
    },
    state: async (connection) => {
      if (does.stands !== null) return does.stands;
      const held = connections.get(connection);
      if (held === undefined) return { ok: true, state: "absent" };
      return held.connectedAt === null
        ? { ok: true, state: "awaited" }
        : { ok: true, state: "held", held: heldOf(held) };
    },
    call: neverAsked,
    // A key goes by the store the world has (`gatewayKeys` is tested apart), and a test's by the tester.
    beginKey: neverAsked,
    keyHeld: neverAsked,
    dropKey: neverAsked,
    tellGateway: neverAsked,
    forgetAtGateway: neverAsked,
    lastingKey: neverAsked,
    beginLastingKey: neverAsked,
    dropLastingKey: neverAsked,
    beginTest: neverAsked,
    endTest: neverAsked,
    disconnect: async (connection) => {
      if (does.undoes !== null) return does.undoes;
      const held = connections.get(connection);
      connections.delete(connection);
      return { ok: true, withdrawn: held?.connectedAt == null ? "nothing-held" : does.withdrawn };
    },
  };
  const heldOf = (held: Held) => ({
    provider: held.provider as never,
    way: held.way,
    connectedAt: iso(held.connectedAt ?? 0),
    renewedAt: null,
    endsAt: does.endsAt,
  });
  return {
    client,
    does,
    connections,
    /** What the browser brings back once the person has signed in or entered their token: a receipt for what came. */
    given: (connection: ConnectionName) => {
      const held = connections.get(connection);
      if (held === undefined) throw new Error("nothing was begun for the connection");
      receipts += 1;
      held.waiting = `receipt-${receipts}`;
      return { connection, receipt: held.waiting as Receipt };
    },
  };
}
