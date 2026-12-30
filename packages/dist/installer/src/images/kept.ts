// The images of an account as a removal asks for them.
import type { ImagesKept } from "../remove.ts";
import { helperCleared } from "./helper.ts";
import { imageGone, imagesThere, leaveFor } from "./registry.ts";

// canon:hcz2z9 — No install overwrites another instance's fleet
export const imagesKept: ImagesKept = {
  names: async (asks) => {
    const leave = await leaveFor(asks, ["pull"]);
    if (!leave.ok) return leave;
    const said = await imagesThere(asks, leave.value);
    return said.ok ? { ok: true, value: [...said.value.keys()] } : said;
  },
  takeAway: async (asks, name) => {
    const leave = await leaveFor(asks, ["pull", "push"]);
    return leave.ok ? imageGone(asks, leave.value, name) : leave;
  },
  clear: helperCleared,
};
