// Runs, in workerd and by itself, the case of an event matched to a prohibition, which is none that met it.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/prohibition-matched.cases.ts", import.meta.url));
