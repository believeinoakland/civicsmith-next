// Runs, in workerd and by itself, the cases of what was made of an act once a member had lost it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/lost-since.cases.ts", import.meta.url));
