// Runs in workerd, by itself, the case of an event withdrawn and then joined to another by a paper that not all may see.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/withdrawn-joined.cases.ts", import.meta.url));
