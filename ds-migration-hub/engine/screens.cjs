// Screens: every route in src/routes.js is a screen entry. A screen's UI is the entry file plus every
// local file it imports (statically or lazily), stopping at the UI libraries (DS, @atomic, core,
// shared components, Radix), whose elements are counted as instances. Read-only.
// Usage: node screens.cjs <repoRoot>  (writes screens-raw.json in cwd)
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const root = process.argv[2];

const ALIASES = [['@/', 'src/'], ['@atomic', 'src/components/@atomic'], ['core-components', 'src/core-components'],
  ['design-system', 'src/design-system'], ['components', 'src/components'], ['scenes', 'src/scenes'],
  ['modules', 'src/components/Modules'], ['styleguide', 'src/core-components/_Theme']];
function resolveSpec(spec, fromFile) {
  if (spec.startsWith('.')) return path.relative(root, path.resolve(path.dirname(fromFile), spec));
  for (const [a, t] of ALIASES) if (spec === a || spec.startsWith(a.endsWith('/') ? a : a + '/')) return t + spec.slice(a.length);
  // bare "src/..." style imports (baseUrl = src)
  if (/^[a-zA-Z]/.test(spec) && fs.existsSync(path.join(root, 'src', spec.split('/')[0]))) return 'src/' + spec;
  return 'pkg:' + spec;
}
function layerOf(t) {
  if (t.startsWith('pkg:')) { const p = t.slice(4);
    if (p.startsWith('@radix-ui/themes')) return 'radix-themes'; if (p.startsWith('@radix-ui/')) return 'radix-primitives';
    if (p.startsWith('styled-components')) return 'styled'; return 'third-party'; }
  if (t.startsWith('src/design-system')) return 'ds'; if (t.startsWith('src/components/@atomic')) return 'atomic';
  if (t.startsWith('src/core-components')) return 'core'; if (t.startsWith('src/components')) return 'legacy-shared';
  if (t.startsWith('src/scenes')) return 'scene-local'; return 'other-local';
}
const LIBRARY = new Set(['ds', 'atomic', 'core', 'legacy-shared', 'radix-themes']);
const EXT = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];
function toFile(rel) { for (const e of EXT) { const p = path.join(root, rel + e); if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; } return null; }
const isCode = (f) => /\.(jsx?|tsx?)$/.test(f) && !/\.d\.ts$|__tests__|\.test\.|\.spec\.|\.stories\./.test(f);

// Per-file facts: JSX instances from UI libraries + local files it pulls in.
const facts = new Map();
function fileFacts(f) {
  if (facts.has(f)) return facts.get(f);
  const out = { instances: {}, deps: [] };
  facts.set(f, out);
  const text = fs.readFileSync(f, 'utf8');
  const kind = /\.tsx?$/.test(f) ? (f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS) : ts.ScriptKind.JSX;
  const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, kind);
  const imports = new Map();
  const addDep = (target) => { if (target.startsWith('pkg:') || LIBRARY.has(layerOf(target))) return; const p = toFile(target); if (p && isCode(p)) out.deps.push(p); };
  sf.statements.forEach((s) => {
    if ((ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier)) {
      const target = resolveSpec(s.moduleSpecifier.text, f);
      addDep(target);
      const c = ts.isImportDeclaration(s) ? s.importClause : null;
      if (c) {
        if (c.name) imports.set(c.name.text, { target, imported: 'default' });
        if (c.namedBindings && ts.isNamedImports(c.namedBindings)) c.namedBindings.elements.forEach((el) => imports.set(el.name.text, { target, imported: (el.propertyName || el.name).text }));
        if (c.namedBindings && ts.isNamespaceImport(c.namedBindings)) imports.set(c.namedBindings.name.text, { target, imported: '*' });
      }
    }
  });
  (function visit(n) {
    if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) addDep(resolveSpec(n.arguments[0].text, f));
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(sf); const head = tag.split('.')[0];
      const imp = imports.get(head);
      if (imp) { const layer = layerOf(imp.target);
        if (LIBRARY.has(layer)) {
          const name = (tag.includes('.') ? tag : (imp.imported === 'default' ? head : imp.imported)).split('.')[0];
          const key = layer + '|' + name + '|' + imp.target.replace(/\/index$/, '');
          out.instances[key] = (out.instances[key] || 0) + 1;
        } }
    }
    ts.forEachChild(n, visit);
  })(sf);
  return out;
}

