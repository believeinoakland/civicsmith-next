// Whether a permission for a complete copy is signed by the key it states. Pure, so that whoever checks a copy judges as
// the Civicsmith that it was signed in did.
import { copyStatement, NS_COPY, type SshPublicKey, verifySshsig } from "@civicsmith/found-signatures";
import type { ExportManifest } from "../contract.ts";

// What the runtime has, which this package is compiled without the types of.
declare const TextEncoder: new () => { encode(text: string): Uint8Array };

/** Whether that key signed exactly that text, for a complete copy and nothing else. */
// canon:6va04r — Namespaces keep the meanings of signatures apart: a member's signature ratifying a case can never install software
export const isSignedBy = async (text: string, signature: string, key: SshPublicKey): Promise<boolean> =>
  (await verifySshsig(signature, new TextEncoder().encode(text), NS_COPY, [key])).ok;

// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
export async function isSignedFor({ team, signed }: Pick<ExportManifest, "team" | "signed">): Promise<boolean> {
  if (team === null || signed === undefined) return false;
  const { asking, by, day, reason, key, signature } = signed;
  const statement = copyStatement({ team, asking, signer: by, day, reason });
  return statement.ok && (await isSignedBy(statement.text, signature, key));
}
