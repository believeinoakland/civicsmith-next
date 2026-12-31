// Runs in workerd, by themselves, the cases of a portion that was entered wrongly and withdrawn.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-portions.cases.ts", import.meta.url));
