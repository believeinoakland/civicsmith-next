// The client: each method is one request over the binding, and an answer is taken only in a form the contract states.
// The keyholder that answers may be another build, so a code this build does not know is refused as unreadable.

import type {
  AddressNotPublic,
  Begun,
  CallCode,
  ConnectionEnd,
  ConnectionMalformed,
  GatewayChanged,
  GatewayCode,
  GatewayNotGranted,
  GatewayProvider,
  GatewayProviderMalformed,
  GiveForm,
  Held,
  KeyBegun,
  Keyholder,
  KeyholderBinding,
  LastingKeyAbsent,
  LastingKeyBegun,
  LastingKeyEnd,
  LastingKeyState,
  NotRegistered,
  OtherProvider,
  OwnAiNameMalformed,
  PlaceMalformed,
  ProviderId,
  ProviderUnknown,
  ReceiptUnknown,
  Refused,
  SettingName,
  StoreCode,
  StoreNotInstalled,
  TestMalformed,
  TestTaken,
  TokenWay,
  Unanswered,
  WayNotOffered,
  Withdrawal,
} from "../contract.ts";
import { ANSWERED_BY, type Fields, fieldsOf, isFields, KEYHOLDER, PROVIDER, type RequestName } from "./wire.ts";

/** The members of a type. Each table names every one, so one added to the contract fails to compile here until the
 *  client knows it. */
export type Table<Code extends string> = Readonly<Record<Code, true>>;

const CONNECTION: Table<ConnectionMalformed> = { "connection-malformed": true };
const BEGIN: Table<ConnectionMalformed | ProviderUnknown | WayNotOffered | NotRegistered | OtherProvider> = {
  ...CONNECTION,
  "provider-unknown": true,
  "way-not-offered": true,
  "not-registered": true,
  "other-provider": true,
};
const CONFIRM: Table<ConnectionMalformed | ReceiptUnknown> = { ...CONNECTION, "receipt-unknown": true };
const ENDS: Table<ConnectionEnd> = {
  "sign-in-ended": true,
  "token-lapsed": true,
  "token-unreadable": true,
};
const CALL: Table<ConnectionMalformed | CallCode> = {
  ...CONNECTION,
  ...ENDS,
  "not-connected": true,
  "route-not-offered": true,
  "body-mismatch": true,
  "body-too-large": true,
  "provider-redirected": true,
  "registration-refused": true,
  "provider-unavailable": true,
};
const WAYS: Table<TokenWay> = { "sign-in": true, entered: true };
const WITHDRAWN: Table<Withdrawal> = {
  confirmed: true,
  "not-confirmed": true,
  "not-offered": true,
  "nothing-held": true,
};
const REPLACED: Table<Withdrawal | "left"> = { ...WITHDRAWN, left: true };
const SETTINGS: Table<SettingName> = {
  ADDRESS: true,
  CLIENT_SECRETS: true,
  CONNECTIONS: true,
  KEY_STORE: true,
  LASTING_KEYS: true,
  PLACES: true,
  PROGRAM_SIGN_INS: true,
  REGISTRATIONS: true,
  RETURN_TO: true,
  SEALING_KEY: true,
  TEST_KEYS: true,
};
const PLACE: Table<PlaceMalformed | StoreNotInstalled | LastingKeyAbsent> = {
  "place-malformed": true,
  "store-not-installed": true,
  "lasting-key-absent": true,
};
const BEGIN_KEY: Table<PlaceMalformed | GatewayProviderMalformed | StoreNotInstalled | LastingKeyAbsent> = {
  ...PLACE,
  "gateway-provider-malformed": true,
};
const STORE: Table<PlaceMalformed | StoreNotInstalled | LastingKeyAbsent | StoreCode> = {
  ...PLACE,
  "store-unavailable": true,
  "store-refused": true,
};
const FORGET: Table<OwnAiNameMalformed | StoreNotInstalled | LastingKeyAbsent | GatewayNotGranted | GatewayCode> = {
  "own-ai-name-malformed": true,
  "store-not-installed": true,
  "lasting-key-absent": true,
  "gateway-not-granted": true,
  "gateway-unavailable": true,
  "gateway-refused": true,
};
const TELL: Table<
  | OwnAiNameMalformed
  | AddressNotPublic
  | StoreNotInstalled
  | LastingKeyAbsent
  | GatewayNotGranted
  | GatewayCode
  | GatewayChanged
