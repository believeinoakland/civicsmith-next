// Runs, in workerd and by itself, the cases of `workers/quoted-short.cases.ts`.
import { workersSuite } from "@civicsmith/workers-test";

workersSuite(new URL("./workers/quoted-short.cases.ts", import.meta.url));
