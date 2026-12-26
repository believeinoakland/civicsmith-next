// Readers of the shared result shapes. Pure.

/** An outcome's value; a refusal where none can arise is a defect and throws. */
export function must<T>(
  outcome: { readonly ok: true; readonly value: T } | { readonly ok: false; readonly code: string },
  what: string,
): T {
  if (!outcome.ok) throw new TypeError(`docket-signing: ${what} was refused (${outcome.code})`);
  return outcome.value;
}
