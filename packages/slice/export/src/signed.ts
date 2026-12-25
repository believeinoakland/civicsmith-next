// Whether a permission for a complete copy is signed by the key it states. Pure, so that whoever checks a copy judges as
// the Civicsmith that it was signed in did.
import { copyStatement, NS_COPY, type SshPublicKey, verifySshsig } from "@civicsmith/found-signatures";
import type { ExportManifest } from "../contract.ts";

// What the runtime has, which this package is compiled without the types of.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

/** Whether that key signed exactly that text, for a complete copy and nothing else; `null` where this runtime can't
 *  check a signature by such a key, which says nothing of the signature. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export async function isSignedBy(text: string, signature: string, key: SshPublicKey): Promise<boolean | null> {
  const verified = await verifySshsig(signature, new TextEncoder().encode(text), NS_COPY, [key]);
  return !verified.ok && verified.code === "crypto-unavailable" ? null : verified.ok;
}

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export async function isSignedFor({ team, signed }: Pick<ExportManifest, "team" | "signed">): Promise<boolean | null> {
  if (team === null || signed === undefined) return false;
  const { asking, by, day, reason, key, signature } = signed;
  const statement = copyStatement({ team, asking, signer: by, day, reason });
  return statement.ok ? isSignedBy(statement.text, signature, key) : false;
}
