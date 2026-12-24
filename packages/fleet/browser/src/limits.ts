// What the browser allows, what a member is told, and what an installation sets.

import type { BrowserConfiguration, BrowserLimits, BrowserNotice } from "../contract.ts";

const SECOND = 1000;
const MINUTE = 60 * SECOND;

// canon:hgsrwd — Long readings are carried by a durable workflow, and heavy kinds of file are read by established tools on a larger machine, built in stages
export const browserLimitsImpl: BrowserLimits = {
  sendsAtOnce: 32,
  pagesAtOnce: 10,
  membersAtOnce: 10,
  pagesEach: 3,
  startMs: 30 * SECOND,
  idleMs: 120 * SECOND,
  restMs: 15 * SECOND,
  rulingMs: 12 * SECOND,
  openingMs: 15 * MINUTE,
  signInMs: 20 * MINUTE,
  joinMs: 10 * MINUTE,
  awayMs: 5 * MINUTE,
  placeBytes: 10 * 1024 * 1024,
};

export const browserNoticesImpl: readonly BrowserNotice[] = [
  "written-by-civicsmith",
  "replaceable-by-hosting-account",
  "readable-by-changed-civicsmith",
];

export const browserConfigurationImpl: BrowserConfiguration = {
  outlets: "OUTLETS",
  outletClass: "Outlet",
  pages: "PAGES",
  pageClass: "Pages",
  members: "MEMBERS",
  memberClass: "Member",
  sealingKey: "SEALING_KEY",
  version: "VERSION",
  invocationLogs: false,
  containerLogs: false,
  cpuMs: null,
  schedules: Object.freeze([]),
  compatibilityDate: "2026-12-01",
  compatibilityFlags: Object.freeze(["nodejs_compat"]),
};