> = { ...FORGET, "address-not-public": true, "gateway-changed": true };
const BEGIN_LASTING: Table<StoreNotInstalled> = { "store-not-installed": true };
const LASTING_ENDS: Table<LastingKeyEnd> = { refused: true, lapsed: true, unreadable: true };
const REACHED: Table<"every" | "one"> = { every: true, one: true };
const END_TEST: Table<TestMalformed> = { "test-malformed": true };
const BEGIN_TEST: Table<TestMalformed | AddressNotPublic | TestTaken> = {
  ...END_TEST,
  "address-not-public": true,
  "test-taken": true,
};

const among = <Code extends string>(table: Table<Code>, value: unknown): value is Code =>
  typeof value === "string" && Object.hasOwn(table, value);
const isText = (value: unknown): value is string => typeof value === "string";
const isProvider = (value: unknown): value is ProviderId => isText(value);
const isTextOrNull = (value: unknown): value is string | null => value === null || isText(value);

export const ABSENT: Unanswered = { ok: false, code: "keyholder-absent" };
const UNREADABLE: Unanswered = { ok: false, code: "answer-unreadable" };
export const unreachable = (status: number | null): Unanswered => ({
  ok: false,
  code: "keyholder-unreachable",
  status,
});

/** Drops a body that is not read. */
export const dropped = async (response: Response): Promise<void> => {
  await response.body?.cancel().catch(() => undefined);
};

/** Takes an answer's fields and returns the refusal it is: one any request may get, or one of the request's own codes;
 *  `null` where it is neither. */
function refusal<Code extends string>(answer: Fields, codes: Table<Code>): Refused<Code> | Unanswered | null {
  if (answer.ok !== false) return null;
  if (answer.code === "request-unknown" && isTextOrNull(answer.field) && isTextOrNull(answer.build)) {
    return { ok: false, code: "request-unknown", field: answer.field, build: answer.build };
  }
  if (answer.code === "not-installed" && among(SETTINGS, answer.setting)) {
    return { ok: false, code: "not-installed", setting: answer.setting };
  }
  return among(codes, answer.code) ? { ok: false, code: answer.code } : null;
}

function heldOf(value: unknown): Held | null {
  if (!isFields(value)) return null;
  const { provider, way, connectedAt, renewedAt, endsAt } = value;
  return isProvider(provider) &&
    among(WAYS, way) &&
    isText(connectedAt) &&
    isTextOrNull(renewedAt) &&
    isTextOrNull(endsAt)
    ? { provider, way, connectedAt, renewedAt, endsAt }
    : null;
}

function giveOf(value: unknown): GiveForm | null {
  if (!isFields(value)) return null;
  const { action, ticket, ticketField, givenField } = value;
  return isText(action) && isText(ticket) && isText(ticketField) && isText(givenField)
    ? { action, ticket, ticketField, givenField }
    : null;
}

function keyBegunOf({ lapsesAt, give }: Fields): KeyBegun | null {
  const form = giveOf(give);
  return isText(lapsesAt) && form !== null ? { ok: true, lapsesAt, give: form } : null;
}
const done = () => ({ ok: true }) as const;

function lastingBegunOf(answer: Fields): LastingKeyBegun | null {
  const begun = keyBegunOf(answer);
  const { pages, gateway, name } = answer;
  if (begun === null || !isFields(pages) || !isText(gateway) || !isText(name)) return null;
  const { every, one } = pages;
  return isText(every) && isText(one) ? { ...begun, pages: { every, one }, gateway, name } : null;
}

function lastingKeyOf(answer: Fields): ({ readonly ok: true } & LastingKeyState) | null {
  const { state, name, since, endsAt, gateways, why } = answer;
  if (state === "no-gateway" || state === "none") return { ok: true, state };
  if (!isText(name)) return null;
  if (state === "ended") return among(LASTING_ENDS, why) ? { ok: true, state, name, why } : null;
  return state === "held" && isText(since) && isTextOrNull(endsAt) && among(REACHED, gateways)
    ? { ok: true, state, name, since, endsAt, gateways }
    : null;
}

function begunOf(answer: Fields): Begun | null {
  const { lapsesAt, way, page, ends } = answer;
  if (answer.ok !== true || !isText(lapsesAt)) return null;
  const give = giveOf(answer.give);
  if (way === "entered") return give && { ok: true, lapsesAt, way, give };
  if (way !== "sign-in" || !isText(page)) return null;
  if (ends === "returned" && answer.give === null) return { ok: true, lapsesAt, way, page, ends, give: null };
  return ends === "address-pasted" && give !== null ? { ok: true, lapsesAt, way, page, ends, give } : null;
}

