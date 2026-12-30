// A keeper of copies that stands in for `slice/review-copies`: links and comments that a case sets, evidence that is a
// mark and no more, and all it was asked, in order.
import { type ProjectScopes, projectStore, transact } from "@civicsmith/kernel-store";
import {
  type CaseDrafts,
  type CopyKeeper,
  copyJoined,
  type DraftCite,
  draftHeld,
  type LinksEnd,
} from "../../contract.ts";
import { value } from "./world.ts";

type Asked = keyof CopyKeeper;
/** A reader's link: what the keeper knows it by, its draft, the reader's name, and how it ended. */
export type Link = { readonly id: string; readonly draft: string; readonly name: string; ended: LinksEnd | null };

export const copiesOf = () => ({
  /** The ids of what no caller may see. */
  hidden: new Set<string>(),
  /** The ids of what is there no more. */
  gone: new Set<string>(),
  /** Whether anything but a question can be told, as it can't while there is no composer. */
  canTell: true,
  links: [] as Link[],
  /** The comments that still have their words, each as `<draft> <comment>`. */
  comments: new Set<string>(),
  /** The drafts whose copy holds evidence, and how often each had it taken away. */
  drawn: new Set<string>(),
  taken: new Map<string, number>(),
  /** Called as it is asked what a member sees, and which comments stand. */
  asking: null as (() => void) | null,
  /** What throws when it is asked. */
  fails: null as Asked | null,
  /** What a drawing waits for before it is kept. */
  wait: null as Promise<void> | null,
  /** The acts' questions, but for what may be asked by any read: which, of which draft, and how that stood. */
  asked: [] as { readonly what: Asked | "ask"; readonly draft: string; readonly stands: string }[],
});
export type Copies = ReturnType<typeof copiesOf>;

const idIn = ({ to: _to, ...named }: DraftCite): string => Object.values(named).map(String).join(" ");

export function keeperOf(copies: Copies, drafts: CaseDrafts, store: ProjectScopes): CopyKeeper {
  const note = (what: Asked | "ask", { draft, stands }: Parameters<CopyKeeper["takeAway"]>[1]) => {
    copies.asked.push({ what, draft, stands: stands.as });
    if (copies.fails === what) throw new Error(`the keeper fails at ${what}`);
  };
  const takenOf = (draft: string) => copies.taken.get(draft) ?? 0;
  const of = (draft: string) => copies.links.filter((one) => one.draft === draft);
  return {
    takeAway: (_tx, at) => {
      note("takeAway", at);
      copies.drawn.delete(at.draft);
      copies.taken.set(at.draft, takenOf(at.draft) + 1);
    },
    evidence: async (ctx, at, what) => {
      note(what === "ask" ? "ask" : "evidence", at);
      if (what === "ask") return copies.drawn.has(at.draft);
      const [began, change] = [takenOf(at.draft), draftHeld(drafts, at.project, at.draft)?.change ?? null];
      await copies.wait;
      if (takenOf(at.draft) !== began) return false;
      const by = ctx.caller;
      const attribution = { producedBy: { component: "@civicsmith/slice-preparing", version: "1.0.0" }, actor: by };
      value(
        transact(projectStore(store, at.project), attribution as never, (tx) => {
          copyJoined(drafts, tx, at.project, at.draft, { what: "evidence", by, over: change });
          return { ok: true, value: true };
        }),
      );
      copies.drawn.add(at.draft);
      return true;
    },
    links: ({ draft }, through) => ({
      live: of(draft).filter(({ ended }) => ended === null).length,
      named: copies.links.find(({ id }) => id === through)?.name ?? null,
    }),
    endLinks: (_tx, at, how) => {
      note("endLinks", at);
      const live = of(at.draft).filter(({ ended }) => ended === null);
      for (const one of live) one.ended = how;
      return live.length;
    },
    comments: ({ draft }, asked) => {
      copies.asking?.();
      return asked.map((one) => copies.comments.has(`${draft} ${one}`));
    },
    sees: (_ctx, _project, cites) => {
      copies.asking?.();
      const unseen = [...copies.hidden, ...copies.gone];
      return cites.map((cite) => copies.canTell && !unseen.some((id) => idIn(cite).includes(id)));
    },
    gone: (_project, cites) =>
      cites.map((cite) => copies.canTell && [...copies.gone].some((id) => idIn(cite).includes(id))),
  };
}
