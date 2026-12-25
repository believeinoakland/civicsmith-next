# Puts a stand-in for the items of intake/text that aren't written yet into this worktree, to try the cases of intake/interpretation before they are. fake-off.sh takes it out again. Never committed.
import re
root='/home/user/w6-interpretation/packages/intake/'
p=root+'text/contract.ts'; s=open(p).read()
s=s.replace('import { later } from "./src/later.ts";','import { later } from "./src/later.ts";\nconst F = (): any => (globalThis as any).__fake;',1)
def bind_if(name, body):
    global s
    a=f'later("{name}")'
    if a not in s: return print("written already:", name)
    s=s.replace(a, body)
bind_if('textsHeld','((_t: any, ctx: any, ds: any) => ds.map((d: any) => F().held(ctx, d))) as any')
bind_if('citedFacts','((_t: any, d: any) => F().cited(d)) as any')
bind_if('passageParts','((_t: any, ctx: any, d: any, place: any) => F().parts(ctx, d, place)) as any')
bind_if('captureAsked','((_t: any, _c: any, cs: any) => cs.map((capture: any) => ({ subject: { kind: "capture", capture }, entered: null }))) as any')
bind_if('landPicture','((_l: any, _tx: any, _c: any, d: any, g: any) => F().picture(d, g)) as any')
s=s.replace('landPictureImpl;','((l: any, tx: any, c: any, d: any, g: any) => { const o = (landPictureImpl as any)(l, tx, c, d, g); return o.ok ? F().picture(d, g) : o; }) as any;',1)
bind_if('voidText','((_l: any, _tx: any, d: any) => F().texts.delete(d)) as any')
s=s.replace('  useReader,\n} from','  useOf,\n  useReader,\n} from',1)
open(p,'w').write(s)
p=root+'interpretation/test/workers/world.ts'; s=open(p).read()
s=s.replace('  // ---- calls, and time ----','''  const fake: any = { texts: new Map() };
  (globalThis as any).__fake = fake;
  fake.held = (ctx: any, d: any) => {
    const use = useOf(safety, ctx, d, null);
    if (!use.ok) return use.code === "file_unknown" ? "no_capture" : null;
    if (use.value.use === "held") return "held";
    return fake.texts.get(d)?.held() ?? "waiting";
  };
  fake.cited = (d: any) => { const t = fake.texts.get(d); return t === undefined || t.units === null ? { ok: false, code: "text_waiting" } : { ok: true, value: { capture: t.capture, reading: t.reading, chain: t.chain, pictures: [...t.read.keys()].map((page: any) => ({ place: pictureOf(page), chain: null })) } }; };
  fake.parts = (ctx: any, d: any, place: any) => {
    const h = fake.held(ctx, d); if (typeof h === "string" || h === null) return { ok: false, code: "text_waiting" };
    const t = fake.texts.get(d);
    const same = (u: any) => place.kind === "document" || JSON.stringify({ ...u.place, ref: "" }) === JSON.stringify({ ...place, ref: "" });
    const units = place.kind === "image" ? (t.read.has(place.page) ? [{ kind: "picture-words", says: "document", place, text: t.read.get(place.page), machineRead: true }] : []) : t.units.filter(same);
    return { ok: true, value: Object.assign([...units], { read: "whole" }) };
  };
  fake.picture = (d: any, g: any) => { const t = fake.texts.get(d); if (g.read.ok) t.read.set(g.picture.page, g.read.text); else throw new Error(JSON.stringify(g.read)); return { ok: true, value: true }; };

  // ---- calls, and time ----''',1)
s=s.replace('''    const found = body === null ? null : await readAsKind''','''    {
      const { missing = [], pictures = [], machine = [] } = how;
      const units = body === null ? null : [...body.units];
      const readPics = new Map();
      const held = () => ({
        stands: units === null ? "refused" : "read",
        complete: units === null ? null : missing.length > 0 || pictures.some((p) => !readPics.has(p)) ? "partial" : units.length === 0 ? "none" : "whole",
        onlyPictures: missing.length === 0 && pictures.length > 0,
        why: finished.stated,
        reading: { reading, profile: judged, build, pages: format === "pdf" ? texts.length : null, chain: finished.chain },
      });
      void machine;
      fake.texts.set(document, { units, held, capture, reading, chain: finished.chain, read: readPics });
    }
    const found = body === null ? null : await readAsKind''',1)
s=s.replace('  useReader,\n} from','  useOf,\n  useReader,\n} from',1)
open(p,'w').write(s)