/** Reads the keyholder's own answer by `read`, or as a refusal. */
export async function own<Answer, Code extends string>(
  response: Response | Unanswered,
  codes: Table<Code>,
  read: (answer: Fields) => Answer | null,
): Promise<Answer | Refused<Code> | Unanswered> {
  if (!(response instanceof Response)) return response;
  if (response.headers.get(ANSWERED_BY) !== KEYHOLDER) {
    await dropped(response);
    return UNREADABLE;
  }
  let text: string;
  try {
    text = await response.text();
  } catch {
    return unreachable(null);
  }
  const answer = fieldsOf(text);
  return (answer && (refusal(answer, codes) ?? (answer.ok === true ? read(answer) : null))) ?? UNREADABLE;
}

/** Asks the keyholder over `binding`, and returns its response, or why there is none from it. */
const asker =
  (binding: KeyholderBinding | null | undefined) =>
  async (name: RequestName, request: Fields): Promise<Response | Unanswered> => {
    if (binding === null || binding === undefined) return ABSENT;
    let response: Response;
    try {
      response = await binding.fetch(`https://keyholder/${name}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(request),
      });
    } catch {
      return unreachable(null);
    }
    if (response.headers.has(ANSWERED_BY)) return response;
    await dropped(response);
    return unreachable(response.status);
  };

export function keyholder(binding: KeyholderBinding | null | undefined): Keyholder {
  const ask = asker(binding);
  return {
    version: async () =>
      own(await ask("version", {}), {}, ({ build, providers, keyStore }) => {
        if (!isTextOrNull(build) || !Array.isArray(providers)) return null;
        const served = [];
        for (const each of providers as unknown[]) {
          if (!isFields(each) || !isProvider(each.id) || !Array.isArray(each.ways)) return null;
          // A way this build does not know is one it cannot begin, so it is left out and not refused.
          served.push({ id: each.id, ways: each.ways.filter((way) => among(WAYS, way)) });
        }
        // An older build says nothing of a store, since it has no way to one.
        return { ok: true as const, build, providers: served, keyStore: keyStore === true };
      }),

    begin: async ({ connection, provider, way }) =>
      own(await ask("begin", { connection, provider, way }), BEGIN, begunOf),

    confirm: async ({ connection, receipt }) =>
      own(await ask("confirm", { connection, receipt }), CONFIRM, (answer) => {
        const held = heldOf(answer.held);
        const { replaced } = answer;
        return held && among(REPLACED, replaced) ? { ok: true as const, held, replaced } : null;
      }),

    state: async (connection) =>
      own(await ask("state", { connection }), CONNECTION, ({ state, held, provider, why }) => {
        if (state === "absent" || state === "awaited") return { ok: true as const, state };
        if (state === "ended") {
          return isProvider(provider) && among(ENDS, why) ? { ok: true as const, state, provider, why } : null;
        }
        const read = state === "held" ? heldOf(held) : null;
        return read && { ok: true as const, state: "held" as const, held: read };
      }),

    call: async ({ connection, route, body }) => {
      const response = await ask("call", { connection, route, body });
      if (!(response instanceof Response) || response.headers.get(ANSWERED_BY) !== PROVIDER) {
        return own<never, ConnectionMalformed | CallCode>(response, CALL, () => null);
      }
      const headers = Object.fromEntries([...response.headers].filter(([name]) => name !== ANSWERED_BY));
      return { ok: true, status: response.status, headers, body: response.body };
    },

    disconnect: async (connection) =>
      own(await ask("disconnect", { connection }), CONNECTION, ({ withdrawn }) =>
        among(WITHDRAWN, withdrawn) ? { ok: true as const, withdrawn } : null,
      ),

    beginKey: async ({ place, provider }) => own(await ask("begin-key", { place, provider }), BEGIN_KEY, keyBegunOf),
    keyHeld: async (place) =>
      own(await ask("key-held", { place }), STORE, ({ held }) =>
        typeof held === "boolean" ? { ok: true as const, held } : null,
      ),
    dropKey: async (place) => own(await ask("drop-key", { place }), STORE, done),
    tellGateway: async ({ name, address }) =>
      own(await ask("tell-gateway", { name, address }), TELL, ({ gateway }) =>
        isText(gateway) ? { ok: true as const, gateway: gateway as GatewayProvider } : null,
      ),
    forgetAtGateway: async (name) => own(await ask("forget-at-gateway", { name }), FORGET, done),
    lastingKey: async () => own(await ask("lasting-key", {}), {}, lastingKeyOf),
    beginLastingKey: async () => own(await ask("begin-lasting-key", {}), BEGIN_LASTING, lastingBegunOf),
    dropLastingKey: async () => own(await ask("drop-lasting-key", {}), {}, done),
    beginTest: async ({ test, address, credential }) =>
      own(await ask("begin-test", { test, address, credential }), BEGIN_TEST, keyBegunOf),
    endTest: async (test) => own(await ask("end-test", { test }), END_TEST, done),
  };
}
