// Runs in workerd, by themselves, the cases of a determination once the papers by which a member knew its act were removed.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/papers-gone.cases.ts", import.meta.url));
