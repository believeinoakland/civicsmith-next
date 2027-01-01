// Runs in workerd, by themselves, the cases of an edition's outcome that is borne out again.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/borne-out-again.cases.ts", import.meta.url));
