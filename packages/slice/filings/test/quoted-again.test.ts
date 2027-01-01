// Runs, in workerd and by itself, the case of `workers/quoted-again.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/quoted-again.cases.ts", import.meta.url));
