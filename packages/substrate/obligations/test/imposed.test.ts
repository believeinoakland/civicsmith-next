// Runs, in workerd and by themselves, the cases of an override whose binding rests on one section of a law.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/imposed.cases.ts", import.meta.url));
