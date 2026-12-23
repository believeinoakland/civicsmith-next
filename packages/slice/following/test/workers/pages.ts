// The pages and records the cases' sources serve, in the shapes their real publishers use.

// ---- a court's register, as CourtListener serves a docket ----

export const DOCKET = "https://www.courtlistener.com/docket/77/harbour-residents-v-port/";

/** One row: its number, its date and the court's own text. */
export type Entry = readonly [number: number, date: string, text: string];

export const docket = (
  entries: readonly Entry[],
  pages: readonly [number, number] | null = null,
): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Harbour Residents v. Port</title></head><body><main>
<h1 data-type="search.Docket"><span class="select-all">Harbour Residents v. Port</span> (<span class="select-all">3:24-cv-00123</span>)</h1>
<h2>District Court, N.D. California</h2>
${entries
  .map(
    ([number, date, text]) =>
      `<div class="row" id="entry-${number}"><div><p>${number}</p></div><div><p>${date}</p></div><div><p>${text}</p></div></div>`,
  )
  .join("\n")}
${pages === null ? "" : `<p>(Page ${pages[0]} of ${pages[1]})</p>`}
</main></body></html>`;

export const FILED: Entry = [1, "Mar 4, 2024", "COMPLAINT against Port, filed by Harbour Residents."];
export const ANSWERED: Entry = [2, "Apr 11, 2024", "ANSWER to Complaint by Port."];
export const ORDERED: Entry = [3, "Jun 14, 2024", "ORDER granting Motion."];

// ---- a body's records, as its legislative system's own interface serves them ----

const API = "https://webapi.legistar.com/v1/oakland";
export const lists = {
  meetings: (body: string, from: string, until: string | null = null): string =>
    list("events", "EventBodyId", "EventDate", body, from, until),
  matters: (body: string, from: string, until: string | null = null): string =>
    list("matters", "MatterBodyId", "MatterIntroDate", body, from, until),
  items: (meeting: number): string => `${API}/events/${meeting}/eventitems`,
  votes: (item: number): string => `${API}/eventitems/${item}/votes`,
  matter: (matter: number): string => `${API}/matters/${matter}`,
  seats: (body: string): string => `${API}/bodies/${body}/officerecords`,
};
const list = (what: string, by: string, date: string, body: string, from: string, until: string | null): string => {
  const parts = [`${by} eq ${body}`, `${date} ge datetime'${from}'`];
  if (until !== null) parts.push(`${date} le datetime'${until}'`);
  return `${API}/${what}?$filter=${encodeURIComponent(parts.join(" and "))}`;
};

type Facts = Readonly<Record<string, string | number | null>>;
/** A page of the interface: its rows, each with the fields the case is about beside those every such row has. */
export const rows = (...given: readonly Facts[]): { readonly type: string; readonly body: string } => ({
  type: "application/json",
  body: JSON.stringify(given),
});

export const meeting = (id: number, body: number, day: string, more: Facts = {}): Facts => ({
  EventId: id,
  EventGuid: `E-${id}`,
  EventLastModifiedUtc: "2026-12-01T10:00:00.000",
  EventBodyId: body,
  EventBodyName: "City Council",
  EventDate: `${day}T00:00:00`,
  EventTime: "4:00 PM",
  EventAgendaStatusName: "FINAL",
  EventLocation: "City Council Chamber, 3rd Floor",
  ...more,
});
export const item = (id: number, of: number, more: Facts = {}): Facts => ({
  EventItemId: id,
  EventItemGuid: `I-${id}`,
  EventItemLastModifiedUtc: "2026-12-01T10:00:00.000",
  EventItemEventId: of,
  EventItemAgendaSequence: 1,
  EventItemTitle: "The salary ordinance",
  ...more,
});
export const vote = (id: number, of: number, person: number, value = "Aye"): Facts => ({
  VoteId: id,
  VoteGuid: `V-${id}`,
  VoteLastModifiedUtc: "2026-12-17T10:00:00.000",
  VotePersonId: person,
  VotePersonName: `Member ${person}`,
  VoteValueId: 1,
  VoteValueName: value,
  VoteEventItemId: of,
});
export const matter = (id: number, body: number, more: Facts = {}): Facts => ({
  MatterId: id,
  MatterGuid: `M-${id}`,
  MatterLastModifiedUtc: "2026-12-01T10:00:00.000",
  MatterFile: "26-0242",
  MatterTitle: "The salary ordinance",
  MatterTypeName: "Ordinance",
  MatterStatusName: "Passed",
  MatterBodyId: body,
  MatterBodyName: "City Council",
  MatterIntroDate: "2026-12-02T00:00:00",
  ...more,
});
export const seat = (id: number, body: number, person: number, from: string, to: string): Facts => ({
  OfficeRecordId: id,
  OfficeRecordGuid: `O-${id}`,
  OfficeRecordLastModifiedUtc: "2026-12-01T10:00:00.000",
  OfficeRecordFullName: `Member ${person}`,
  OfficeRecordStartDate: `${from}T00:00:00`,
  OfficeRecordEndDate: `${to}T00:00:00`,
  OfficeRecordPersonId: person,
  OfficeRecordBodyId: body,
  OfficeRecordBodyName: "City Council",
  OfficeRecordMemberType: "Member",
});

/** A case's page as an account at the county's portal shows it, with its register of actions. */
export const roll = (...actions: readonly string[]): string => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Case Summary | eCourt Public Portal</title></head><body>
<div class="case-summary"><h2>Case Summary</h2><dl class="case-details"><dt>Case Number:</dt><dd>24CV000123</dd>
<dt>Case Title:</dt><dd>Residents vs. Commission</dd><dt>Case Type:</dt><dd>Writ of Mandate</dd>
<dt>Filing Date:</dt><dd>03/04/2024</dd><dt>Case Status:</dt><dd>Active</dd></dl></div>
<h3>Register of Actions</h3><table class="register-of-actions">
<thead><tr><th>Date</th><th>Description</th><th>Document</th></tr></thead><tbody>
${actions.map((text, n) => `<tr><td>03/0${n + 1}/2024</td><td>${text}</td><td></td></tr>`).join("\n")}
</tbody></table><div class="pager">Page 1 of 1</div></body></html>`;
