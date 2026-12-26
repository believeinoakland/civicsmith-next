// What this package asks of `slice/action-dates`, answered by the world's own `datesOf` until that package has its code.
import type { courseOf as Real } from "@civicsmith/slice-action-dates";

export * from "@civicsmith/slice-action-dates";
export type Courses = {
  readonly courseOf: (ctx: Parameters<typeof Real>[1], action: unknown) => ReturnType<typeof Real>;
};
export const courseOf: typeof Real = (dates, ctx, action) => (dates as unknown as Courses).courseOf(ctx, action);
