// Runs the cases of what tells that a version of a rule which began since had ended by the day of an act, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rival-version.cases.ts", import.meta.url));
