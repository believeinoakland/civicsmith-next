// Runs, in workerd and by themselves, the cases of whether a rule that no duty names stood for a body on a day.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/rule-stands.cases.ts", import.meta.url));
