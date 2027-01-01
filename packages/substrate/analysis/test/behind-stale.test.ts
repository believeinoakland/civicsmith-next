// Runs in workerd, by itself, the case of a calculation that goes by a withdrawn event and is stale to some.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/behind-stale.cases.ts", import.meta.url));
