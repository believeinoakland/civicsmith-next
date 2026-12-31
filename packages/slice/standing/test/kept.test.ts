// Runs the cases of what a litigation hold keeps of a question its member cleared in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/kept.cases.ts", import.meta.url));
