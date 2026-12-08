// Feasibility probe: classify every JSX element instance by the UI layer it is imported from.
// Read-only. Usage: node probe.js <repoRoot> > out.json
const ts = require('typescript');
const fs = require('fs');
const path = require('path');

const root = process.argv[2];
const src = path.join(root, 'src');

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jsx?|tsx?)$/.test(e.name) && !/\.d\.ts$/.test(e.name)) files.push(p);
  }
})(src);

const isTest = (f) => /__tests__|\.test\.|\.spec\.|__mocks__/.test(f);
const isStory = (f) => /\.stories\./.test(f);

// Resolve a module specifier to a repo-relative path (alias-aware, no fs lookups needed for layer classification).
const ALIASES = [
  ['@/', 'src/'], ['@atomic', 'src/components/@atomic'], ['core-components', 'src/core-components'],
  ['design-system', 'src/design-system'], ['components', 'src/components'], ['scenes', 'src/scenes'],
  ['modules', 'src/components/Modules'], ['styleguide', 'src/core-components/_Theme'],
];
function resolveSpec(spec, fromFile) {
  if (spec.startsWith('.')) return path.relative(root, path.resolve(path.dirname(fromFile), spec));
  for (const [a, t] of ALIASES) if (spec === a || spec.startsWith(a.endsWith('/') ? a : a + '/')) return t + spec.slice(a.length);
  return 'pkg:' + spec;
}
function layerOf(target) {
  if (target.startsWith('pkg:')) {
    const p = target.slice(4);
    if (p.startsWith('@radix-ui/themes')) return 'radix-themes';
    if (p.startsWith('@radix-ui/')) return 'radix-primitives';
    if (/^(@material-ui|@mui)\//.test(p)) return 'mui';
    if (p.startsWith('styled-components')) return 'styled';
    return 'third-party';
  }
  if (target.startsWith('src/design-system')) return 'ds';
  if (target.startsWith('src/components/@atomic')) return 'atomic';
  if (target.startsWith('src/core-components')) return 'core';
  if (target.startsWith('src/components')) return 'legacy-shared';
  if (target.startsWith('src/scenes')) return 'scene-local';
  return 'other-local';
}
const sceneOf = (f) => { const m = path.relative(root, f).match(/^src\/scenes\/([^/]+)/); return m ? m[1] : null; };

const layerTotals = {}, byComponent = {}, sceneLayer = {}, parseErrors = [];
let jsxTotal = 0, unresolved = 0, intrinsic = 0, styledLocal = 0;
const hex = { files: 0, values: 0 }, px = { values: 0 };

for (const f of files) {
  if (isTest(f) || isStory(f)) continue;
  const text = fs.readFileSync(f, 'utf8');
  const kind = /\.tsx?$/.test(f) ? (f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS) : ts.ScriptKind.JSX;
  let sf;
  try { sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, kind); } catch (e) { parseErrors.push(f); continue; }
  if (sf.parseDiagnostics && sf.parseDiagnostics.length) parseErrors.push(path.relative(root, f));

  // local name -> {target, imported}
  const imports = new Map();
  const localStyled = new Set();
  sf.statements.forEach((s) => {
    if (ts.isImportDeclaration(s) && s.importClause) {
      const target = resolveSpec(s.moduleSpecifier.text, f);
      const c = s.importClause;
      if (c.name) imports.set(c.name.text, { target, imported: 'default' });
      if (c.namedBindings && ts.isNamedImports(c.namedBindings))
        c.namedBindings.elements.forEach((el) => imports.set(el.name.text, { target, imported: (el.propertyName || el.name).text }));
      if (c.namedBindings && ts.isNamespaceImport(c.namedBindings)) imports.set(c.namedBindings.name.text, { target, imported: '*' });
    }
  });
  (function findStyled(n) {
    if (ts.isVariableDeclaration(n) && n.initializer && /^styled[.(]/.test(n.initializer.getText(sf).slice(0, 8)) && ts.isIdentifier(n.name)) localStyled.add(n.name.text);
    ts.forEachChild(n, findStyled);
  })(sf);

  const hexMatches = text.match(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b/g);
  if (hexMatches && /styled|style=/.test(text)) { hex.files++; hex.values += hexMatches.length; }
  const pxMatches = text.match(/\b\d+(\.\d+)?px\b/g); if (pxMatches) px.values += pxMatches.length;

  const scene = sceneOf(f);
  (function visit(n) {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      jsxTotal++;
      const tag = n.tagName.getText(sf);
      const head = tag.split('.')[0];
      let layer;
      if (/^[a-z]/.test(tag)) { intrinsic++; layer = 'html'; }
      else if (localStyled.has(head)) { styledLocal++; layer = 'styled-local'; }
      else if (imports.has(head)) {
        const imp = imports.get(head);
        layer = layerOf(imp.target);
        const key = layer + '|' + (tag.includes('.') ? tag : (imp.imported === 'default' ? head : imp.imported)) + '|' + imp.target.replace(/\/index$/, '');
        byComponent[key] = byComponent[key] || { n: 0, files: new Set(), scenes: new Set() };
        byComponent[key].n++; byComponent[key].files.add(f); if (scene) byComponent[key].scenes.add(scene);
      } else { unresolved++; layer = 'same-file-or-unresolved'; }
      layerTotals[layer] = (layerTotals[layer] || 0) + 1;
      if (scene) { sceneLayer[scene] = sceneLayer[scene] || {}; sceneLayer[scene][layer] = (sceneLayer[scene][layer] || 0) + 1; }
    }
    ts.forEachChild(n, visit);
  })(sf);
}

