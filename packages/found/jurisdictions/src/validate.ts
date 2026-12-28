// The validator: judges a profile against its shape and reports every fault by path and code. It reads no clock,
// store or network; `Intl` is consulted only for zone names and language tags.
import type { Profile, ProfileFault, ProfileFaultCode, Validation } from "../contract.ts";
import {
  apart,
  applyForm,
  basisParts,
  basisValid,
  compile,
  groupCount,
  groupNames,
  hex64Re,
  idRe,
  instant,
  isDate,
  isLocalDateTime,
  isLocale,
  isMonthDay,
  isObj,
  isPosInt,
  isReading,
  isStr,
  isTimeZone,
  isYear,
  kindRe,
  listKey,
  localeKey,
  memberTypeKey,
  minutes,
  notYetReread,
  officeKey,
  officesKey,
  oneOf,
  own,
  type Raw,
  readsAlike,
  rulingRef,
  templateIdRe,
} from "./checks.ts";
import { heldWordKeys, wordKey, wordValueOk } from "./languages/words.ts";
import { addressingKey, addressingOk } from "./legislative.ts";
import {
  amendingRelations,
  bodyLevels,
  budgetColumns,
  citationSourceKinds,
  classificationKinds,
  codeCopies,
  computationRules,
  contactHow,
  counterpartyLevels,
  dataVocabulary,
  dayCounts,
  demandCovers,
  documentWordUses,
  dutyHolders,
  evidenceStandardMax,
  factStatuses,
  fiscalNamedBy,
  fiscalPlaceholders,
  forumKinds,
  grades as gradeScale,
  idSpaces,
  issuerSectors,
  kindShapes,
  languageWordKinds,
  lawLevels,
  legalFactTriggers,
  localNameKinds,
  meetingMarkers,
  memberCapacities,
  noPerson,
  periodDirections,
  periodStarts,
  periodUnits,
  phraseMax,
  phraseMin,
  phrasingKinds,
  pointerDoesMax,
  pointerHow,
  pointerKinds,
  pointerNameMax,
  policyHeaderFields,
  receiptRules,
  receiptSetters,
  recordsHelpCitations,
  reviewKinds,
  reviewOutcomes,
  reviewRequired,
  rosterKinds,
  rosterRoles,
  rruleFreqs,
  rruleParts,
  sectionMarkers,
  sections,
  standardSourceKinds,
  templateApproval,
  templateBlanks,
  templateFields,
  templateNameMax,
  templateUses,
  tiers,
  venueFactMax,
  venueFacts,
  venueHow,
  vocabularyKeys,
  weekdays,
} from "./lists.ts";
import { addressFormFaults, areasFaults, pointsFaults, sourceFaults, townFacts, townNames } from "./localities.ts";
import { tableNamed } from "./places/table.ts";
import { registerLists } from "./registers.ts";
import { isListHeld } from "./rule-lists.ts";

/** Judges a profile, reporting every fault found; never throws. */
export function validate(profile: unknown): Validation {
  const errors: ProfileFault[] = [];
  try {
    validateInto(profile, errors);
  } catch {
    errors.push({ path: "", code: "not_a_profile" });
  }
  return errors.length === 0 ? { ok: true, profile: profile as Profile } : { ok: false, errors };
}

