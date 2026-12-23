import { casesObject } from "@civicsmith/workers-test/cases";
import { inDocument, PARA, text, world } from "./support.ts";
export const Cases = casesObject({
  dbg: async (state, env) => {
    const w = await world(state, env);
    const document = await w.read(text("The Board.", "The fee."));
    const { question } = await w.open("Q?", { about: [{ document }] });
    const leg = await w.cite(question, inDocument(document, PARA(0)));
    throw new Error(JSON.stringify(leg));
  },
});
