// Runs, in workerd and by itself, the cases of a letter and a date whose day the words cited for it don't give.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/date-unfound.cases.ts", import.meta.url));
