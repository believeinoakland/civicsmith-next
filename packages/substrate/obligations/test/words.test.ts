// Runs, in workerd and by themselves, the cases of an AI's own words in the obligations that it proposes.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/words.cases.ts", import.meta.url));
