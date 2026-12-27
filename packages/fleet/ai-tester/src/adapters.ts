import { ADAPTERS, type Adapter } from "@civicsmith/fleet-agent";
import type { TestCredential } from "@civicsmith/fleet-keyholder";
import type { TestAdapter } from "../contract.ts";

/** The forms an AI is asked in at an address of its own, each with where its calls go after that address, how they
 *  carry a key, and what people call it. The assistant's other forms are of an account that is signed in to, or of the
 *  hosting platform's own AI, and no test reaches those. */
export const CALLS = {
  "openai-responses": { path: "/responses", credential: "bearer", called: "OpenAI Responses" },
  "openai-chat": {
    path: "/chat/completions",
    credential: "bearer",
    called: "OpenAI chat completions, which most other hosts and servers also take",
  },
  "anthropic-messages": { path: "/messages", credential: "x-api-key", called: "Anthropic Messages" },
} as const satisfies {
  readonly [name: string]: { readonly path: string; readonly credential: TestCredential; readonly called: string };
};

export type AdapterName = keyof typeof CALLS;

/** The adapters the assistant asks these AIs by, so that what is tested is what members meet. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
const TESTED: readonly Adapter[] = ADAPTERS.filter(({ name }) => Object.hasOwn(CALLS, name));

export const TEST_ADAPTERS: readonly TestAdapter[] = Object.freeze(
  TESTED.map(({ name, version }) => Object.freeze({ name, version })),
);

// canon:jg6v82 — Test an AI that isn't listed
export const TEST_FORMS = Object.freeze(
  TESTED.map(({ name }) =>
    Object.freeze({ adapter: name, called: Object.freeze({ en: CALLS[name as AdapterName].called }) }),
  ),
);

export const adapterOf = (name: string): Adapter | undefined => TESTED.find((one) => one.name === name);