function validateInto(p: Raw, errors: ProfileFault[]): void {
  const err = (path: string, code: ProfileFaultCode): void => {
    errors.push({ path, code });
  };
  if (!isObj(p)) {
    err("", "not_a_profile");
    return;
  }
  const test = p.test === true;

  for (const k of Object.keys(p)) if (!oneOf(sections, k)) err(k, "unknown_section");
  if (typeof p.id !== "string" || !idRe.test(p.id)) err("id", "id_invalid");
  if (!isStr(p.name)) err("name", "name_missing");
  if (!Array.isArray(p.covers) || !p.covers.length || !p.covers.every(isStr)) err("covers", "covers_missing");
  if (own(p, "test") && typeof p.test !== "boolean") err("test", "value_invalid");

  // Whether the fact names a basis of the accepted form.
  const basis = (path: Raw, o: Raw) => {
    if (!own(o, "basis") || o.basis === undefined || o.basis === null || o.basis === "") {
      err(`${path}.basis`, "basis_missing");
      return false;
    }
    if (!basisValid(o.basis, test)) {
      err(`${path}.basis`, "basis_invalid");
      return false;
    }
    return true;
  };

  // A dated reading or, for a shipped fact whose source is not yet read again, the mark saying so.
  // canon:wenq8a — A shipped fact shows that its source has not yet been re-read until someone actually reads it again
  const readOrUnread = (b: Raw) => b === notYetReread || basisParts(b).every(isReading);

  // A calendar fact or time rule states what it rests on: `researched` on dated readings (or the mark that its source
  // is not yet read again), `ruled` on the entries recording its rulings. A fact with no source is not written, so
  // `UNMEASURED` is no basis here. In a test profile `TEST` stands for either. A time rule (a rule for counting a
  // period) or a procedure guide may also name a date to confirm by; on any other fact `confirm_by` is an unknown field.
  // canon:cgwq62 — A profile's holidays, office hours, weekend and zone are researched facts
  // canon:xxheea — A time rule is profile data with a citation, a status and a confirmation horizon, taken from a primary source
  // canon:rvfa3c — A time rule is due for re-reading 12 months after its source was last read, or earlier on a researcher's date
  const statusBasis = (path: Raw, o: Raw, confirmable = false) => {
    if (confirmable && own(o, "confirm_by") && !isDate(o.confirm_by)) err(`${path}.confirm_by`, "value_invalid");
    const ok = basis(path, o);
    if (!oneOf(factStatuses, o.status)) {
      err(`${path}.status`, "basis_invalid");
      return;
    }
    if (!ok || (test && o.basis === "TEST")) return;
    if (o.status === "researched" ? !readOrUnread(o.basis) : !basisParts(o.basis).every((x) => rulingRef.test(x)))
      err(`${path}.basis`, "basis_invalid");
  };

  // Weekly hours: a day not listed is closed, and one day's spans never overlap.
  const hours = (path: Raw, h: Raw) => {
    if (!isObj(h)) {
      err(path, "hours_invalid");
      return;
    }
    fields(path, h, ["weekly", "status", "basis"]);
    if (!Array.isArray(h.weekly)) err(`${path}.weekly`, "hours_invalid");
    else {
      const spans = new Map<Raw, Raw>();
      h.weekly.forEach((s: Raw, i: Raw) => {
        const at = `${path}.weekly[${i}]`;
        if (!isObj(s)) {
          err(at, "hours_invalid");
          return;
        }
        fields(at, s, ["day", "open", "close"]);
        const day = oneOf(weekdays, s.day) ? s.day : null;
        if (!day) err(`${at}.day`, "hours_invalid");
        const [o, c] = [minutes(s.open), minutes(s.close)];
        if (o === null) err(`${at}.open`, "hours_invalid");
        if (c === null) err(`${at}.close`, "hours_invalid");
        if (o === null || c === null) return;
        if (o >= c) {
          err(at, "hours_invalid");
          return;
        }
        if (!day) return;
        const prior = spans.get(day) || [];
        const clash = prior.find((p: Raw) => o < p.c && p.o < c);
        if (clash) err(at, "hours_invalid");
        spans.set(day, [...prior, { o, c, at }]);
      });
    }
    statusBasis(path, h);
  };

  // The levels of the bodies a fact is for, each once.
  const levelsOf = (path: Raw, v: Raw) => {
    if (!Array.isArray(v) || !v.length || new Set(v).size !== v.length) err(path, "value_invalid");
    else
      v.forEach((level: Raw, j: Raw) => {
        if (!oneOf(bodyLevels, level)) err(`${path}[${j}]`, "level_unknown");
      });
  };

  // A venue's channel facts: its daily cutoff, its outages and how receipt on a closed day is counted. What comes after
  // the cutoff is received on the next open day, and only the receipt rule says by whose closure list that is.
  const channel = (path: Raw, v: Raw) => {
    if (own(v, "cutoff")) {
      const c = v.cutoff,
        ca = `${path}.cutoff`;
      if (!isObj(c)) err(ca, "channel_invalid");
      else {
        fields(ca, c, ["time", "set_by", "citation", "status", "confirm_by", "basis"]);
        if (!oneOf(receiptSetters, c.set_by)) err(`${ca}.set_by`, "channel_invalid");
        if (minutes(c.time) === null) err(`${ca}.time`, "channel_invalid");
        if (!isStr(c.citation)) err(`${ca}.citation`, "channel_invalid");
        statusBasis(ca, c, true);
      }
    }
    if (own(v, "outages")) {
      if (!Array.isArray(v.outages)) err(`${path}.outages`, "channel_invalid");
      else
        v.outages.forEach((o: Raw, j: Raw) => {
          const oa = `${path}.outages[${j}]`;
          if (!isObj(o)) {
            err(oa, "channel_invalid");
            return;
          }
          fields(oa, o, ["from", "to", "status", "basis"]);
          const [f, t] = [instant(o.from), instant(o.to)];
          if (f === null) err(`${oa}.from`, "channel_invalid");
          if (t === null) err(`${oa}.to`, "channel_invalid");
          if (f !== null && t !== null && !(f < t)) err(oa, "channel_invalid");
          statusBasis(oa, o);
        });
    }
    if (own(v, "receipt")) {
      const r = v.receipt,
        ra = `${path}.receipt`;
      if (!isObj(r)) err(ra, "channel_invalid");
      else {
        fields(ra, r, ["rule", "closures", "set_by", "citation", "status", "confirm_by", "basis"]);
        if (!oneOf(receiptSetters, r.set_by)) err(`${ra}.set_by`, "channel_invalid");
        if (!oneOf(receiptRules, r.rule)) err(`${ra}.rule`, "channel_invalid");
        if (!closureLists.has(r.closures)) err(`${ra}.closures`, "closures_unknown");
        if (!isStr(r.citation)) err(`${ra}.citation`, "channel_invalid");
        statusBasis(ra, r, true);
      }
    } else if (own(v, "cutoff")) err(`${path}.receipt`, "channel_invalid");
  };

  // A normal form's parts: literals, or the pattern's groups by number.
  const normalParts = (path: Raw, normal: Raw, groups: Raw) => {
    if (!Array.isArray(normal) || !normal.length) {
      err(path, "normal_invalid");
      return false;
    }
    let ok = true;
    normal.forEach((part: Raw, j: Raw) => {
      if (typeof part === "string") return;
      if (
        !isObj(part) ||
        !Number.isInteger(part.group) ||
        part.group < 1 ||
        part.group > groups ||
        Object.keys(part).some((k: Raw) => !["group", "unpad", "upper", "default"].includes(k)) ||
        (own(part, "unpad") && typeof part.unpad !== "boolean") ||
        (own(part, "upper") && typeof part.upper !== "boolean") ||
        (own(part, "default") && typeof part.default !== "string")
      ) {
        ok = false;
        err(`${path}[${j}]`, "normal_invalid");
      }
    });
    return ok;
  };
  const pattern = (path: Raw, v: Raw) => {
    if (!compile(v)) err(path, "pattern_invalid");
  };
  const fields = (path: Raw, o: Raw, allowed: Raw) => {
    for (const k of Object.keys(o)) if (!allowed.includes(k)) err(`${path}.${k}`, "unknown_section");
  };
  const str = (path: string, v: unknown) => {
    if (!isStr(v)) err(path, "value_invalid");
  };
  const list = (path: string, v: unknown): Raw[] => {
    if (!Array.isArray(v)) {
      err(path, "value_invalid");
      return [];
    }
    return v;
  };
  const entry = (path: Raw, e: Raw) => {
    if (!isObj(e)) {
      err(path, "value_invalid");
      return false;
    }
    return true;
  };

  /** Bodies by name, each as the profile names it: in its `covers`, or as an office of `counterparties` or what one is
   *  within. */
  const whoseIn = (path: string, v: Raw) => {
    const offices: Raw[] = Array.isArray(p.counterparties) ? p.counterparties.filter(isObj) : [];
    const known = new Set<Raw>([
      ...(Array.isArray(p.covers) ? p.covers : []),
      ...offices.flatMap(({ body, within }: Raw) => [body, within?.label]),
    ]);
    const whose = list(path, v);
    if (whose.length === 0 && Array.isArray(v)) err(path, "value_invalid");
    whose.forEach((name: Raw, j: number) => {
      if (!isStr(name) || !known.has(name) || whose.indexOf(name) !== j) err(`${path}[${j}]`, "value_invalid");
    });
  };

  // Systems are read first, because floors, file numbers and schemes name them by origin.
  const origins = new Set<Raw>();
  const addressings = new Map<Raw, string>();
  const noPathHosts = new Map<Raw, Raw>();
  if (own(p, "systems"))
    list("systems", p.systems).forEach((s: Raw, i: Raw) => {
      const at = `systems[${i}]`;
      if (!entry(at, s)) return;
      fields(at, s, [
        "origin",
        "name",
        "hosts",
        "path",
        "links",
        "republishes",
        "provenance_stated",
        "legislative",
        "bodies",
        "whose",
        "basis",
      ]);
      if (own(s, "bodies")) levelsOf(`${at}.bodies`, s.bodies);
      if (own(s, "whose")) {
        whoseIn(`${at}.whose`, s.whose);
        // Another body's records on this one's portal are not had from the body itself.
        if (s.republishes === true) err(`${at}.whose`, "value_invalid");
      }
      str(`${at}.origin`, s.origin);
      if (isStr(s.origin)) origins.add(s.origin);
      str(`${at}.name`, s.name);
      if (!Array.isArray(s.hosts) || !s.hosts.length || !s.hosts.every((h: Raw) => isStr(h) && h === h.toLowerCase()))
        err(`${at}.hosts`, "value_invalid");
      if (own(s, "path")) pattern(`${at}.path`, s.path);
      else if (Array.isArray(s.hosts)) for (const h of s.hosts) if (typeof h === "string") noPathHosts.set(h, at);

      if (own(s, "links")) {
        if (!isObj(s.links) || !own(s.links, "item") || !own(s.links, "file")) err(`${at}.links`, "value_invalid");
        else {
          fields(`${at}.links`, s.links, ["item", "file"]);
          pattern(`${at}.links.item`, s.links.item);
          pattern(`${at}.links.file`, s.links.file);
        }
      }
      if (own(s, "republishes") && typeof s.republishes !== "boolean") err(`${at}.republishes`, "value_invalid");
      if (own(s, "provenance_stated") && typeof s.provenance_stated !== "boolean")
        err(`${at}.provenance_stated`, "value_invalid");
      if (own(s, "legislative")) {
        const l = s.legislative;
        const la = `${at}.legislative`;
        if (!addressingOk(l)) err(la, "value_invalid");
        else {
          fields(la, l, ["interface", "client", "basis"]);
          basis(la, l);
          // One origin's records are asked for in one way.
          const key = addressingKey(l);
          if ((addressings.get(s.origin) ?? key) !== key) err(la, "value_invalid");
          addressings.set(s.origin, key);
        }
      }
      basis(at, s);
    });
  if (own(p, "mixed_hosts"))
    list("mixed_hosts", p.mixed_hosts).forEach((m: Raw, i: Raw) => {
      const at = `mixed_hosts[${i}]`;
      if (!entry(at, m)) return;
      fields(at, m, ["host", "why", "basis"]);
      if (!isStr(m.host) || m.host !== m.host.toLowerCase()) err(`${at}.host`, "value_invalid");
      str(`${at}.why`, m.why);
      if (typeof m.host === "string" && noPathHosts.has(m.host)) err(`${at}.host`, "host_conflict");
      basis(at, m);
    });

  const spaceForms: Raw = {};
  if (own(p, "spaces")) {
    if (!isObj(p.spaces)) err("spaces", "value_invalid");
    else
      for (const [name, s] of Object.entries(p.spaces)) {
        const at = `spaces.${name}`;
        if (!oneOf(idSpaces, name)) {
          err(at, "unknown_space");
          continue;
        }
        if (!entry(at, s)) continue;
        fields(
          at,
          s,
          name === "enactment" ? ["label", "forms", "kinds", "publication"] : ["label", "forms", "publication"],
        );
        str(`${at}.label`, s.label);
        if (own(s, "publication")) {
          const pb = s.publication;
          if (!isObj(pb)) err(`${at}.publication`, "value_invalid");
          else {
            fields(`${at}.publication`, pb, ["published", "basis"]);
            if (typeof pb.published !== "boolean") err(`${at}.publication.published`, "value_invalid");
            basis(`${at}.publication`, pb);
          }
        }
        const names = new Set<Raw>();
        spaceForms[name] = new Map<Raw, Raw>();
        list(`${at}.forms`, s.forms).forEach((f: Raw, i: Raw) => {
          const fa = `${at}.forms[${i}]`;
          if (!entry(fa, f)) return;
          fields(fa, f, ["form", "pattern", "normal", "clean", "basis"]);
          str(`${fa}.form`, f.form);
          if (isStr(f.form)) {
            if (names.has(f.form)) err(`${fa}.form`, "duplicate_form");
            names.add(f.form);
          }
          const re = compile(f.pattern);
          if (!re) pattern(`${fa}.pattern`, f.pattern);
          const groups = re ? groupCount(re) : Infinity;
          let normalOk = normalParts(`${fa}.normal`, f.normal, groups);
          if (own(f, "clean")) {
            const c = f.clean;
            const bad =
              !isObj(c) ||
              Object.keys(c).some((k: Raw) => !["strip", "spaces", "upper"].includes(k)) ||
              (own(c, "strip") && (!Array.isArray(c.strip) || !c.strip.every((x: Raw) => compile(x)))) ||
              (own(c, "spaces") && !["remove", "collapse"].includes(c.spaces)) ||
              (own(c, "upper") && c.upper !== true);
            if (bad) {
              normalOk = false;
              err(`${fa}.clean`, "normal_invalid");
            }
          }
          basis(fa, f);
          if (isStr(f.form) && re && normalOk) spaceForms[name].set(f.form, f);
        });
        if (name === "enactment" && own(s, "kinds"))
          list(`${at}.kinds`, s.kinds).forEach((k: Raw, i: Raw) => {
            const ka = `${at}.kinds[${i}]`;
            if (!entry(ka, k)) return;
            fields(ka, k, ["kind", "prefix", "floor", "basis"]);
            str(`${ka}.kind`, k.kind);
            pattern(`${ka}.prefix`, k.prefix);
            if (own(k, "floor")) {
              const fl = k.floor;
              if (!isObj(fl)) err(`${ka}.floor`, "value_invalid");
              else {
                fields(`${ka}.floor`, fl, ["first", "system", "basis"]);
                if (!isPosInt(fl.first)) err(`${ka}.floor.first`, "value_invalid");
                if (!isStr(fl.system) || !origins.has(fl.system)) err(`${ka}.floor.system`, "system_unknown");
                basis(`${ka}.floor`, fl);
              }
            }
            basis(ka, k);
          });
      }
  }

  if (own(p, "crosswalks"))
    list("crosswalks", p.crosswalks).forEach((x: Raw, i: Raw) => {
      const at = `crosswalks[${i}]`;
      if (!entry(at, x)) return;
      fields(at, x, ["space", "forms", "pairs", "source", "basis"]);
      if (!oneOf(idSpaces, x.space)) err(`${at}.space`, "unknown_space");
      if (!own(x, "source") || x.source === "" || x.source == null) err(`${at}.source`, "crosswalk_unsourced");
      else if (typeof x.source !== "string" || !hex64Re.test(x.source)) err(`${at}.source`, "value_invalid");
      const known = spaceForms[x.space] || new Map<Raw, Raw>();
      const forms = Array.isArray(x.forms) && x.forms.length === 2 ? x.forms : null;
      if (!forms) err(`${at}.forms`, "value_invalid");
      else
        forms.forEach((f: Raw, j: Raw) => {
          if (!known.has(f)) err(`${at}.forms[${j}]`, "crosswalk_form_unknown");
        });
      list(`${at}.pairs`, x.pairs).forEach((pair: Raw, j: Raw) => {
        if (!Array.isArray(pair) || pair.length !== 2 || !pair.every((v: Raw) => typeof v === "string")) {
          err(`${at}.pairs[${j}]`, "value_invalid");
          return;
        }
        if (!forms) return;
        pair.forEach((v: Raw, n: Raw) => {
          const f = known.get(forms[n]);
          if (f && applyForm(f, v) == null) err(`${at}.pairs[${j}][${n}]`, "crosswalk_value_invalid");
        });
      });
      basis(at, x);
    });

  // The keys the body-variant map names and the profile's action kinds are read before the sections that name them.
  const variantOrgs = new Set(
    own(p, "vocabulary") && isObj(p.vocabulary) && Array.isArray(p.vocabulary.body_variants)
      ? p.vocabulary.body_variants
          .filter(isObj)
          .map((v: Raw) => v.organisation)
          .filter((o: Raw) => typeof o === "string" && kindRe.test(o))
      : [],
  );
  const variantOrg = (o: Raw) => typeof o === "string" && variantOrgs.has(o);

  const profileKinds = new Set(
    own(p, "action_kinds") && Array.isArray(p.action_kinds)
      ? p.action_kinds
          .filter((k: Raw) => isObj(k) && typeof k.kind === "string" && kindRe.test(k.kind))
          .map((k: Raw) => k.kind)
      : [],
  );
  const withoutProcedure = new Set(
    own(p, "action_kinds") && Array.isArray(p.action_kinds)
      ? p.action_kinds.filter((k: Raw) => isObj(k) && k.procedure === "none").map((k: Raw) => k.kind)
      : [],
  );
  if (own(p, "vocabulary")) {
    if (!isObj(p.vocabulary)) err("vocabulary", "value_invalid");
    else
      for (const [key, entries] of Object.entries(p.vocabulary)) {
        const at = `vocabulary.${key}`;
        if (!oneOf(vocabularyKeys, key)) {
          err(at, "unknown_vocabulary");
          continue;
        }
        const once = new Set<Raw>();
        list(at, entries).forEach((e: Raw, i: Raw) => {
          const ea = `${at}[${i}]`;
          if (!entry(ea, e)) return;
          if (own(dataVocabulary, key)) {
            fields(ea, e, (dataVocabulary as Raw)[key]);
            const name = (dataVocabulary as Raw)[key][0];
            const v = e[name];

            const k = key === "member_types" ? memberTypeKey(e) : v;
            if (key === "member_types" ? !isStr(v) : typeof v !== "string" || !kindRe.test(v))
              err(`${ea}.${name}`, "value_invalid");
            else if (once.has(k)) err(`${ea}.${name}`, "value_invalid");
            else once.add(k);
            if (key === "member_types") {
              if (!oneOf(memberCapacities, e.capacity)) err(`${ea}.capacity`, "value_invalid");
              if (own(e, "organisation") && !variantOrg(e.organisation)) err(`${ea}.organisation`, "value_invalid");
            } else {
              str(`${ea}.label`, e.label);
              str(`${ea}.citation`, e.citation);
            }

            if (key === "response_statuses" && own(e, "applies_to") && !profileKinds.has(e.applies_to))
              err(`${ea}.applies_to`, "kind_invalid");
            basis(ea, e);
            return;
          }
          if (key === "codes") {
            fields(ea, e, ["key", "label", "pattern", "copy", "sections", "basis"]);
            str(`${ea}.key`, e.key);
            str(`${ea}.label`, e.label);

            if (own(e, "copy") && !oneOf(codeCopies, e.copy)) err(`${ea}.copy`, "copy_unknown");
            if (own(e, "sections")) {
              const sc = e.sections;
              if (!isObj(sc)) err(`${ea}.sections`, "value_invalid");
              else {
                fields(`${ea}.sections`, sc, ["number", "separators", "markers"]);
                pattern(`${ea}.sections.number`, sc.number);

                if (typeof sc.separators !== "string" || /\s/.test(sc.separators))
                  err(`${ea}.sections.separators`, "value_invalid");

                if (!Array.isArray(sc.markers) || !sc.markers.every((m: Raw) => oneOf(sectionMarkers, m)))
                  err(`${ea}.sections.markers`, "value_invalid");
              }
            }
          } else if (key === "amending") {
            fields(ea, e, ["pattern", "relation", "basis"]);
            if (!oneOf(amendingRelations, e.relation)) err(`${ea}.relation`, "value_invalid");
          } else if (key === "meeting_markers") {
            fields(ea, e, ["marker", "pattern", "basis"]);
            if (!oneOf(meetingMarkers, e.marker)) err(`${ea}.marker`, "value_invalid");
          } else if (key === "body_variants") {
            fields(ea, e, ["pattern", "organisation", "basis"]);
            if (typeof e.organisation !== "string" || !kindRe.test(e.organisation))
              err(`${ea}.organisation`, "value_invalid");
          } else if (key === "roster_words") {
            fields(ea, e, ["pattern", "kind", "basis"]);
            if (own(e, "kind") && !oneOf(rosterKinds, e.kind)) err(`${ea}.kind`, "value_invalid");
          } else if (key === "roster_headers") {
            fields(ea, e, ["role", "pattern", "basis"]);
            if (!oneOf(rosterRoles, e.role)) err(`${ea}.role`, "value_invalid");
          } else if (key === "policy_headers") {
            fields(ea, e, ["field", "pattern", "basis"]);
            if (!oneOf(policyHeaderFields, e.field)) err(`${ea}.field`, "value_invalid");
          } else if (key === "budget_headers") {
            fields(ea, e, ["column", "pattern", "basis"]);
            if (!oneOf(budgetColumns, e.column)) err(`${ea}.column`, "value_invalid");
          } else if (key === "file_numbers") {
            fields(ea, e, ["pattern", "system", "basis"]);
            if (!isStr(e.system) || !origins.has(e.system)) err(`${ea}.system`, "system_unknown");
          } else if (own(documentWordUses, key)) {
            // A document word names what it marks; only a register word may name the system that prints it.
            fields(
              ea,
              e,
              key === "register_words" ? ["use", "pattern", "system", "basis"] : ["use", "pattern", "basis"],
            );
            if (!oneOf((documentWordUses as Raw)[key], e.use)) err(`${ea}.use`, "value_invalid");
            if (own(e, "system") && (!isStr(e.system) || !origins.has(e.system))) err(`${ea}.system`, "system_unknown");
          } else fields(ea, e, ["pattern", "basis"]);
          pattern(`${ea}.pattern`, e.pattern);
          basis(ea, e);
        });
      }
  }

  if (own(p, "practice")) {
    if (!isObj(p.practice)) err("practice", "value_invalid");
    else {
      fields("practice", p.practice, ["minutes_due_days"]);
      if (own(p.practice, "minutes_due_days")) {
        const m = p.practice.minutes_due_days;
        if (!isObj(m)) err("practice.minutes_due_days", "value_invalid");
        else {
          fields("practice.minutes_due_days", m, ["value", "bodies", "count", "closures", "confirm_by", "basis"]);
          levelsOf("practice.minutes_due_days.bodies", m.bodies);

          if (
            own(m, "closures") &&
            !(
              own(p, "holidays") &&
              Array.isArray(p.holidays) &&
              p.holidays.some((h: Raw) => isObj(h) && h.list === m.closures)
            )
          )
            err("practice.minutes_due_days.closures", "value_invalid");
          if (!isPosInt(m.value)) err("practice.minutes_due_days.value", "value_invalid");
          if (own(m, "count") && !oneOf(dayCounts, m.count)) err("practice.minutes_due_days.count", "count_unknown");
          if (own(m, "confirm_by") && !isDate(m.confirm_by))
            err("practice.minutes_due_days.confirm_by", "value_invalid");
          basis("practice.minutes_due_days", m);
        }
      }
    }
  }
  if (own(p, "search_terms"))
    list("search_terms", p.search_terms).forEach((t: Raw, i: Raw) => {
      const at = `search_terms[${i}]`;
      if (!entry(at, t)) return;
      fields(at, t, ["term", "basis"]);
      str(`${at}.term`, t.term);
      basis(at, t);
    });
  const lawNames = new Set<Raw>();
  // The levels of the bodies each records law binds, where it says so; and every records law by its name.
  const bound = new Map<Raw, Raw[]>();
  const recordsLaws = new Set<Raw>();
  // A records law names its first-request window by rule; it is matched once the deadlines are read.
  const lawResponses: Raw[] = [];
  if (own(p, "records_laws"))
    list("records_laws", p.records_laws).forEach((l: Raw, i: Raw) => {
      const at = `records_laws[${i}]`;
      if (!entry(at, l)) return;
      fields(at, l, ["level", "name", "citation", "binds", "stages", "requesters", "response", "basis"]);
      if (!oneOf(lawLevels, l.level)) err(`${at}.level`, "level_unknown");
      str(`${at}.name`, l.name);
      str(`${at}.citation`, l.citation);
      if (own(l, "binds")) {
        const b = l.binds;
        if (!isObj(b)) err(`${at}.binds`, "value_invalid");
        else {
          fields(`${at}.binds`, b, ["levels", "text", "citation", "status", "basis"]);
          levelsOf(`${at}.binds.levels`, b.levels);
          str(`${at}.binds.text`, b.text);
          str(`${at}.binds.citation`, b.citation);
          statusBasis(`${at}.binds`, b);
          if (Array.isArray(b.levels)) bound.set(l.name, b.levels);
        }
      }

      if (own(l, "stages")) {
        const seen = new Set<Raw>();
        if (!Array.isArray(l.stages) || !l.stages.length) err(`${at}.stages`, "value_invalid");
        else
          l.stages.forEach((st: Raw, j: Raw) => {
            const sa = `${at}.stages[${j}]`;
            if (!isObj(st)) {
              err(sa, "value_invalid");
              return;
            }
            fields(sa, st, ["stage", "label", "citation"]);
            if (typeof st.stage !== "string" || !kindRe.test(st.stage)) err(`${sa}.stage`, "value_invalid");
            else if (seen.has(st.stage)) err(`${sa}.stage`, "value_invalid");
            else seen.add(st.stage);
            str(`${sa}.label`, st.label);
            str(`${sa}.citation`, st.citation);
          });
      }
      if (own(l, "requesters")) {
        const r = l.requesters,
          ra = `${at}.requesters`;
        if (!isObj(r)) err(ra, "value_invalid");
        else {
          fields(ra, r, ["text", "citation", "status", "basis"]);
          str(`${ra}.text`, r.text);
          str(`${ra}.citation`, r.citation);
          statusBasis(ra, r);
        }
      }

      if (own(l, "response")) {
        if (!isStr(l.response)) err(`${at}.response`, "value_invalid");
        else lawResponses.push({ at: `${at}.response`, rule: l.response, law: l.name });
      }
      if (isStr(l.name)) {
        lawNames.add(l.name);
        recordsLaws.add(l.name);
      }
      basis(at, l);
    });

  if (own(p, "locale")) {
    const l = p.locale;
    if (!isObj(l)) err("locale", "value_invalid");
    else {
      fields("locale", l, ["value", "basis"]);
      if (!isLocale(l.value)) err("locale.value", "value_invalid");
      basis("locale", l);
    }
  }

  // The language the profile's documents are written in: a primary language subtag (the locale says how dates and
  // numbers are written, and is judged apart). Its words are the shared list's for it, with what the profile adds.
  // canon:kgbb6h — Stack recognizers name no place; a content type takes a jurisdiction's vocabulary from its profile, never from code
  if (own(p, "language")) {
    const l = p.language;
    if (!isObj(l)) err("language", "value_invalid");
    else {
      fields("language", l, ["value", "basis"]);
      if (typeof l.value !== "string" || !/^[a-z]{2,3}$/.test(l.value)) err("language.value", "locale_invalid");
      basis("language", l);
    }
  }
  if (own(p, "language_words")) {
    if (!isObj(p.language_words)) err("language_words", "value_invalid");
    else {
      if (!own(p, "language")) err("language_words", "value_invalid");
      for (const [kind, entries] of Object.entries(p.language_words)) {
        const at = `language_words.${kind}`;
        if (!oneOf(languageWordKinds, kind)) {
          err(at, "unknown_vocabulary");
          continue;
        }
        // A word is held once: one the shared list already holds, or one this profile gave before, is refused.
        const seen = new Set(heldWordKeys(isObj(p.language) ? p.language.value : null, kind));
        list(at, entries).forEach((e: Raw, i: Raw) => {
          const ea = `${at}[${i}]`;
          if (!entry(ea, e)) return;
          fields(ea, e, ["pattern", "value", "basis"]);
          pattern(`${ea}.pattern`, e.pattern);
          // A reader composes the word into a pattern of its own, whose flags are the reader's.
          if (!kind.endsWith("_phrases") && compile(e.pattern) && !readsAlike(e.pattern.re))
            err(`${ea}.pattern`, "pattern_invalid");
          if (!wordValueOk(kind, e.value)) err(`${ea}.value`, "value_invalid");
          if (seen.has(wordKey(e))) err(ea, "duplicate_word");
          seen.add(wordKey(e));
          basis(ea, e);
        });
      }
    }
  }

  const zone = (path: Raw, z: Raw) => {
    if (!isObj(z)) {
      err(path, "value_invalid");
      return;
    }
    fields(path, z, ["value", "status", "basis"]);
    if (!isTimeZone(z.value)) err(`${path}.value`, "value_invalid");
    statusBasis(path, z);
  };
  if (own(p, "time_zone")) zone("time_zone", p.time_zone);

  const amountOf = (path: Raw, a: Raw) => {
    if (
      !isObj(a) ||
      Object.keys(a).some((k: Raw) => k !== "amount" && k !== "units") ||
      !isPosInt(a.amount) ||
      !oneOf(periodUnits, a.units)
    )
      err(path, "value_invalid");
  };

  const computationKeys = new Set<Raw>();
  if (own(p, "computation"))
    list("computation", p.computation).forEach((c: Raw, i: Raw) => {
      const at = `computation[${i}]`;
      if (!entry(at, c)) return;
      fields(at, c, ["key", "rule", "citation", "status", "confirm_by", "basis"]);
      if (typeof c.key !== "string" || !kindRe.test(c.key)) err(`${at}.key`, "value_invalid");
      else if (computationKeys.has(c.key)) err(`${at}.key`, "value_invalid");
      else computationKeys.add(c.key);
      if (!oneOf(computationRules, c.rule)) err(`${at}.rule`, "value_invalid");
      str(`${at}.citation`, c.citation);
      statusBasis(at, c, true);
    });
  // The named closure lists, read before the deadlines and practice that count on them.
  const closureLists = new Set(
    own(p, "holidays") && Array.isArray(p.holidays)
      ? p.holidays
          .filter((h: Raw) => isObj(h) && typeof h.list === "string" && kindRe.test(h.list))
          .map((h: Raw) => h.list)
      : [],
  );
  if (own(p, "weekend")) {
    const w = p.weekend;
    if (!isObj(w)) err("weekend", "weekend_invalid");
    else {
      fields("weekend", w, ["days", "citation", "status", "basis"]);
      if (
        !Array.isArray(w.days) ||
        !w.days.length ||
        !w.days.every((d: Raw) => oneOf(weekdays, d)) ||
        new Set(w.days).size !== w.days.length
      )
        err("weekend.days", "weekend_invalid");
      else if (w.days.length === weekdays.length) err("weekend.days", "weekend_invalid");
      str("weekend.citation", w.citation);
      statusBasis("weekend", w);
    }
  }
  // canon:twx33c — Rules, calendars, vocabularies, encodings and identifier forms are profile data with citations
  if (own(p, "week_start")) {
    const w = p.week_start;
    if (!isObj(w)) err("week_start", "week_start_invalid");
    else {
      fields("week_start", w, ["day", "citation", "status", "basis"]);
      if (!oneOf(weekdays, w.day)) err("week_start.day", "week_start_invalid");
      str("week_start.citation", w.citation);
      statusBasis("week_start", w);
    }
  }

  const codeKeys = new Set(
    own(p, "vocabulary") && isObj(p.vocabulary) && Array.isArray(p.vocabulary.codes)
      ? p.vocabulary.codes.filter(isObj).map((c: Raw) => c.key)
      : [],
  );
  const families = new Set<Raw>();
  if (own(p, "standard_sources"))
    list("standard_sources", p.standard_sources).forEach((s: Raw, i: Raw) => {
      const at = `standard_sources[${i}]`;
      if (!entry(at, s)) return;
      fields(at, s, [
        "source",
        "kind",
        "issuer",
        "sector",
        "level",
        "cite",
        "code",
        "key",
        "series",
        "normal",
        "publication",
        "basis",
      ]);
      if (own(s, "key") && (typeof s.key !== "string" || !idRe.test(s.key))) err(`${at}.key`, "value_invalid");
      // Whether a body publishes its contract or purchase order numbers is marked on its contracts source alone.
      // canon:w836t9 — Where a city publishes no contract or PO numbers, that space reads "unpublished at source"
      if (own(s, "publication")) {
        const pb = s.publication;
        if (!isObj(pb) || s.kind !== "contract") err(`${at}.publication`, "value_invalid");
        else {
          fields(`${at}.publication`, pb, ["published", "basis"]);
          if (typeof pb.published !== "boolean") err(`${at}.publication.published`, "value_invalid");
          basis(`${at}.publication`, pb);
        }
      }
      str(`${at}.source`, s.source);
      str(`${at}.issuer`, s.issuer);
      // A contracts source is never a norm (`dmshf0`), so an action kind's law may not name one.
      if (isStr(s.source) && s.kind !== "contract") lawNames.add(s.source);
      if (!oneOf(citationSourceKinds, s.kind)) err(`${at}.kind`, "source_kind_unknown");

      const levelled = !["policy", "commitment", "standard", "contract"].includes(s.kind);
      if (own(s, "level") || levelled) {
        if (!oneOf(lawLevels, s.level)) err(`${at}.level`, "level_unknown");
      }
      if (own(s, "sector")) {
        if (!oneOf(issuerSectors, s.sector)) err(`${at}.sector`, "sector_unknown");
        else if (own(s, "level") && s.sector !== "government") err(`${at}.sector`, "value_invalid");
      } else if (!levelled && !own(s, "level")) err(`${at}.sector`, "sector_unknown");
      const cite = compile(s.cite);
      pattern(`${at}.cite`, s.cite);
      if (own(s, "code") && !codeKeys.has(s.code)) err(`${at}.code`, "code_unknown");

      if (own(s, "series")) {
        const sr = s.series,
          sa = `${at}.series`;
        if (!isObj(sr)) err(sa, "series_invalid");
        else {
          fields(sa, sr, ["key", "label"]);
          if (typeof sr.key !== "string" || !kindRe.test(sr.key)) err(`${sa}.key`, "series_invalid");
          if (!isStr(sr.label)) err(`${sa}.label`, "series_invalid");
          if (!own(s, "key")) err(sa, "series_invalid");
          else if (typeof s.key === "string" && typeof sr.key === "string") {
            const k = `${s.key}\u0000${sr.key}`;
            if (families.has(k)) err(sa, "series_invalid");
            families.add(k);
          }
        }
        if (cite) {
          const names = groupNames(cite);
          if (!names.includes("number")) err(`${at}.cite`, "series_invalid");
          if (names.includes("edition") && s.kind !== "standard") err(`${at}.cite`, "series_invalid");
        }
      }

      if (own(s, "normal")) {
        if (!own(s, "series")) err(`${at}.normal`, "series_invalid");
        normalParts(`${at}.normal`, s.normal, cite ? groupCount(cite) : Infinity);
      }
      basis(at, s);
    });
  const roles = new Set<Raw>();
  const bodies = new Set<Raw>();
  const offices = new Set<Raw>();

  const schemeKinds = new Map(
    own(p, "identifier_schemes") && Array.isArray(p.identifier_schemes)
      ? p.identifier_schemes
          .filter((x: Raw) => isObj(x) && isStr(x.scheme) && Array.isArray(x.entity_kinds))
          .map((x: Raw) => [x.scheme, x.entity_kinds])
      : [],
  );
  // canon:k6ra6a — Identifier schemes are profile data, and a scheme identifier resolves a reference at grade A
  const identifier = (path: Raw, x: Raw, kind: Raw) => {
    if (!isObj(x)) {
      err(path, "scheme_invalid");
      return;
    }
    fields(path, x, ["scheme", "id"]);
    if (!schemeKinds.has(x.scheme)) err(`${path}.scheme`, "scheme_invalid");
    else if (!schemeKinds.get(x.scheme).includes(kind)) err(`${path}.scheme`, "scheme_invalid");
    if (!isStr(x.id)) err(`${path}.id`, "scheme_invalid");
  };
  if (own(p, "counterparties"))
    list("counterparties", p.counterparties).forEach((c: Raw, i: Raw) => {
      const at = `counterparties[${i}]`;
      if (!entry(at, c)) return;
      fields(at, c, [
        "role",
        "body",
        "level",
        "elected",
        "oversight",
        "hours",
        "time_zone",
        "ids",
        "within",
        "organisation",
        "basis",
      ]);
      if (own(c, "time_zone")) zone(`${at}.time_zone`, c.time_zone);

      if (own(c, "ids")) {
        if (!isObj(c.ids) || !Object.keys(c.ids).length) err(`${at}.ids`, "value_invalid");
        else {
          fields(`${at}.ids`, c.ids, ["office", "body"]);
          for (const k of ["office", "body"]) if (own(c.ids, k)) identifier(`${at}.ids.${k}`, c.ids[k], k);
        }
      }
      if (own(c, "within")) {
        const w = c.within,
          wa = `${at}.within`;
        if (!isObj(w)) err(wa, "value_invalid");
        else {
          fields(wa, w, ["label", "kind", "ids"]);
          str(`${wa}.label`, w.label);
          if (typeof w.kind !== "string" || !kindRe.test(w.kind)) err(`${wa}.kind`, "value_invalid");
          if (!Array.isArray(w.ids)) err(`${wa}.ids`, "value_invalid");
          else w.ids.forEach((x: Raw, j: Raw) => identifier(`${wa}.ids[${j}]`, x, w.kind));
        }
      }
      if (own(c, "organisation")) {
        if (typeof c.organisation !== "string" || !kindRe.test(c.organisation))
          err(`${at}.organisation`, "value_invalid");
        else if (!variantOrg(c.organisation)) err(`${at}.organisation`, "value_invalid");
      }
      str(`${at}.role`, c.role);
      str(`${at}.body`, c.body);
      if (isStr(c.role)) roles.add(c.role);
      if (isStr(c.body)) bodies.add(c.body);
      if (isStr(c.role) && isStr(c.body)) offices.add(`${c.role}\u0000${c.body}`);
      if (own(c, "hours")) hours(`${at}.hours`, c.hours);
      if (!oneOf(counterpartyLevels, c.level)) err(`${at}.level`, "level_unknown");
      if (typeof c.elected !== "boolean") err(`${at}.elected`, "value_invalid");
      if (own(c, "oversight") && typeof c.oversight !== "boolean") err(`${at}.oversight`, "value_invalid");
      basis(at, c);
    });
  const isOffice = (v: Raw) =>
    isObj(v) &&
    Object.keys(v).every((k: Raw) => k === "role" || k === "body") &&
    offices.has(`${v.role}\u0000${v.body}`);
  const kinds = new Set<Raw>();
  const tier23 = new Set<Raw>();
  const venueKinds = new Set<Raw>();
  const templateIds = new Set<Raw>();

  // canon:mnvwe4 — Each profile carries a starter set of templates, labeled as needing competent review before filing until a lawyer has reviewed them
  // canon:s8rx2c — Filing template
  const templateOf = (ta: Raw, t: Raw, k: Raw, inList: Raw) => {
    if (!isObj(t)) err(ta, "template_unattributed");
    else {
      fields(ta, t, [...templateFields, ...templateApproval, "name", ...(inList ? ["purpose"] : [])]);
      const lacks = (f: string) => !own(t, f) || t[f] === undefined || t[f] === null;
      for (const f of templateFields) if (lacks(f)) err(`${ta}.${f}`, "template_unattributed");
      // An approval is optional, and half of one is refused at the half that is missing.
      if (templateApproval.some((f) => own(t, f)))
        for (const f of templateApproval) if (lacks(f)) err(`${ta}.${f}`, "template_unattributed");
      const bad = (f: string) => {
        if (own(t, f) && t[f] !== undefined && t[f] !== null) err(`${ta}.${f}`, "value_invalid");
      };
      if (!(typeof t.id === "string" && templateIdRe.test(t.id))) bad("id");
      else if (templateIds.has(t.id)) err(`${ta}.id`, "value_invalid");
      else templateIds.add(t.id);
      if (!isPosInt(t.version)) bad("version");
      if (!oneOf(templateUses, t.use)) bad("use");
      if (!isStr(t.text) || [...t.text.matchAll(/\{\{(.*?)\}\}/gs)].some(([, name]) => !oneOf(templateBlanks, name)))
        bad("text");
      if (typeof t.notes !== "string") bad("notes");
      if (!isStr(t.authored_by)) bad("authored_by");
      // Whoever approves or reviews is a person, and not the one who wrote it.
      const isAnother = (name: Raw) =>
        isStr(name) && name.trim() !== noPerson && !(isStr(t.authored_by) && name.trim() === t.authored_by.trim());
      if (!isAnother(t.approved_by)) bad("approved_by");
      if (!Array.isArray(t.contributors) || !t.contributors.every(isStr)) bad("contributors");
      if (!isDate(t.approved_at)) bad("approved_at");
      if (!Array.isArray(t.reviews)) bad("reviews");
      else
        t.reviews.forEach((r: Raw, j: Raw) => {
          const ra = `${ta}.reviews[${j}]`;
          if (!isObj(r)) {
            err(ra, "value_invalid");
            return;
          }
          fields(ra, r, [...reviewRequired, "organisation", "credential"]);
          for (const f of reviewRequired)
            if (!own(r, f) || r[f] === undefined || r[f] === null) err(`${ra}.${f}`, "template_unattributed");
          const rbad = (f: string, ok: boolean) => {
            if (own(r, f) && r[f] !== undefined && r[f] !== null && !ok) err(`${ra}.${f}`, "value_invalid");
          };
          rbad("reviewer", isAnother(r.reviewer));
          rbad("kind", oneOf(reviewKinds, r.kind));
          rbad("version", isPosInt(r.version) && !(isPosInt(t.version) && r.version > t.version));
          rbad("scope", isStr(r.scope));
          rbad("whole", typeof r.whole === "boolean");
          rbad("outcome", oneOf(reviewOutcomes, r.outcome));
          rbad("at", isDate(r.at));
          rbad("organisation", isStr(r.organisation));
          rbad("credential", isStr(r.credential));
        });
      if (own(t, "basis") && t.basis !== undefined && t.basis !== null) {
        if (
          !(test && t.basis === "TEST") &&
          !(typeof t.basis === "string" && t.basis !== "" && basisParts(t.basis).every((x: Raw) => rulingRef.test(x)))
        )
          err(`${ta}.basis`, "basis_invalid");
      }
      if (t.use === "file" && k.tier === 3) err(ta, "template_tier3");
    }
    if (isObj(t) && (inList || own(t, "name"))) {
      if (!isStr(t.name) || t.name.length > templateNameMax || /[\r\n]/.test(t.name))
        err(`${ta}.name`, "value_invalid");
    }
    // Each source is one that was read, so its basis is a dated reading and never a ruling.
    // canon:dt1s1b — A profile fact's basis is a dated reading of its source, or the entry recording the ruling it rests on
    if (isObj(t) && own(t, "sources") && t.sources !== undefined && t.sources !== null) {
      if (!Array.isArray(t.sources) || !t.sources.length) err(`${ta}.sources`, "value_invalid");
      else
        t.sources.forEach((x: Raw, j: Raw) => {
          const sa = `${ta}.sources[${j}]`;
          if (!isObj(x) || !isStr(x.citation)) {
            err(sa, "value_invalid");
            return;
          }
          fields(sa, x, ["citation", "basis"]);
          if (basis(sa, x) && !(test && x.basis === "TEST") && !readOrUnread(x.basis))
            err(`${sa}.basis`, "basis_invalid");
        });
    }
  };
  // The records laws each kind names: its venue and its deadlines say whose body they are for, and are for none that
  // those laws don't bind. A deadline that some of them name as their window is held to those alone.
  const asked = new Map<Raw, Raw[]>();
  const bodiesOf = (at: Raw, fact: Raw, kind: Raw) => {
    const path = `${at}.bodies`;
    const v = fact.bodies;
    if (own(fact, "bodies")) levelsOf(path, v);
    const laws = asked.get(kind) ?? [];
    if (!laws.length) return;
    if (!own(fact, "bodies")) {
      err(path, "laws_apart");
      return;
    }
    const its = laws.filter((law) => lawResponses.some((r) => r.law === law && r.rule === fact.rule));
    const held = its.length ? its : laws;
    // A law that doesn't say whom it binds is refused where the kind names it, and holds nothing here.
    if (!Array.isArray(v) || held.some((law) => !bound.has(law))) return;
    const levels = held.flatMap((law) => bound.get(law) ?? []);
    if (v.some((level: Raw) => !levels.includes(level))) err(path, "laws_apart");
  };
  if (own(p, "action_kinds"))
    list("action_kinds", p.action_kinds).forEach((k: Raw, i: Raw) => {
      const at = `action_kinds[${i}]`;
      if (!entry(at, k)) return;
      fields(at, k, [
        "kind",
        "label",
        "tier",
        "laws",
        "venue",
        "template",
        "templates",
        "advisory",
        "evidence",
        "shape",
        "procedure",
        "basis",
      ]);
      if (own(k, "procedure") && k.procedure !== "none") err(`${at}.procedure`, "value_invalid");
      if (typeof k.kind !== "string" || !kindRe.test(k.kind)) err(`${at}.kind`, "kind_invalid");
      else if (kinds.has(k.kind)) err(`${at}.kind`, "duplicate_kind");
      else {
        kinds.add(k.kind);
        if (k.tier === 2 || k.tier === 3) tier23.add(k.kind);
      }
      str(`${at}.label`, k.label);
      if (own(k, "tier") && !oneOf(tiers, k.tier)) err(`${at}.tier`, "tier_invalid");
      if (own(k, "laws"))
        list(`${at}.laws`, k.laws).forEach((l: Raw, j: Raw) => {
          if (!lawNames.has(l)) err(`${at}.laws[${j}]`, "law_unknown");
        });
      // canon:70tr0q — A records request's due date cites a governing law, and every law that governs the body and the request is named
      const named: Raw[] = (Array.isArray(k.laws) ? k.laws : []).filter((l: Raw) => recordsLaws.has(l));
      if (named.some((l) => !bound.has(l)) || apart(named.flatMap((l) => (bound.has(l) ? [bound.get(l)] : []))))
        err(`${at}.laws`, "laws_apart");
      asked.set(k.kind, named);
      if (own(k, "venue")) {
        const v = k.venue;
        if (!isObj(v)) err(`${at}.venue`, "value_invalid");
        else {
          // canon:8ghvb1 — Undetermined is a first-class answer
          const untold = own(v, "undetermined");
          fields(`${at}.venue`, v, [
            ...(untold
              ? ["undetermined", "citation"]
              : ["name", "how", "office", "hours", "time_zone", "cutoff", "outages", "facts"]),
            "bodies",
            "receipt",
            "basis",
          ]);
          if (untold) {
            str(`${at}.venue.undetermined`, v.undetermined);
            str(`${at}.venue.citation`, v.citation);
          } else {
            str(`${at}.venue.name`, v.name);
            if (!oneOf(venueHow, v.how)) err(`${at}.venue.how`, "value_invalid");
          }
          if (own(v, "office") && !isOffice(v.office)) err(`${at}.venue.office`, "office_unknown");
          bodiesOf(`${at}.venue`, v, k.kind);
          if (own(v, "hours")) hours(`${at}.venue.hours`, v.hours);
          if (own(v, "time_zone")) zone(`${at}.venue.time_zone`, v.time_zone);

          if (own(v, "facts")) {
            const named = new Set<Raw>();
            list(`${at}.venue.facts`, v.facts).forEach((f: Raw, j: Raw) => {
              const fa = `${at}.venue.facts[${j}]`;
              if (!entry(fa, f)) return;
              fields(fa, f, ["fact", "value", "amount", "citation", "status", "basis"]);
              if (!oneOf(venueFacts, f.fact)) err(`${fa}.fact`, "value_invalid");
              else if (named.has(f.fact)) err(`${fa}.fact`, "value_invalid");
              else named.add(f.fact);
              if (!isStr(f.value) || f.value.length > venueFactMax) err(`${fa}.value`, "value_invalid");
              if (own(f, "amount")) amountOf(`${fa}.amount`, f.amount);
              str(`${fa}.citation`, f.citation);
              statusBasis(fa, f);
            });
          }
          channel(`${at}.venue`, v);
          basis(`${at}.venue`, v);
          if (typeof k.kind === "string" && !untold) venueKinds.add(k.kind);
        }
      }

      if (own(k, "template")) templateOf(`${at}.template`, k.template, k, false);
      if (own(k, "templates")) {
        if (own(k, "template")) err(`${at}.templates`, "value_invalid");
        if (!Array.isArray(k.templates) || !k.templates.length) err(`${at}.templates`, "value_invalid");
        else {
          const purposes = new Set<Raw>();
          k.templates.forEach((t: Raw, j: Raw) => {
            const ta = `${at}.templates[${j}]`;
            templateOf(ta, t, k, true);
            if (!isObj(t)) return;
            if (typeof t.purpose !== "string" || !kindRe.test(t.purpose)) err(`${ta}.purpose`, "value_invalid");
            else if (purposes.has(t.purpose)) err(`${ta}.purpose`, "value_invalid");
            else purposes.add(t.purpose);
          });
        }
      }

      if (own(k, "shape") && !oneOf(kindShapes, k.shape)) err(`${at}.shape`, "kind_invalid");
      if (own(k, "advisory")) {
        if (!isStr(k.advisory)) err(`${at}.advisory`, "value_invalid");
        if (k.tier !== 2) err(`${at}.advisory`, "advisory_not_tier2");
      }

      if (own(k, "evidence")) {
        const ev = k.evidence;
        const ea = `${at}.evidence`;
        if (!isObj(ev)) err(ea, "value_invalid");
        else {
          fields(ea, ev, ["standard", "accepts", "contestable", "basis"]);
          if (!own(ev, "standard") || ev.standard === undefined || ev.standard === null || ev.standard === "")
            err(`${ea}.standard`, "evidence_no_standard");
          else if (!isStr(ev.standard) || ev.standard.length > evidenceStandardMax)
            err(`${ea}.standard`, "value_invalid");
          const grades = (path: Raw, v: Raw) =>
            v.forEach((g: Raw, j: Raw) => {
              const ga = `${path}[${j}]`;
              if (!isObj(g)) {
                err(ga, "value_invalid");
                return;
              }
              fields(ga, g, ["grade", "coattested"]);
              if (!oneOf(gradeScale, g.grade)) err(`${ga}.grade`, "grade_unknown");
              if (own(g, "coattested") && typeof g.coattested !== "boolean") err(`${ga}.coattested`, "value_invalid");
            });
          if (!own(ev, "accepts") || (Array.isArray(ev.accepts) && !ev.accepts.length))
            err(`${ea}.accepts`, "evidence_no_standard");
          else if (!Array.isArray(ev.accepts)) err(`${ea}.accepts`, "value_invalid");
          else grades(`${ea}.accepts`, ev.accepts);
          if (own(ev, "contestable")) grades(`${ea}.contestable`, list(`${ea}.contestable`, ev.contestable));
          basis(ea, ev);
        }
      }
      basis(at, k);
    });

  if (own(p, "deadlines"))
    list("deadlines", p.deadlines).forEach((d: Raw, i: Raw) => {
      const at = `deadlines[${i}]`;
      if (!entry(at, d)) return;
      fields(at, d, [
        "rule",
        "applies_to",
        "bodies",
        "units",
        "amount",
        "days",
        "count",
        "direction",
        "starts",
        "starter",
        "roll",
        "closures",
        "computation",
        "extension",
        "amended",
        "tolling",
        "start_delay",
        "observed",
        "office_closures",
        "applies_on",
        "due_at",
        "owed_by",
        "consequence",
        "defends",
        "citation",
        "status",
        "confirm_by",
        "label",
        "basis",
      ]);
      str(`${at}.rule`, d.rule);

      if (own(d, "label")) str(`${at}.label`, d.label);
      if (d.applies_to !== "claim" && !kinds.has(d.applies_to)) err(`${at}.applies_to`, "deadline_kind_unknown");
      bodiesOf(at, d, d.applies_to);
      // A period written `days: n` with neither units nor amount reads as `units: "days", amount: n`.
      const shortForm = own(d, "days") && !own(d, "units") && !own(d, "amount");
      if (shortForm) {
        if (!isPosInt(d.days)) err(`${at}.days`, "value_invalid");
      } else {
        if (own(d, "days")) err(`${at}.days`, "value_invalid");
        if (!oneOf(periodUnits, d.units)) err(`${at}.units`, "unit_unknown");
        if (!isPosInt(d.amount)) err(`${at}.amount`, "value_invalid");
      }
      const units = shortForm ? "days" : d.units;
      if (own(d, "count")) {
        if (!oneOf(dayCounts, d.count)) err(`${at}.count`, "count_unknown");
        else if (units !== "days") err(`${at}.count`, "unit_unknown");
      }
      if (own(d, "direction") && !oneOf(periodDirections, d.direction)) err(`${at}.direction`, "direction_unknown");
      if (!oneOf(periodStarts, d.starts)) err(`${at}.starts`, "anchor_unknown");

      if (d.starts === "third_party") {
        if (!isOffice(d.starter)) err(`${at}.starter`, "anchor_unknown");
      } else if (own(d, "starter")) err(`${at}.starter`, "value_invalid");

      if (own(d, "owed_by") && !oneOf(dutyHolders, d.owed_by)) err(`${at}.owed_by`, "value_invalid");
      if (own(d, "consequence")) {
        const c = d.consequence;
        if (!isObj(c)) err(`${at}.consequence`, "value_invalid");
        else {
          fields(`${at}.consequence`, c, ["text", "citation"]);
          str(`${at}.consequence.text`, c.text);
          str(`${at}.consequence.citation`, c.citation);
        }
      }
      if (own(d, "defends") && d.defends !== true) err(`${at}.defends`, "value_invalid");
      if (own(d, "roll") && typeof d.roll !== "boolean") err(`${at}.roll`, "value_invalid");
      if (own(d, "closures") && !closureLists.has(d.closures)) err(`${at}.closures`, "closures_unknown");
      if (own(d, "computation") && !computationKeys.has(d.computation)) err(`${at}.computation`, "computation_unknown");
      // An extension or a delay of the start: so many days, when, and its citation.
      const extension = (xa: string, x: Raw) => {
        if (!isObj(x)) err(xa, "value_invalid");
        else {
          fields(xa, x, ["days", "count", "when", "citation"]);
          if (!isPosInt(x.days)) err(`${xa}.days`, "value_invalid");
          if (!oneOf(dayCounts, x.count)) err(`${xa}.count`, "count_unknown");
          str(`${xa}.when`, x.when);
          if (own(x, "citation")) str(`${xa}.citation`, x.citation);
        }
      };
      if (own(d, "extension")) extension(`${at}.extension`, d.extension);
      // canon:8ghvb1 — Undetermined is a first-class answer
      if (own(d, "start_delay")) extension(`${at}.start_delay`, d.start_delay);
      if (own(d, "amended")) {
        const m = d.amended;
        const ma = `${at}.amended`;
        if (!isObj(m)) err(ma, "value_invalid");
        else {
          fields(ma, m, ["from", "amount", "count", "business_days", "extension", "citation", "status", "basis"]);
          if (!isDate(m.from)) err(`${ma}.from`, "value_invalid");
          if (own(m, "business_days") && (m.business_days !== "unstated" || m.count !== "business"))
            err(`${ma}.business_days`, "value_invalid");
          if (own(m, "amount") && !isPosInt(m.amount)) err(`${ma}.amount`, "value_invalid");
          if (own(m, "count")) {
            if (!oneOf(dayCounts, m.count)) err(`${ma}.count`, "count_unknown");
            else if (units !== "days") err(`${ma}.count`, "unit_unknown");
          }
          if (own(m, "extension")) extension(`${ma}.extension`, m.extension);
          str(`${ma}.citation`, m.citation);
          statusBasis(ma, m);
        }
      }
      if (own(d, "tolling"))
        list(`${at}.tolling`, d.tolling).forEach((t: Raw, j: Raw) => {
          const ta = `${at}.tolling[${j}]`;
          if (!entry(ta, t)) return;
          fields(ta, t, ["when", "citation"]);
          str(`${ta}.when`, t.when);
          str(`${ta}.citation`, t.citation);
        });

      if (own(d, "observed")) {
        const o = d.observed;
        if (!isObj(o)) err(`${at}.observed`, "value_invalid");
        else {
          fields(`${at}.observed`, o, ["closures", "bodies", "status", "confirm_by", "basis"]);
          if (!closureLists.has(o.closures)) err(`${at}.observed.closures`, "closures_unknown");
          // A deadline for the bodies of one level says by that whose practice it is; for more, the practice must say.
          const its: Raw[] | null = Array.isArray(d.bodies) ? d.bodies : null;
          if (own(o, "bodies")) {
            levelsOf(`${at}.observed.bodies`, o.bodies);
            if (its && Array.isArray(o.bodies) && o.bodies.some((level: Raw) => !its.includes(level)))
              err(`${at}.observed.bodies`, "value_invalid");
          } else if (its && its.length > 1) err(`${at}.observed.bodies`, "value_invalid");
          statusBasis(`${at}.observed`, o, true);
        }
      }

      // An office's own closed days move a last day, so there must be one that rolls, and each level has one list.
      if (own(d, "office_closures")) {
        const oa = `${at}.office_closures`;
        const its: Raw[] | null = Array.isArray(d.bodies) ? d.bodies : null;
        const told = new Set<Raw>();
        if (d.roll !== true) err(oa, "value_invalid");
        list(oa, d.office_closures).forEach((o: Raw, j: Raw) => {
          const ea = `${oa}[${j}]`;
          if (!entry(ea, o)) return;
          fields(ea, o, ["bodies", "closures", "citation", "status", "confirm_by", "basis"]);
          levelsOf(`${ea}.bodies`, o.bodies);
          if (Array.isArray(o.bodies))
            for (const level of o.bodies) {
              if (told.has(level) || (its && !its.includes(level))) err(`${ea}.bodies`, "value_invalid");
              told.add(level);
            }
          if (!closureLists.has(o.closures)) err(`${ea}.closures`, "closures_unknown");
          str(`${ea}.citation`, o.citation);
          statusBasis(ea, o, true);
        });
      }

      if (
        own(d, "applies_on") &&
        (!Array.isArray(d.applies_on) ||
          !d.applies_on.length ||
          !d.applies_on.every((x: Raw) => oneOf(weekdays, x)) ||
          new Set(d.applies_on).size !== d.applies_on.length)
      )
        err(`${at}.applies_on`, "value_invalid");
      if (own(d, "due_at") && d.due_at !== "close_of_business" && minutes(d.due_at) === null)
        err(`${at}.due_at`, "value_invalid");
      str(`${at}.citation`, d.citation);
      statusBasis(at, d, true);
    });

  // A law's window is one of a records request that names the law, where any does.
  const requests: Raw[] = (Array.isArray(p.action_kinds) ? p.action_kinds : []).filter(
    (k: Raw) => isObj(k) && (k.kind === "records_request" || k.shape === "records_request"),
  );
  const asksUnder = (law: Raw): Raw[] => {
    const naming = requests.filter((k: Raw) => Array.isArray(k.laws) && k.laws.includes(law));
    return (naming.length ? naming : requests).map((k: Raw) => k.kind);
  };
  for (const r of lawResponses) {
    const kindsAsking = asksUnder(r.law);
    const hit = Array.isArray(p.deadlines)
      ? p.deadlines.find((d: Raw) => isObj(d) && d.rule === r.rule && kindsAsking.includes(d.applies_to))
      : null;
    if (!hit) err(r.at, "value_invalid");
  }

  if (own(p, "legal_organisations"))
    list("legal_organisations", p.legal_organisations).forEach((o: Raw, i: Raw) => {
      const at = `legal_organisations[${i}]`;
      if (!entry(at, o)) return;
      fields(at, o, ["name", "evaluates", "defends", "contacts", "basis"]);
      str(`${at}.name`, o.name);

      if (own(o, "defends") && typeof o.defends !== "boolean") err(`${at}.defends`, "value_invalid");
      if (own(o, "evaluates") && !Array.isArray(o.evaluates)) err(`${at}.evaluates`, "value_invalid");
      else if (Array.isArray(o.evaluates))
        o.evaluates.forEach((k: Raw, j: Raw) => {
          if (!tier23.has(k)) err(`${at}.evaluates[${j}]`, "org_kind_unknown");
        });
      if (!(Array.isArray(o.evaluates) && o.evaluates.length) && o.defends !== true)
        err(`${at}.evaluates`, "org_purpose_missing");
      if (!Array.isArray(o.contacts) || !o.contacts.length) err(`${at}.contacts`, "contact_invalid");
      else
        o.contacts.forEach((c: Raw, j: Raw) => {
          const ca = `${at}.contacts[${j}]`;
          if (!isObj(c)) {
            err(ca, "contact_invalid");
            return;
          }
          fields(ca, c, ["how", "value"]);
          if (!oneOf(contactHow, c.how)) err(`${ca}.how`, "contact_invalid");
          if (!isStr(c.value)) err(`${ca}.value`, "contact_invalid");
        });
      basis(at, o);
    });

  // A year is listed once for all offices and once for each distinct set of offices, in each closure list.
  if (own(p, "holidays")) {
    const years = new Set<Raw>();
    list("holidays", p.holidays).forEach((h: Raw, i: Raw) => {
      const at = `holidays[${i}]`;
      if (!entry(at, h)) return;
      fields(at, h, ["year", "list", "citation", "offices", "days", "status", "basis"]);

      let key = "";
      if (own(h, "list")) {
        if (typeof h.list !== "string" || !kindRe.test(h.list)) err(`${at}.list`, "holiday_invalid");
        str(`${at}.citation`, h.citation);
      } else if (own(h, "citation")) str(`${at}.citation`, h.citation);
      if (own(h, "offices")) {
        if (!Array.isArray(h.offices) || !h.offices.length) {
          err(`${at}.offices`, "holiday_invalid");
          key = `\u0002${i}`;
        } else {
          const seenOffices = new Set<Raw>();
          h.offices.forEach((o: Raw, j: Raw) => {
            const oa = `${at}.offices[${j}]`;
            const k = officeKey(o);
            if (typeof o === "string") {
              if (!roles.has(o)) err(oa, "holiday_invalid");
            } else if (isObj(o) && Object.keys(o).length === 1 && typeof o.venue === "string") {
              if (!venueKinds.has(o.venue)) err(oa, "holiday_invalid");
            } else {
              err(oa, "holiday_invalid");
              return;
            }
            if (seenOffices.has(k)) err(oa, "holiday_invalid");
            seenOffices.add(k);
          });
          key = officesKey(h.offices);
        }
      }
      key = `${listKey(h)}\u0003${key}`;
      if (!isYear(h.year)) err(`${at}.year`, "holiday_invalid");
      else if (years.has(`${h.year}\u0000${key}`)) err(`${at}.year`, "holiday_invalid");
      else years.add(`${h.year}\u0000${key}`);
      const dates = new Set<Raw>();
      list(`${at}.days`, h.days).forEach((d: Raw, j: Raw) => {
        const da = `${at}.days[${j}]`;
        if (!entry(da, d)) return;
        fields(da, d, ["date", "name"]);
        if (!isDate(d.date)) err(`${da}.date`, "holiday_invalid");
        else if (isYear(h.year) && Number(d.date.slice(0, 4)) !== h.year) err(`${da}.date`, "holiday_invalid");
        else if (dates.has(d.date)) err(`${da}.date`, "holiday_invalid");
        else dates.add(d.date);
        str(`${da}.name`, d.name);
      });
      statusBasis(at, h);
    });
  }

  if (own(p, "fiscal_year")) {
    const seen = new Set<Raw>();
    const levels = new Set<Raw>();
    const issuers = new Set<Raw>(
      (Array.isArray(p.standard_sources) ? p.standard_sources : []).filter(isObj).map((s: Raw) => s.issuer),
    );
    // Each level's year is given once: by an entry of its own, or by the one for every body that no other names.
    const holds = (path: Raw, level: Raw) => {
      if (levels.has(level)) err(path, "fiscal_year_invalid");
      levels.add(level);
    };
    list("fiscal_year", p.fiscal_year).forEach((f: Raw, i: Raw) => {
      const at = `fiscal_year[${i}]`;
      if (!entry(at, f)) return;
      fields(at, f, [
        own(f, "level") && !own(f, "body") ? "level" : "body",
        ...(f.body === "*" ? ["bodies"] : []),
        "start",
        "named_by",
        "label",
        "status",
        "basis",
      ]);
      if (f.body === "*") {
        levelsOf(`${at}.bodies`, f.bodies);
        if (Array.isArray(f.bodies)) for (const level of new Set(f.bodies)) holds(`${at}.bodies`, level);
      }
      if (own(f, "level") && !own(f, "body")) {
        if (!oneOf(bodyLevels, f.level)) err(`${at}.level`, "level_unknown");
        else holds(`${at}.level`, f.level);
      } else if (f.body !== "*" && !bodies.has(f.body) && !issuers.has(f.body))
        err(`${at}.body`, "fiscal_year_invalid");
      else if (seen.has(f.body)) err(`${at}.body`, "fiscal_year_invalid");
      else seen.add(f.body);
      if (!isMonthDay(f.start)) err(`${at}.start`, "fiscal_year_invalid");
      if (!oneOf(fiscalNamedBy, f.named_by)) err(`${at}.named_by`, "fiscal_year_invalid");
      if (
        !isStr(f.label) ||
        !fiscalPlaceholders.some((x: Raw) => f.label.includes(x)) ||
        (f.label.match(/\{[^}]*\}/g) || []).some((x: Raw) => !oneOf(fiscalPlaceholders, x))
      )
        err(`${at}.label`, "fiscal_year_invalid");
      statusBasis(at, f);
    });
  }

  if (own(p, "law_ranks")) {
    const seen = new Set<Raw>();
    list("law_ranks", p.law_ranks).forEach((r: Raw, i: Raw) => {
      const at = `law_ranks[${i}]`;
      if (!entry(at, r)) return;
      fields(at, r, ["kind", "level", "rank", "basis"]);
      if (!oneOf(standardSourceKinds, r.kind)) err(`${at}.kind`, "rank_invalid");
      if (!oneOf(lawLevels, r.level)) err(`${at}.level`, "rank_invalid");
      if (!isPosInt(r.rank)) err(`${at}.rank`, "rank_invalid");
      const k = `${r.kind}\u0000${r.level}`;
      if (seen.has(k)) err(at, "rank_invalid");
      seen.add(k);
      basis(at, r);
    });
  }
  if (own(p, "instrument_key")) {
    const k = p.instrument_key;
    if (!isObj(k)) err("instrument_key", "value_invalid");
    else {
      fields("instrument_key", k, ["jurisdiction", "basis"]);
      if (typeof k.jurisdiction !== "string" || !idRe.test(k.jurisdiction))
        err("instrument_key.jurisdiction", "value_invalid");
      basis("instrument_key", k);
    }
  }

  if (own(p, "address_form")) {
    const f = p.address_form;
    if (entry("address_form", f)) {
      fields("address_form", f, ["postal_code", "region", "other_region", "same_words", "basis"]);
      addressFormFaults(f, (path) => err(`address_form.${path}`, "locality_invalid"));
      basis("address_form", f);
    }
  }
  if (own(p, "localities")) {
    const seen = new Set<string>();
    const namesOf = townNames(p.address_form);
    list("localities", p.localities).forEach((t: Raw, i: Raw) => {
      const at = `localities[${i}]`;
      if (!entry(at, t)) return;
      fields(at, t, ["town", "also", "table", "neighborhoods", "districts", "points", "basis"]);
      const names = namesOf(t);
      const [name = ""] = namesOf({ town: t.town });
      if (name === "" || seen.has(name)) err(`${at}.town`, "locality_invalid");
      if (
        own(t, "also") &&
        !(Array.isArray(t.also) && t.also.every(isStr) && !names.some((n) => n !== name && (n === "" || seen.has(n))))
      )
        err(`${at}.also`, "locality_invalid");
      for (const n of names) seen.add(n);
      // A table holds the addresses of one town with their areas already told, so the profile says of each only whose
      // it is, and only whose the table was made from.
      const inTable = own(t, "table");
      const table = tableNamed(t.table);
      if (inTable && (table?.town !== t.town || !own(t, "points"))) err(`${at}.table`, "locality_invalid");
      for (const f of townFacts) {
        if (!own(t, f) || !entry(`${at}.${f}`, t[f])) continue;
        const isPoints = f === "points";
        const holds = inTable ? [] : [isPoints ? "streets" : "areas"];
        fields(`${at}.${f}`, t[f], [...holds, "title", "publisher", "license", "basis"]);
        const fault = (path: string) => err(`${at}.${f}.${path}`, "locality_invalid");
        sourceFaults(t[f], fault);
        if (!inTable) (isPoints ? pointsFaults : areasFaults)(t[f], fault);
        else if (table)
          for (const said of ["title", "publisher"] as const) if (t[f][said] !== table.sources[f][said]) fault(said);
        basis(`${at}.${f}`, t[f]);
      }
      basis(at, t);
    });
  }

  const proceedingKinds = new Set<Raw>();
  if (own(p, "proceeding_kinds"))
    list("proceeding_kinds", p.proceeding_kinds).forEach((k: Raw, i: Raw) => {
      const at = `proceeding_kinds[${i}]`;
      if (!entry(at, k)) return;
      fields(at, k, ["kind", "label", "forum_kind", "basis"]);
      if (typeof k.kind !== "string" || !kindRe.test(k.kind)) err(`${at}.kind`, "kind_invalid");
      else if (proceedingKinds.has(k.kind)) err(`${at}.kind`, "duplicate_kind");
      else proceedingKinds.add(k.kind);
      str(`${at}.label`, k.label);
      if (!oneOf(forumKinds, k.forum_kind)) err(`${at}.forum_kind`, "value_invalid");
      basis(at, k);
    });
  if (own(p, "proceeding_flows")) {
    const flowed = new Set<Raw>();
    list("proceeding_flows", p.proceeding_flows).forEach((f: Raw, i: Raw) => {
      const at = `proceeding_flows[${i}]`;
      if (!entry(at, f)) return;
      fields(at, f, ["kind", "stages", "citation", "basis"]);
      if (!proceedingKinds.has(f.kind)) err(`${at}.kind`, "flow_invalid");
      else if (flowed.has(f.kind)) err(`${at}.kind`, "flow_invalid");
      else flowed.add(f.kind);
      if (!Array.isArray(f.stages) || !f.stages.length) err(`${at}.stages`, "flow_invalid");
      else {
        const stages = new Set<Raw>();
        f.stages.forEach((st: Raw, j: Raw) => {
          const sa = `${at}.stages[${j}]`;
          if (!isObj(st)) {
            err(sa, "flow_invalid");
            return;
          }
          fields(sa, st, ["stage", "label", "reached_by"]);
          if (typeof st.stage !== "string" || !kindRe.test(st.stage)) err(`${sa}.stage`, "flow_invalid");
          else if (stages.has(st.stage)) err(`${sa}.stage`, "flow_invalid");
          else stages.add(st.stage);
          if (!isStr(st.label)) err(`${sa}.label`, "flow_invalid");
          if (
            !Array.isArray(st.reached_by) ||
            !st.reached_by.length ||
            !st.reached_by.every((e: Raw) => typeof e === "string" && kindRe.test(e))
          )
            err(`${sa}.reached_by`, "flow_invalid");
        });
      }
      str(`${at}.citation`, f.citation);
      basis(at, f);
    });
  }

  if (own(p, "identifier_schemes")) {
    const seen = new Set<Raw>();
    list("identifier_schemes", p.identifier_schemes).forEach((x: Raw, i: Raw) => {
      const at = `identifier_schemes[${i}]`;
      if (!entry(at, x)) return;
      fields(at, x, ["scheme", "label", "entity_kinds", "space", "form", "systems", "basis"]);
      if (!isStr(x.scheme)) err(`${at}.scheme`, "scheme_invalid");
      else if (seen.has(x.scheme)) err(`${at}.scheme`, "scheme_invalid");
      else seen.add(x.scheme);
      str(`${at}.label`, x.label);
      if (
        !Array.isArray(x.entity_kinds) ||
        !x.entity_kinds.length ||
        !x.entity_kinds.every((k: Raw) => typeof k === "string" && kindRe.test(k))
      )
        err(`${at}.entity_kinds`, "scheme_invalid");
      if (!spaceForms[x.space]) err(`${at}.space`, "scheme_invalid");
      else if (own(x, "form") && !spaceForms[x.space].has(x.form)) err(`${at}.form`, "scheme_invalid");
      if (own(x, "systems")) {
        if (!Array.isArray(x.systems)) err(`${at}.systems`, "scheme_invalid");
        else
          x.systems.forEach((o: Raw, j: Raw) => {
            if (!origins.has(o)) err(`${at}.systems[${j}]`, "scheme_invalid");
          });
      }
      basis(at, x);
    });
  }
  if (own(p, "classification_schemes")) {
    const seen = new Set<Raw>();
    list("classification_schemes", p.classification_schemes).forEach((x: Raw, i: Raw) => {
      const at = `classification_schemes[${i}]`;
      if (!entry(at, x)) return;
      fields(at, x, ["scheme", "label", "kind", "codes", "forms", "basis"]);
      if (own(x, "forms")) {
        if (!Array.isArray(x.forms) || !x.forms.length) err(`${at}.forms`, "scheme_invalid");
        else
          x.forms.forEach((f: Raw, j: Raw) => {
            if (!compile(f)) err(`${at}.forms[${j}]`, "scheme_invalid");
          });
      }
      if (!isStr(x.scheme)) err(`${at}.scheme`, "scheme_invalid");
      else if (seen.has(x.scheme)) err(`${at}.scheme`, "scheme_invalid");
      else seen.add(x.scheme);
      str(`${at}.label`, x.label);
      if (!oneOf(classificationKinds, x.kind)) err(`${at}.kind`, "scheme_invalid");
      if (own(x, "codes")) {
        if (!Array.isArray(x.codes)) err(`${at}.codes`, "scheme_invalid");
        else {
          const cs = new Set<Raw>();
          x.codes.forEach((c: Raw, j: Raw) => {
            const ca = `${at}.codes[${j}]`;
            if (
              !isObj(c) ||
              !isStr(c.code) ||
              !isStr(c.label) ||
              Object.keys(c).some((k: Raw) => k !== "code" && k !== "label")
            ) {
              err(ca, "scheme_invalid");
              return;
            }
            if (cs.has(c.code)) err(`${ca}.code`, "scheme_invalid");
            cs.add(c.code);
          });
        }
      }
      basis(at, x);
    });
  }

  if (own(p, "lawful_demands")) {
    const seen = new Set<Raw>();
    list("lawful_demands", p.lawful_demands).forEach((d: Raw, i: Raw) => {
      const at = `lawful_demands[${i}]`;
      if (!entry(at, d)) return;
      fields(at, d, ["kind", "label", "covers", "within", "citation", "status", "confirm_by", "basis"]);
      if (typeof d.kind !== "string" || !kindRe.test(d.kind)) err(`${at}.kind`, "demand_invalid");
      else if (seen.has(d.kind)) err(`${at}.kind`, "demand_invalid");
      else seen.add(d.kind);
      str(`${at}.label`, d.label);
      if (
        !Array.isArray(d.covers) ||
        !d.covers.length ||
        !d.covers.every((c: Raw) => oneOf(demandCovers, c)) ||
        new Set(d.covers).size !== d.covers.length
      )
        err(`${at}.covers`, "demand_invalid");
      const w = d.within;
      if (
        own(d, "within") &&
        (!isObj(w) ||
          Object.keys(w).some((k: Raw) => k !== "amount" && k !== "units") ||
          !isPosInt(w.amount) ||
          !oneOf(periodUnits, w.units))
      )
        err(`${at}.within`, "demand_invalid");
      str(`${at}.citation`, d.citation);
      statusBasis(at, d, true);
    });
  }

  if (own(p, "recurrences"))
    list("recurrences", p.recurrences).forEach((r: Raw, i: Raw) => {
      const at = `recurrences[${i}]`;
      if (!entry(at, r)) return;
      fields(at, r, ["body", "rrule", "dtstart", "citation", "status", "basis"]);
      str(`${at}.body`, r.body);
      if (rruleFault(r.rrule)) err(`${at}.rrule`, "recurrence_invalid");
      if (!isLocalDateTime(r.dtstart)) err(`${at}.dtstart`, "recurrence_invalid");
      str(`${at}.citation`, r.citation);
      statusBasis(at, r);
    });

  if (own(p, "legal_facts")) {
    const seen = new Set<Raw>();
    list("legal_facts", p.legal_facts).forEach((f: Raw, i: Raw) => {
      const at = `legal_facts[${i}]`;
      if (!entry(at, f)) return;
      fields(at, f, ["key", "trigger", "statement", "citation", "threshold", "applies_to", "status", "basis"]);
      if (typeof f.key !== "string" || !kindRe.test(f.key)) err(`${at}.key`, "value_invalid");
      else if (seen.has(f.key)) err(`${at}.key`, "value_invalid");
      else seen.add(f.key);
      if (!oneOf(legalFactTriggers, f.trigger)) err(`${at}.trigger`, "trigger_unknown");
      str(`${at}.statement`, f.statement);
      str(`${at}.citation`, f.citation);
      if (own(f, "threshold")) {
        const t = f.threshold;
        if (
          !isObj(t) ||
          Object.keys(t).some((k: Raw) => k !== "amount" && k !== "unit") ||
          typeof t.amount !== "number" ||
          !Number.isFinite(t.amount) ||
          t.amount <= 0 ||
          !isStr(t.unit)
        )
          err(`${at}.threshold`, "value_invalid");
      }
      if (own(f, "applies_to")) {
        if (!Array.isArray(f.applies_to) || !f.applies_to.length) err(`${at}.applies_to`, "value_invalid");
        else
          f.applies_to.forEach((k: Raw, j: Raw) => {
            if (!profileKinds.has(k)) err(`${at}.applies_to[${j}]`, "value_invalid");
          });
      }
      statusBasis(at, f);
    });
  }

  if (own(p, "procedure_guides")) {
    const guided = new Set<Raw>();
    list("procedure_guides", p.procedure_guides).forEach((g: Raw, i: Raw) => {
      const at = `procedure_guides[${i}]`;
      if (!entry(at, g)) return;
      fields(at, g, ["kind", "items", "status", "confirm_by", "basis"]);
      if (!profileKinds.has(g.kind) || withoutProcedure.has(g.kind)) err(`${at}.kind`, "kind_invalid");
      else if (guided.has(g.kind)) err(`${at}.kind`, "value_invalid");
      else guided.add(g.kind);
      if (!Array.isArray(g.items) || !g.items.length) err(`${at}.items`, "value_invalid");
      else
        g.items.forEach((it: Raw, j: Raw) => {
          const ia = `${at}.items[${j}]`;
          if (!entry(ia, it)) return;
          fields(ia, it, ["route", "expect", "citation", "after"]);
          str(`${ia}.route`, it.route);
          if (own(it, "expect")) str(`${ia}.expect`, it.expect);
          str(`${ia}.citation`, it.citation);
          if (
            own(it, "after") &&
            (!Array.isArray(it.after) ||
              !it.after.length ||
              !it.after.every((o: Raw) => typeof o === "string" && kindRe.test(o)) ||
              new Set(it.after).size !== it.after.length)
          )
            err(`${ia}.after`, "value_invalid");
        });
      // canon:vh1bas — Each profile carries a sourced procedure guide for each kind of action, listing replies and routes unranked
      statusBasis(at, g, true);
    });
  }

  if (own(p, "phrasings"))
    list("phrasings", p.phrasings).forEach((x: Raw, i: Raw) => {
      const at = `phrasings[${i}]`;
      if (!entry(at, x)) return;
      fields(at, x, ["locale", "kind", "phrase", "basis"]);
      if (!isLocale(x.locale)) err(`${at}.locale`, "locale_invalid");
      if (!oneOf(phrasingKinds, x.kind)) err(`${at}.kind`, "kind_invalid");
      if (
        typeof x.phrase !== "string" ||
        x.phrase.trim().length < phraseMin ||
        x.phrase.length > phraseMax ||
        /[\r\n]/.test(x.phrase)
      )
        err(`${at}.phrase`, "value_invalid");
      basis(at, x);
    });

  // A pointer is read on the body's own page: its source is that page, and the day read is its basis.
  // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
  if (own(p, "pointers"))
    list("pointers", p.pointers).forEach((x: Raw, i: Raw) => {
      const at = `pointers[${i}]`;
      if (!entry(at, x)) return;
      fields(at, x, ["kind", "name", "does", "contacts", "hours", "languages", "source", "status", "basis"]);
      if (!oneOf(pointerKinds, x.kind)) err(`${at}.kind`, "kind_invalid");
      if (!isStr(x.name) || x.name.length > pointerNameMax || /[\r\n]/.test(x.name)) err(`${at}.name`, "value_invalid");
      if (!isStr(x.does) || x.does.length > pointerDoesMax) err(`${at}.does`, "value_invalid");
      if (!Array.isArray(x.contacts) || !x.contacts.length) err(`${at}.contacts`, "contact_invalid");
      else
        x.contacts.forEach((c: Raw, j: Raw) => {
          const ca = `${at}.contacts[${j}]`;
          if (!isObj(c)) {
            err(ca, "contact_invalid");
            return;
          }
          fields(ca, c, ["how", "value"]);
          if (!oneOf(pointerHow, c.how)) err(`${ca}.how`, "contact_invalid");
          if (!isStr(c.value)) err(`${ca}.value`, "contact_invalid");
        });
      if (own(x, "hours")) hours(`${at}.hours`, x.hours);
      if (own(x, "languages")) {
        if (!Array.isArray(x.languages) || !x.languages.length) err(`${at}.languages`, "locale_invalid");
        else
          x.languages.forEach((l: Raw, j: Raw) => {
            if (!isLocale(l)) err(`${at}.languages[${j}]`, "locale_invalid");
          });
      }
      if (!own(x, "source") || x.source === undefined || x.source === null || x.source === "")
        err(`${at}.source`, "source_missing");
      else str(`${at}.source`, x.source);
      if (x.status !== "researched") err(`${at}.status`, "basis_invalid");
      if (basis(at, x) && !(test && x.basis === "TEST") && !readOrUnread(x.basis)) err(`${at}.basis`, "basis_invalid");
    });

  // The records-request help rests on the day the statute's text was read.
  // canon:e9s7mm — Each entry of a shipped layer shows how current it is, and Civicsmith promises only the date it read
  if (own(p, "records_help")) {
    const h = p.records_help,
      at = "records_help";
    if (!isObj(h)) err(at, "value_invalid");
    else {
      fields(at, h, [
        "law",
        "days",
        "extra_days",
        "amended",
        "extension_reasons",
        "portal",
        "faster",
        "citations",
        "status",
        "basis",
      ]);
      str(`${at}.law`, h.law);
      if (!isPosInt(h.days)) err(`${at}.days`, "value_invalid");
      if (!isPosInt(h.extra_days)) err(`${at}.extra_days`, "value_invalid");
      if (own(h, "amended")) {
        const m = h.amended;
        const ma = `${at}.amended`;
        if (!isObj(m)) err(ma, "value_invalid");
        else {
          fields(ma, m, ["from", "days", "extra_days", "count", "status", "basis"]);
          if (!isDate(m.from)) err(`${ma}.from`, "value_invalid");
          for (const f of ["days", "extra_days"]) if (!isPosInt(m[f])) err(`${ma}.${f}`, "value_invalid");
          if (!oneOf(dayCounts, m.count)) err(`${ma}.count`, "count_unknown");
          statusBasis(ma, m);
        }
      }
      if (!Array.isArray(h.extension_reasons) || !h.extension_reasons.length)
        err(`${at}.extension_reasons`, "value_invalid");
      else
        h.extension_reasons.forEach((r: Raw, j: Raw) => {
          const ra = `${at}.extension_reasons[${j}]`;
          if (!entry(ra, r)) return;
          fields(ra, r, ["reason", "citation"]);
          str(`${ra}.reason`, r.reason);
          str(`${ra}.citation`, r.citation);
        });
      if (own(h, "portal")) {
        if (!isObj(h.portal)) err(`${at}.portal`, "value_invalid");
        else {
          fields(`${at}.portal`, h.portal, ["name", "url"]);
          str(`${at}.portal.name`, h.portal.name);
          if (typeof h.portal.url !== "string" || !/^https?:\/\/[^\s/]+\S*$/.test(h.portal.url))
            err(`${at}.portal.url`, "value_invalid");
        }
      }
      if (own(h, "faster")) {
        if (!isObj(h.faster)) err(`${at}.faster`, "value_invalid");
        else {
          fields(`${at}.faster`, h.faster, ["ordinance", "window", "request", "citation"]);
          for (const f of ["ordinance", "window", "request", "citation"]) str(`${at}.faster.${f}`, h.faster[f]);
        }
      }
      if (!isObj(h.citations)) err(`${at}.citations`, "value_invalid");
      else {
        fields(`${at}.citations`, h.citations, recordsHelpCitations);
        for (const f of recordsHelpCitations) str(`${at}.citations.${f}`, h.citations[f]);
      }
      if (h.status !== "researched") err(`${at}.status`, "basis_invalid");
      if (basis(at, h) && !(test && h.basis === "TEST") && !readOrUnread(h.basis)) err(`${at}.basis`, "basis_invalid");
    }
  }

  if (own(p, "forums")) {
    const seen = new Set<Raw>();
    list("forums", p.forums).forEach((f: Raw, i: Raw) => {
      const at = `forums[${i}]`;
      if (!entry(at, f)) return;
      fields(at, f, ["label", "forum_kind", "ids", "basis"]);
      str(`${at}.label`, f.label);
      if (!oneOf(forumKinds, f.forum_kind)) err(`${at}.forum_kind`, "value_invalid");
      if (isStr(f.label)) {
        const k = `${f.forum_kind}\u0000${f.label}`;
        if (seen.has(k)) err(`${at}.label`, "value_invalid");
        seen.add(k);
      }
      if (own(f, "ids")) {
        if (!Array.isArray(f.ids) || !f.ids.length) err(`${at}.ids`, "value_invalid");
        else f.ids.forEach((x: Raw, j: Raw) => identifier(`${at}.ids[${j}]`, x, "forum"));
      }
      basis(at, f);
    });
  }

  if (own(p, "local_names")) {
    const seen = new Set<Raw>();
    list("local_names", p.local_names).forEach((n: Raw, i: Raw) => {
      const at = `local_names[${i}]`;
      if (!entry(at, n)) return;
      fields(at, n, ["name", "kind", "explanations", "translations", "basis"]);
      str(`${at}.name`, n.name);
      if (!oneOf(localNameKinds, n.kind)) err(`${at}.kind`, "kind_invalid");
      else if (isStr(n.name)) {
        const k = `${n.name}\u0000${n.kind}`;
        if (seen.has(k)) err(`${at}.name`, "value_invalid");
        seen.add(k);
      }
      for (const [f, extra] of [
        ["explanations", []],
        ["translations", ["source"]],
      ] as [string, string[]][]) {
        if (!own(n, f)) continue;
        const locales = new Set<Raw>();
        list(`${at}.${f}`, n[f]).forEach((x: Raw, j: Raw) => {
          const xa = `${at}.${f}[${j}]`;
          if (!entry(xa, x)) return;
          fields(xa, x, ["locale", "text", ...extra, "basis"]);
          if (!isLocale(x.locale)) err(`${xa}.locale`, "locale_invalid");
          else if (locales.has(localeKey(x.locale))) err(`${xa}.locale`, "value_invalid");
          else locales.add(localeKey(x.locale));
          str(`${xa}.text`, x.text);
          if (f === "translations") {
            if (!own(x, "source") || x.source === undefined || x.source === null || x.source === "")
              err(`${xa}.source`, "source_missing");
            else str(`${xa}.source`, x.source);

            if (basis(xa, x) && !(test && x.basis === "TEST") && !readOrUnread(x.basis))
              err(`${xa}.basis`, "basis_invalid");
          } else basis(xa, x);
        });
      }
      basis(at, n);
    });
  }

  if (own(p, "public_registers")) {
    const section = p.public_registers;
    if (!isObj(section)) err("public_registers", "value_invalid");
    else {
      fields(
        "public_registers",
        section,
        registerLists.map(({ name }) => name),
      );
      for (const { name, key, others, faults } of registerLists) {
        if (!own(section, name)) continue;
        const seen = new Set<Raw>();
        list(`public_registers.${name}`, section[name]).forEach((e: Raw, i: Raw) => {
          const at = `public_registers.${name}[${i}]`;
          if (!entry(at, e)) return;
          fields(at, e, [key, ...others, "basis"]);
          for (const field of faults(e)) err(`${at}.${field}`, "value_invalid");
          if (seen.has(e[key])) err(`${at}.${key}`, "value_invalid");
          seen.add(e[key]);
          // What a law limits was read there, or shows that it was not read again.
          const isBased = basis(at, e);
          if (name === "limits" && isBased && !(test && e.basis === "TEST") && !readOrUnread(e.basis))
            err(`${at}.basis`, "basis_invalid");
        });
      }
    }
  }

  if (own(p, "rule_lists")) {
    const seen = new Set<Raw>();
    list("rule_lists", p.rule_lists).forEach((e: Raw, i: Raw) => {
      const at = `rule_lists[${i}]`;
      if (!entry(at, e)) return;
      fields(at, e, ["list", "whose", "basis"]);
      if (!isListHeld(e.list) || seen.has(e.list)) err(`${at}.list`, "value_invalid");
      seen.add(e.list);
      whoseIn(`${at}.whose`, e.whose);
      basis(at, e);
    });
  }
}

