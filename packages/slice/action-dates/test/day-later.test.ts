// Runs, in workerd and by itself, the case of a date whose paper could be read only after the date was stated.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/day-later.cases.ts", import.meta.url));
