// What the tests share: made-up test profiles (basis `TEST`), combined by `found/jurisdictions` itself so every view
// is one its validator passes; the closed list of spaces as the tests expect it, stated here independently of the
// package; and the addresses of the Harbor profile's systems.
import { combine, type Profile } from "@civicsmith/found-jurisdictions";
import type { Jurisdiction } from "../contract.ts";

const T = "TEST";
const P = (re: string, flags?: string) => (flags ? { re, flags } : { re });
const kindPrefix = (w: string) => P(`${w}\\s+(?:no\\.?\\s*|number\\s+)?`, "i");

export const SPACE_NAMES = [
  "enactment",
  "project",
  "fund",
  "parcel",
  "account",
  "object",
  "vendor",
  "proceeding",
  "person",
  "body",
  "office",
  "institution",
] as const;

/** A city with numbered enactments and kind floors, concurrent project forms, a padded parcel key, a republished
 *  assessor layer and a mixed host. */
export const HARBOR = {
  id: "test-harbor",
  name: "Harbor City (test)",
  covers: ["Harbor City", "Harbor County"],
  test: true,
  spaces: {
    enactment: {
      label: "ordinance or resolution number (H.C.)",
      forms: [
        {
          form: "hc",
          pattern: P("(\\d{4,5})(?:\\s*H\\.?\\s?C\\.?)?", "i"),
          normal: [{ group: 1 }],
          clean: { strip: [P("H\\.?\\s?C\\.?", "i")], spaces: "collapse" },
          basis: T,
        },
      ],
      kinds: [
        {
          kind: "ordinance",
          prefix: kindPrefix("ordinance"),
          floor: { first: 12274, system: "harbor.legis", basis: T },
          basis: T,
        },
        {
          kind: "resolution",
          prefix: kindPrefix("resolution"),
          floor: { first: 75950, system: "harbor.legis", basis: T },
          basis: T,
        },
      ],
    },
    project: {
      label: "project or capital improvement number",
      forms: [
        {
          form: "C#####",
          pattern: P("(C\\d{5,6})"),
          normal: [{ group: 1 }],
          clean: { strip: [P("#")], spaces: "remove", upper: true },
          basis: T,
        },
        {
          form: "P#####",
          pattern: P("(P\\d{5,6})"),
          normal: [{ group: 1 }],
          clean: { strip: [P("#")], spaces: "remove", upper: true },
          basis: T,
        },
        {
          form: "100xxxx",
          pattern: P("(100\\d{4})"),
          normal: [{ group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
        {
          form: "100xxxx+suffix",
          pattern: P("(100\\d{4}[A-Z])"),
          normal: [{ group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
      ],
    },
    fund: { label: "fund code", forms: [{ form: "####", pattern: P("(\\d{4})"), normal: [{ group: 1 }], basis: T }] },
    parcel: {
      label: "assessor's parcel number",
      forms: [
        {
          form: "harbor-apn",
          pattern: P("(\\d{1,3}[A-Z]?|[A-Z])-(\\d{1,4})-(\\d{1,3}[A-Z]?)(?:-(\\d{1,2}))?"),
          normal: [
            { group: 1, unpad: true },
            "-",
            { group: 2, unpad: true },
            "-",
            { group: 3, unpad: true },
            "-",
            { group: 4, unpad: true, default: "0" },
          ],
          clean: { strip: [P("APN", "i")], spaces: "remove", upper: true },
          basis: T,
        },
      ],
    },
  },
  systems: [
    {
      origin: "harbor.legis",
      name: "the Harbor legislative record (vendor API)",
      hosts: ["api.legisvendor.test"],
      path: P("^/v1/harbor(/|$)", "i"),
      basis: T,
    },
    { origin: "harbor.legis", name: "the Harbor legislative record", hosts: ["harbor.legisvendor.test"], basis: T },
    {
      origin: "harbor.budget",
      name: "the Harbor budget system",
      hosts: ["data.harbor.test"],
      path: P("budget-lines", "i"),
      basis: T,
    },
    {
      origin: "county.assessor",
      name: "the county assessor's parcel layer, republished by the city portal",
      hosts: ["data.harbor.test"],
      path: P("parcel-layer", "i"),
      republishes: true,
      provenance_stated: false,
      basis: T,
    },
    {
      origin: "county.assessor",
      name: "the county assessor's own publications",
      hosts: ["gis.county.test"],
      path: P("/Parcel", "i"),
      basis: T,
    },
    { origin: "harbor.auditor", name: "the city auditor", hosts: ["auditor.harbor.test"], basis: T },
  ],
  mixed_hosts: [
    { host: "www.harbor.test", why: "the city's general website, serving many offices' publications", basis: T },
  ],
};

/** A township with other forms, a crosswalk between its two project forms, and its own systems. */
export const LAKESHORE = {
  id: "test-lakeshore",
  name: "Lakeshore Township (test)",
  covers: ["Lakeshore Township"],
  test: true,
  spaces: {
    enactment: {
      label: "bylaw number",
      forms: [
        {
          form: "LS-####",
          pattern: P("LS-?(\\d{1,4})", "i"),
          normal: ["LS-", { group: 1, unpad: true }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
      ],
      kinds: [
        { kind: "bylaw", prefix: kindPrefix("bylaw"), floor: { first: 100, system: "lake.clerk", basis: T }, basis: T },
      ],
    },
    project: {
      label: "works number",
      forms: [
        {
          form: "W-#####",
          pattern: P("W-(\\d{5})"),
          normal: ["W-", { group: 1 }],
          clean: { spaces: "remove", upper: true },
          basis: T,
        },
        { form: "##-###", pattern: P("(\\d{2})-(\\d{3})"), normal: [{ group: 1 }, "-", { group: 2 }], basis: T },
      ],
    },
    parcel: {
      label: "roll number",
      forms: [
        {
          form: "lake-roll",
          pattern: P("(\\d{3}) (\\d{3}) (\\d{3})"),
          normal: [{ group: 1 }, { group: 2 }, { group: 3 }],
          clean: { spaces: "collapse" },
          basis: T,
        },
      ],
    },
  },
  systems: [
    { origin: "lake.clerk", name: "the township clerk's register", hosts: ["clerk.lakeshore.test"], basis: T },
    { origin: "lake.finance", name: "the township finance office", hosts: ["finance.lakeshore.test"], basis: T },
  ],
  crosswalks: [
    {
      space: "project",
      forms: ["W-#####", "##-###"],
      pairs: [
        ["W-10001", "07-001"],
        ["W-10002", "07-002"],
      ],
      source: "a".repeat(64),
      basis: T,
    },
  ],
};

/** A profile that disagrees with Harbor on the ordinance floor. */
export const DISSENT = {
  id: "test-dissent",
  name: "Dissent (test)",
  covers: ["Harbor County"],
  test: true,
  spaces: {
    enactment: {
      label: "ordinance or resolution number (H.C.)",
      forms: [],
      kinds: [
        {
          kind: "ordinance",
          prefix: kindPrefix("ordinance"),
          floor: { first: 12000, system: "harbor.legis", basis: T },
          basis: T,
        },
      ],
    },
  },
  systems: [HARBOR.systems[1]],
};

/** A profile naming a kind with no measured floor. */
export const UNMEASURED = {
  id: "test-unmeasured",
  name: "Unmeasured (test)",
  covers: ["Harbor Port District"],
  test: true,
  spaces: {
    enactment: {
      label: "proclamation number",
      forms: [],
      kinds: [{ kind: "proclamation", prefix: kindPrefix("proclamation"), basis: T }],
    },
  },
};

/** The money record's identifiers, a proceeding's number, one form per person scheme and per institution scheme, and
 *  a body's and an office record's numbers, for Harbor. */
export const NEW_SPACES = {
  account: {
    label: "general ledger account",
    forms: [
      {
        form: "acct-5",
        pattern: P("(\\d{5})"),
        normal: [{ group: 1 }],
        clean: { strip: [P("acct\\.?", "i")], spaces: "remove" },
        basis: T,
      },
    ],
  },
  object: {
    label: "object code",
    forms: [
      {
        form: "obj-4",
        pattern: P("([A-Z]?\\d{4})"),
        normal: [{ group: 1 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
    ],
  },
  vendor: {
    label: "supplier number",
    forms: [
      {
        form: "V-######",
        pattern: P("V-?(\\d{1,6})"),
        normal: ["V-", { group: 1, unpad: true }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
    ],
  },
  proceeding: {
    label: "case number",
    forms: [
      {
        form: "court-case",
        pattern: P("([A-Z]{2})(\\d{2})-?(\\d{6})"),
        normal: [{ group: 1 }, { group: 2 }, "-", { group: 3 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
      {
        form: "commission-docket",
        pattern: P("([A-Z])\\.?(\\d{2})-(\\d{2})-(\\d{3})"),
        normal: [{ group: 1 }, ".", { group: 2 }, "-", { group: 3 }, "-", { group: 4 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
    ],
  },
  person: {
    label: "person scheme identifier",
    forms: [
      {
        form: "roster-person",
        pattern: P("PID(\\d{1,6})"),
        normal: ["PID", { group: 1, unpad: true }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
      {
        form: "filer",
        pattern: P("FILER(\\d{7})"),
        normal: ["FILER", { group: 1 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
      {
        form: "licence",
        pattern: P("LIC([A-Z]\\d{6})"),
        normal: ["LIC", { group: 1 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
      {
        form: "bar",
        pattern: P("SBN(\\d{1,6})"),
        normal: ["SBN", { group: 1, unpad: true }],
        clean: { strip: [P("bar\\s*no\\.?", "i")], spaces: "remove", upper: true },
        basis: T,
      },
    ],
  },
  body: {
    label: "legislative body id",
    forms: [
      {
        form: "body-id",
        pattern: P("(\\d{1,6})"),
        normal: [{ group: 1, unpad: true }],
        clean: { strip: [P("body\\s*(?:id)?\\s*", "i")], spaces: "remove" },
        basis: T,
      },
    ],
  },
  office: {
    label: "office record id",
    forms: [
      {
        form: "office-record",
        pattern: P("(\\d{1,7})"),
        normal: [{ group: 1, unpad: true }],
        clean: { strip: [P("office\\s*record\\s*(?:id)?\\s*", "i")], spaces: "remove" },
        basis: T,
      },
    ],
  },
  institution: {
    label: "institution scheme identifier",
    forms: [
      {
        form: "board-reg",
        pattern: P("BRD(\\d{1,5})"),
        normal: ["BRD", { group: 1, unpad: true }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
      {
        form: "school-code",
        pattern: P("SCH-?([A-Z]{2}\\d{4})"),
        normal: ["SCH-", { group: 1 }],
        clean: { spaces: "remove", upper: true },
        basis: T,
      },
    ],
  },
};

/** Harbor with every other space too. */
export const HARBOR_ALL = { ...HARBOR, spaces: { ...HARBOR.spaces, ...NEW_SPACES } };

/** Policy series and standard designations: a city's administrative instructions, a police department's general and
 *  special orders, a school board's policies (its normal form removing the number's padding), a company's code of
 *  conduct, a standards body's standards whose designation reads an edition, and a city's contracts. */
export const SERIES = [
  {
    source: "Harbor administrative instructions",
    kind: "policy",
    issuer: "Harbor City Administrator",
    level: "city",
    key: "harbor",
    series: { key: "ai", label: "Harbor directive" },
    cite: P("\\bA\\.?I\\.?\\s+(?<number>\\d{1,2}\\.\\d{1,3})(?:\\s*§\\s*(?<portion>\\d+(?:\\.\\d+)*))?"),
    basis: T,
  },
  {
    source: "Harbor police general orders",
    kind: "policy",
    issuer: "Harbor Police Department",
    level: "city",
    key: "harbor-pd",
    series: { key: "dgo", label: "Departmental General Order" },
    cite: P("\\bDGO\\s+(?<number>[A-Z]-\\d{1,2}(?:\\.\\d+)?)", "i"),
    normal: [{ group: 1, upper: true }],
    basis: T,
  },
  {
    source: "Harbor police special orders",
    kind: "policy",
    issuer: "Harbor Police Department",
    level: "city",
    key: "harbor-pd",
    series: { key: "so", label: "Special Order" },
    cite: P("\\bS\\.?O\\.?\\s+(?<number>\\d{4})"),
    basis: T,
  },
  {
    source: "Harbor school board policies",
    kind: "policy",
    issuer: "Harbor Unified School District Board",
    sector: "government",
    key: "harbor-usd",
    series: { key: "bp", label: "Board Policy" },
    cite: P("\\bBP\\s+(?<number>\\d{4})"),
    normal: ["BP ", { group: 1, unpad: true }],
    basis: T,
  },
  {
    source: "Tidewater Corp code of conduct",
    kind: "policy",
    issuer: "Tidewater Corp",
    sector: "company",
    key: "tidewater",
    series: { key: "coc", label: "Code of Conduct rule" },
    cite: P("\\bCOC[- ](?<number>\\d{1,3})"),
    basis: T,
  },
  {
    source: "Test Standards Association standards",
    kind: "standard",
    issuer: "Test Standards Association",
    sector: "association",
    key: "tsa",
    series: { key: "std", label: "TSA standard" },
    cite: P("\\bTSA\\s+(?<number>\\d{3,4})(?:(?:,\\s*|-)(?<edition>\\d{4})(?:\\s+edition)?)?"),
    basis: T,
  },
  {
    source: "Harbor contracts",
    kind: "contract",
    issuer: "Harbor City",
    level: "city",
    key: "harbor-k",
    series: { key: "k", label: "Contract" },
    cite: P("\\bContract\\s+No\\.\\s*(?<number>K\\d{5})"),
    basis: T,
  },
];

/** The jurisdiction the active profiles give, combined by `found/jurisdictions`; a test profile it refuses is a
 *  defect of the fixture. */
export function jurisdiction(...profiles: object[]): Jurisdiction {
  const c = combine(profiles as Profile[]);
  if (!c.ok) throw new Error(`a test profile is refused: ${JSON.stringify(c.errors)}`);
  return { view: c.view, conflicts: c.conflicts };
}

/** A profile holding the given series and nothing else. */
export const seriesProfile = (id: string, sources: readonly object[]) => ({
  id,
  name: `${id} (test)`,
  covers: [id],
  test: true,
  standard_sources: sources,
});

/** Addresses of Harbor's systems, of its mixed host, of another client of the vendor, and of its auditor. */
export const A = {
  legis: "https://api.legisvendor.test/v1/harbor/matters/10219",
  legis2: "https://harbor.legisvendor.test/LegislationDetail.aspx?ID=1",
  budget: "https://data.harbor.test/resource/budget-lines.csv?project=C329142",
  budget2: "https://data.harbor.test/api/views/budget-lines/rows.csv",
  portal: "https://data.harbor.test/resource/parcel-layer.json?apn=011-0836-017-00",
  county: "https://gis.county.test/arcgis/rest/services/Parcels/FeatureServer/0",
  www: "https://www.harbor.test/documents/budget-book.pdf",
  otherclient: "https://api.legisvendor.test/v1/elsewhere/matters/1",
  auditor: "https://auditor.harbor.test/reports/1",
};

/** Views whose sections are JSON of the wrong shape. */
const EMPTY = jurisdiction();
export const JUNK: Jurisdiction[] = [
  { view: { ...EMPTY.view, spaces: 5, systems: "x" }, conflicts: [] },
  {
    view: {
      ...EMPTY.view,
      spaces: { enactment: { forms: [null, 3, { form: "bad", pattern: { re: "(" } }], kinds: [null, { kind: 3 }] } },
      systems: [null, { origin: 5 }, { origin: "o", hosts: "h" }],
    },
    conflicts: [],
  },
  {
    view: { ...EMPTY.view, spaces: [], crosswalks: 3, mixed_hosts: [null], standard_sources: {} },
    conflicts: [],
  },
];
