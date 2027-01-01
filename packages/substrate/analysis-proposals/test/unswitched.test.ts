// Runs the cases in workerd: asking for work in analysis where the assistant may suggest nothing.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/unswitched.cases.ts", import.meta.url));
