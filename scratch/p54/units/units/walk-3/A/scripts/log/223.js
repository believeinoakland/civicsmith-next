const s=people.pub; const t=flat(await s.words()); for(const m of [...t.matchAll(/signature (holds|fits|is|does)|[Tt]he signature/g)].slice(0,5)) say("~",t.slice(Math.max(0,m.index-80),m.index+250));
