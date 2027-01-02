// To whom a task goes on a document that is limited to a project nobody else ties it to: an owner of that project, and no
// administrator who hasn't joined it, since they can't see the document.
import assert from "node:assert/strict";
import { casesObject } from "@civicsmith/workers-test/cases";
import { member, project, TIPS } from "@civicsmith/world";
import { bring } from "@civicsmith/world/intake-capture";
import { FEED_ITEMS, forwardTask, readTask } from "../../contract.ts";
import { type FeedWorld, world } from "./world.ts";

const asked = async (w: FeedWorld, who: string) =>
  (await w.ofKind(who, FEED_ITEMS.authorityUndetermined)).map(({ id }) => id.slice(id.indexOf(":") + 1));

export const Cases = casesObject({
  // canon:72kdx3 — A member who receives material in confidence may limit the material itself to named projects, and may share it with more projects or open it to the team later
  // canon:6jk15z — A task goes to an active owner of a project the document bears on, else to an administrator, else it is unassigned
  // canon:2jcqrs — The founder is never a routing target; the administrator fallback picks only an administrator who may see the subject
  "a task on a limited document goes to an owner of its project, and never to an administrator who hasn't joined it":
    async (state, env) => {
      const w = world(state, env);
      w.here.members.set("ann", member());
      w.here.members.set("dee", member({ administers: true }));
      w.here.projects.set(TIPS, project(["bo"], ["ann"]));
      await bring(w, "The lease.\n", { limitedTo: [TIPS] });
      const [task = assert.fail("bo has no task"), ...more] = await asked(w, "bo");
      assert.deepEqual([more, await asked(w, "dee")], [[], []]);
      const { assignee, history } = await w.done("bo", readTask, { task });
      assert.equal(assignee, "bo");
      assert.deepEqual(
        history.filter(({ did }) => did === "routed").map(({ to, how }) => [to, how]),
        [["bo", "project_limited"]],
      );
      const pass = (to: string) => ({ task, to, note: null });
      assert.equal(await w.refused("bo", forwardTask, pass("dee")), "recipient_unfit");
      w.here.projects.get(TIPS)?.joined.add("dee");
      assert.equal((await w.done("bo", forwardTask, pass("dee"))).to, "dee");
    },
});
