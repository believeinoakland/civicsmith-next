// Runs in workerd, by themselves, the cases of a later vote that was withdrawn as recorded by mistake.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/undone.cases.ts", import.meta.url));
