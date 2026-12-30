// What a program is bound to, as Cloudflare is told of it.
import type { ProgramBinding, ProgramName, ProgramSettings } from "@civicsmith/dist-bundler";
import { nameOf } from "../cloudflare/names.ts";
import type { Fields } from "../read.ts";
import type { Values } from "./values.ts";

/** One binding: its name, its kind by Cloudflare's own word, and what it leads to. */
export type Bound = { readonly name: string; readonly type: string } & Readonly<Record<string, string>>;

export type Given = {
  readonly copy: string;
  readonly values: Values;
  /** What the program is bound to already; nothing where it isn't there. */
  readonly held: readonly Fields[];
  /** The copy's programs that another may be bound to. */
  readonly there: ReadonlySet<ProgramName>;
  /** Draws a secret for one binding. */
  readonly draw: () => string;
};

/** The kinds of binding by which a program can hold what the installer keeps and doesn't fill. */
const HELD_AS: Partial<Readonly<Record<ProgramBinding["is"], readonly string[]>>> = {
  value: ["plain_text"],
  secret: ["secret_text"],
  private_network: ["vpc_service", "vpc_network"],
};

/** Takes what a program is installed with, and answers all that it is bound to, with the secrets drawn for it. What it
 *  holds and this work doesn't fill is kept by its name alone, and no secret held is read or sent. A binding whose other
 *  end isn't there is left out. */
// canon:49xw68 — An update never restates a held key that seals members' account references
// canon:r5n5sz — A member whose upload fails is left unbound, never bound to nothing, and no success is reported over it
export function boundTo(
  { bindings, interface: files }: ProgramSettings,
  { copy, values, held, there, draw }: Given,
): { readonly bindings: readonly Bound[]; readonly secrets: readonly string[] } {
  const secrets: string[] = [];
  const kept = ({ name, is }: ProgramBinding): Bound | null =>
    held.some((one) => one["name"] === name && (HELD_AS[is] ?? []).some((type) => type === one["type"]))
      ? { type: "inherit", name }
      : null;
  const boundOf = (one: ProgramBinding): Bound | null => {
    const { name } = one;
    switch (one.is) {
      case "object":
        return { type: "durable_object_namespace", name, class_name: one.class };
      case "files":
        return { type: "r2_bucket", name, bucket_name: nameOf(copy, one.store) };
      case "program": {
        if (!there.has(one.program)) return null;
        const service = nameOf(copy, one.program);
        return { type: "service", name, service, ...(one.entrypoint === null ? {} : { entrypoint: one.entrypoint }) };
      }
      case "text":
        return { type: "plain_text", name, text: one.text };
      case "ai":
        return { type: "ai", name };
      case "value": {
        const text = values[one.value];
        return text === undefined ? kept(one) : { type: "plain_text", name, text };
      }
      case "secret": {
        const before = kept(one);
        // Those of the hand-over, and the work's own, are given apart from any upload (`work/hand-over.ts`).
        if (before !== null || one.secret !== "drawn") return before;
        const text = draw();
        secrets.push(text);
        return { type: "secret_text", name, text };
      }
      case "private_network":
        return kept(one);
    }
  };
  const all = bindings.map(boundOf).filter((one) => one !== null);
  return { bindings: files === null ? all : [...all, { type: "assets", name: files.binding }], secrets };
}
