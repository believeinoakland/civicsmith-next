// Runs the scheduler's cases inside workerd, where the scheduler runs beside its object's alarm.
import { workersSuite } from "@civicsmith/workers-test";

for (const cases of ["registry", "firing", "budget", "arming", "watchdog", "platform"]) {
  workersSuite(new URL(`./workers/${cases}.cases.ts`, import.meta.url));
}
