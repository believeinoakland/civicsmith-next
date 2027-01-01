// Runs, in workerd and by itself, the cases of a duty that an amount sets running, or a payment meets, where the words
// cited for the figure don't have it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/figures-in-text.cases.ts", import.meta.url));
