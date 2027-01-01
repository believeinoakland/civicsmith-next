// Runs the cases of what a copy holds and no page of it shows, and of a photo no area of which can be covered, in workerd.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/copy-holds.cases.ts", import.meta.url));