const bydayRe = /^(?:[+-]?(?:[1-9]|[1-4]\d|5[0-3]))?(?:MO|TU|WE|TH|FR|SA|SU)$/;

/** Whether an RRULE is outside civil-time's subset of RFC 5545. `EXDATE` is a property of its own, not a part. */
function rruleFault(v: unknown): boolean {
  if (typeof v !== "string" || !v.trim()) return true;
  const parts = new Map<string, string>();
  for (const kv of v.replace(/^RRULE:/, "").split(";")) {
    const m = /^([A-Z]+)=(.+)$/.exec(kv);
    if (!m || !m[1] || !m[2] || !oneOf(rruleParts, m[1]) || parts.has(m[1])) return true;
    parts.set(m[1], m[2]);
  }
  if (!oneOf(rruleFreqs, parts.get("FREQ"))) return true;
  const ints = (x: string, lo: number, hi: number): boolean =>
    x.split(",").every((n) => /^[+-]?\d+$/.test(n) && Math.abs(Number(n)) >= lo && Math.abs(Number(n)) <= hi);
  const interval = parts.get("INTERVAL");
  const byday = parts.get("BYDAY");
  const bymonthday = parts.get("BYMONTHDAY");
  const bysetpos = parts.get("BYSETPOS");
  const until = parts.get("UNTIL");
  if (interval !== undefined && !/^[1-9]\d*$/.test(interval)) return true;
  if (byday !== undefined && !byday.split(",").every((d) => bydayRe.test(d))) return true;
  if (bymonthday !== undefined && !ints(bymonthday, 1, 31)) return true;
  if (bysetpos !== undefined && !ints(bysetpos, 1, 366)) return true;
  if (until !== undefined && !/^\d{8}(?:T\d{6}Z?)?$/.test(until)) return true;
  return false;
}
