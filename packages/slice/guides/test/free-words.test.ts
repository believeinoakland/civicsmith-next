// Runs the cases of an AI's own words in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/free-words.cases.ts", import.meta.url));
