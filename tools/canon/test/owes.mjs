// A fold for the tests that are about something else: it says of every entry it changes that no package owes anything,
// but for what its own `owes` names.
export function owing(req) {
  const ops = req.ops.map((o, i) => (o.op === "add" && !o.ref ? { ...o, ref: `op${i + 1}` } : o)), owes = {};
  for (const o of ops) {
    if (o.op === "add") owes[`@${o.ref}`] = [];
    else if (["edit", "move", "retire"].includes(o.op)) owes[o.key] = [];
    else if (o.rel === "implements") owes[o.dst] = [];
  }
  return { ...req, ops, owes: { ...owes, ...req.owes } };
}
