// Runs, in workerd and by itself, the case of a match that is held as made in the next second.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept-ahead.cases.ts", import.meta.url));
