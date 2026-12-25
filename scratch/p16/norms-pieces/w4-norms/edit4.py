exec(open('/tmp/claude-0/s/952222146101/scratchpad/norms-pieces/w4-norms/edit.py').read().split("ed('cited.ts'")[0])
ed('src/declare.ts',[
('''    case "texts?":
      if (value === null) return true;
    // falls through
    case "texts":
      return Array.isArray(value) && value.every((one) => typeof one === "string");
''','''    case "texts":
      return Array.isArray(value) && value.every((one) => typeof one === "string");
    case "texts?":
      return value === null || fieldOk(value, "texts");
'''),
('const MODEL_USES = modelUses();\n\n',''),('MODEL_USES[name]','MODEL_USES[name]'),
('import { modelUses } from','import { MODEL_USES } from'),
])
ed('src/model-uses.ts',[
('''by the op's name. A norm's kinds and its relations'
 *  kinds are registered by the layers above, so they are named, not listed. */
export const modelUses = (): Readonly<Record<string, ModelUse>> => ({''','''by the op's name. A norm's kinds and its relations' kinds are registered by the layers
 *  above, so they are named, not listed. */
export const MODEL_USES: Readonly<Record<string, ModelUse>> = {'''),
('  },\n});\n','  },\n};\n'),
])
ed('src/declare-norm.ts',[('const written = state.transact(ctx,','const written = state.transact<string, C.SupersessionRefused | C.RestrictionRefused | K>(ctx,')])
ed('src/facts.ts',[('''        const standing = state.rowsIn(''','''        const standing = state.rowsIn(''')])
s=open('src/facts.ts').read(); i=s.index('cites: [cites, ...named]'); s=s[:i]+s[i:].replace('state.transact(ctx,','state.transact<C.ProvisionForce, C.ForceHeld | K>(ctx,',1); open('src/facts.ts','w').write(s)
