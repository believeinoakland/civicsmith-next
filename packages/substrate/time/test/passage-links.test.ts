// Runs the cases of a link that rests on a passage alone in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/passage-links.cases.ts", import.meta.url));
