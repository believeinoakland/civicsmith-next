// Runs, in workerd and by itself, the cases of a rule whose act was withdrawn and then joined to another.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-joined.cases.ts", import.meta.url));