// Routes: key -> path, component identifier; identifier -> lazy import / static import.
const routesFile = path.join(root, 'src/routes.js');
const rsrc = fs.readFileSync(routesFile, 'utf8');
const rsf = ts.createSourceFile(routesFile, rsrc, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
const compSource = new Map();
rsf.statements.forEach((s) => {
  if (ts.isImportDeclaration(s) && s.importClause) {
    const target = resolveSpec(s.moduleSpecifier.text, routesFile);
    if (s.importClause.name) compSource.set(s.importClause.name.text, target);
    const nb = s.importClause.namedBindings; if (nb && ts.isNamedImports(nb)) nb.elements.forEach((el) => compSource.set(el.name.text, target));
  }
  const decls = ts.isVariableStatement(s) ? s.declarationList.declarations : [];
  decls.forEach((d) => {
    if (!d.initializer || !ts.isIdentifier(d.name)) return;
    let spec = null;
    (function find(n) { if (!spec && ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword && ts.isStringLiteral(n.arguments[0])) spec = n.arguments[0].text; ts.forEachChild(n, find); })(d.initializer);
    if (spec) compSource.set(d.name.text, resolveSpec(spec, routesFile));
  });
});
const routes = [];
rsf.statements.forEach((s) => {
  if (!ts.isVariableStatement(s)) return;
  s.declarationList.declarations.forEach((d) => {
    if (!ts.isIdentifier(d.name) || d.name.text !== 'routes' || !d.initializer || !ts.isObjectLiteralExpression(d.initializer)) return;
    d.initializer.properties.forEach((p) => {
      if (!ts.isPropertyAssignment(p) || !ts.isObjectLiteralExpression(p.initializer)) return;
      const get = (k) => p.initializer.properties.find((q) => ts.isPropertyAssignment(q) && q.name.getText(rsf) === k);
      const pathProp = get('path'); const comp = get('component');
      const routePath = pathProp && ts.isStringLiteral(pathProp.initializer) ? pathProp.initializer.text : pathProp ? pathProp.initializer.getText(rsf) : null;
      const compName = comp && ts.isIdentifier(comp.initializer) ? comp.initializer.text : null;
      routes.push({ key: p.name.getText(rsf), path: routePath, component: compName, guarded: !!get('isAvailable') });
    });
  });
});

// Screens: one per entry file (several routes can share an entry).
const screens = new Map();
for (const r of routes) {
  const target = r.component && compSource.get(r.component);
  const entry = target && !target.startsWith('pkg:') ? toFile(target) : null;
  if (!entry) continue;
  const rel = path.relative(root, entry);
  const s = screens.get(rel) || { entry: rel, component: r.component, routes: [] };
  s.routes.push({ key: r.key, path: r.path, guarded: r.guarded });
  screens.set(rel, s);
}
const allFiles = new Set();
const sceneFiles = new Map();
// A screen's files: everything reachable from its entry inside the entry's scene folder. Scenes import each
// other heavily (detail pages embed lists, sidebars...), so other scenes are entered only from the entry file
// itself (version switches, wrappers), and then only within that scene's folder.
const sceneDir = (rel) => { const m = rel.match(/^src\/scenes\/[^/]+\//); return m ? m[0] : null; };
for (const s of screens.values()) {
  const own = sceneDir(s.entry) || path.dirname(s.entry) + '/';
  s.scene = own.split('/')[2] || own;
  const seen = new Set(); const inst = {}; const scenesUsed = new Set([s.scene]);
  const stack = [[path.join(root, s.entry), own, true]];
  while (stack.length) {
    const [f, scope, isEntry] = stack.pop();
    const rel = path.relative(root, f);
    if (seen.has(f) || !rel.startsWith(scope)) continue;
    seen.add(f); allFiles.add(f);
    let ff; try { ff = fileFacts(f); } catch (e) { continue; }
    for (const [k, n] of Object.entries(ff.instances)) inst[k] = (inst[k] || 0) + n;
    ff.deps.forEach((d) => {
      const drel = path.relative(root, d);
      if (drel.startsWith(scope)) stack.push([d, scope, false]);
      else if (isEntry && sceneDir(drel)) { stack.push([d, sceneDir(drel), false]); scenesUsed.add(sceneDir(drel).split('/')[2]); }
    });
  }
  s.files = seen.size; s.instances = inst; s.scenesUsed = [...scenesUsed];
  sceneFiles.set(s.scene, new Set([...(sceneFiles.get(s.scene) || []), ...seen]));
}
// Sections: the union of their screens' files, so a file shared by two screens counts once.
const sections = [...sceneFiles.entries()].map(([scene, set]) => {
  const instances = {};
  for (const f of set) { const ff = facts.get(f); if (ff) for (const [k, n] of Object.entries(ff.instances)) instances[k] = (instances[k] || 0) + n; }
  return { scene, files: set.size, instances };
});
// Instances in reachable files, counted once (for the overall total).
const unique = {};
for (const f of allFiles) { const ff = facts.get(f); if (ff) for (const [k, n] of Object.entries(ff.instances)) unique[k] = (unique[k] || 0) + n; }
fs.writeFileSync('screens-raw.json', JSON.stringify({ routes: routes.length, screens: [...screens.values()], sections, reachableFiles: allFiles.size, unique }));