// Duplicate implementations per common component name across UI layers
const UI_LAYERS = new Set(['ds', 'atomic', 'core', 'legacy-shared', 'radix-themes']);
const families = {};
for (const [k, v] of Object.entries(byComponent)) {
  const [layer, name, target] = k.split('|');
  if (!UI_LAYERS.has(layer)) continue;
  const fam = name.replace(/^(Base|Styled|Core|MUI)/, '').replace(/(Outline|Circle|V2|V3)$/, '').split('.')[0];
  families[fam] = families[fam] || [];
  families[fam].push({ layer, name, target, n: v.n, files: v.files.size, scenes: v.scenes.size });
}
const famList = Object.entries(families)
  .map(([fam, impls]) => ({ fam, impls: impls.length, layers: [...new Set(impls.map((i) => i.layer))], n: impls.reduce((a, b) => a + b.n, 0), dsN: impls.filter((i) => i.layer === 'ds').reduce((a, b) => a + b.n, 0), top: impls.sort((a, b) => b.n - a.n).slice(0, 8) }))
  .filter((x) => x.layers.length > 1 || x.impls > 1)
  .sort((a, b) => b.n - a.n);

const top = (layer, k = 15) => Object.entries(byComponent).filter(([key]) => key.startsWith(layer + '|'))
  .map(([key, v]) => ({ name: key.split('|')[1], target: key.split('|')[2], n: v.n, files: v.files.size, scenes: v.scenes.size }))
  .sort((a, b) => b.n - a.n).slice(0, k);

console.log(JSON.stringify({
  files: files.length, analyzedFiles: files.filter((f) => !isTest(f) && !isStory(f)).length, parseErrors: parseErrors.length,
  jsxTotal, layerTotals, intrinsic, styledLocal, unresolved, hex, px,
  topDS: top('ds'), topAtomic: top('atomic'), topCore: top('core'), topLegacy: top('legacy-shared'), topRadix: top('radix-themes'),
  families: famList.slice(0, 25),
  all: Object.entries(byComponent).filter(([key]) => UI_LAYERS.has(key.split('|')[0]))
    .map(([key, v]) => ({ layer: key.split('|')[0], name: key.split('|')[1], target: key.split('|')[2], n: v.n, files: v.files.size, scenes: [...v.scenes] }))
    .sort((a, b) => b.n - a.n),
  sceneLayer,
}, null, 1));
