// Classify long-tail (unmatched) components by what they render. Read-only.
// Usage: node classify.js <repoRoot>  (reads agg.json + mapping.v1.json, writes longtail.json)
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const root = process.argv[2];
const mapping = require('./mapping.v1.json');
const rules = mapping.rules.map((r) => ({ ...r, L: new RegExp('^(' + r.layer + ')$'), N: new RegExp(r.name) }));
const matchRule = (layer, name) => rules.find((x) => x.L.test(layer) && x.N.test(name));

const ALIASES = [['@/', 'src/'], ['@atomic', 'src/components/@atomic'], ['core-components', 'src/core-components'],
  ['design-system', 'src/design-system'], ['components', 'src/components'], ['scenes', 'src/scenes'],
  ['modules', 'src/components/Modules'], ['styleguide', 'src/core-components/_Theme']];
function resolveSpec(spec, fromFile) {
  if (spec.startsWith('.')) return path.relative(root, path.resolve(path.dirname(fromFile), spec));
  for (const [a, t] of ALIASES) if (spec === a || spec.startsWith(a.endsWith('/') ? a : a + '/')) return t + spec.slice(a.length);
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
const EXT = ['', '.tsx', '.ts', '.jsx', '.js', '/index.tsx', '/index.ts', '/index.jsx', '/index.js'];
function toFile(rel) { for (const e of EXT) { const p = path.join(root, rel + e); if (fs.existsSync(p) && fs.statSync(p).isFile()) return p; } return null; }

const cache = new Map();
function parse(file) {
  if (cache.has(file)) return cache.get(file);
  const text = fs.readFileSync(file, 'utf8');
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : file.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JSX;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);
  const imports = new Map();
  for (const s of sf.statements) if (ts.isImportDeclaration(s) && s.importClause) {
    const target = resolveSpec(s.moduleSpecifier.text, file); const c = s.importClause;
    if (c.name) imports.set(c.name.text, { target, imported: 'default' });
    if (c.namedBindings && ts.isNamedImports(c.namedBindings)) c.namedBindings.elements.forEach((el) => imports.set(el.name.text, { target, imported: (el.propertyName || el.name).text }));
    if (c.namedBindings && ts.isNamespaceImport(c.namedBindings)) imports.set(c.namedBindings.name.text, { target, imported: '*' });
  }
  const r = { sf, imports }; cache.set(file, r); return r;
}

// Find the declaration node for an exported name (or default), following re-exports up to 4 hops.
function findDecl(file, name, depth = 0) {
  if (!file || depth > 4) return null;
  const { sf } = parse(file);
  let found = null;
  const localDecl = (n) => {
    let hit = null;
    sf.statements.forEach((s) => {
      if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.name && s.name.text === n) hit = s;
      if (ts.isVariableStatement(s)) s.declarationList.declarations.forEach((d) => { if (ts.isIdentifier(d.name) && d.name.text === n) hit = d; });
    });
    return hit;
  };
  for (const s of sf.statements) {
    if (name === 'default') {
      if (ts.isExportAssignment(s)) {
        if (ts.isIdentifier(s.expression)) { found = localDecl(s.expression.text) || resolveImported(file, s.expression.text, depth); }
        else found = s;
      }
      if ((ts.isFunctionDeclaration(s) || ts.isClassDeclaration(s)) && s.modifiers && s.modifiers.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)) found = s;
    }
    if (ts.isExportDeclaration(s) && s.exportClause && ts.isNamedExports(s.exportClause)) {
      for (const el of s.exportClause.elements) if (el.name.text === name) {
        const orig = (el.propertyName || el.name).text;
        if (s.moduleSpecifier) found = findDecl(toFile(resolveSpec(s.moduleSpecifier.text, file)), orig, depth + 1);
        else found = localDecl(orig) || resolveImported(file, orig, depth);
      }
    }
    if (ts.isExportDeclaration(s) && !s.exportClause && s.moduleSpecifier && !found) {
      const f2 = toFile(resolveSpec(s.moduleSpecifier.text, file)); const d = f2 && findDecl(f2, name, depth + 1); if (d) found = d;
    }
    if (found) break;
  }
  if (!found && name !== 'default') found = localDecl(name);
  return found ? (found.file ? found : { node: found.node || found, file: found.file || file }) : null;
}
function resolveImported(file, local, depth) {
  const imp = parse(file).imports.get(local); if (!imp || imp.target.startsWith('pkg:')) return null;
  return findDecl(toFile(imp.target), imp.imported, depth + 1);
}

function classifyChildren(decl) {
  const { node, file } = decl; const { sf, imports } = parse(file);
  // styled primitive?
  const init = ts.isVariableDeclaration(node) && node.initializer ? node.initializer.getText(sf).slice(0, 12) : '';
  if (/^styled[.(]/.test(init)) {
    // Find the base: styled.tag`...` / styled.tag.attrs(...)`...` / styled(Comp)`...`
    let e = node.initializer; while (e && (ts.isTaggedTemplateExpression(e) || ts.isCallExpression(e))) e = ts.isTaggedTemplateExpression(e) ? e.tag : e.expression;
    let base = null, baseComp = null;
    const walk = (x) => { if (!x) return; if (ts.isPropertyAccessExpression(x)) { if (ts.isIdentifier(x.expression) && x.expression.text === 'styled') base = x.name.text; else walk(x.expression); } else if (ts.isCallExpression(x)) { if (ts.isIdentifier(x.expression) && x.expression.text === 'styled' && x.arguments[0]) { const a = x.arguments[0]; if (ts.isStringLiteral(a)) base = a.text; else baseComp = a.getText(sf); } else walk(x.expression); } };
    walk(node.initializer.tag || node.initializer); if (!base && !baseComp) { let y = node.initializer; while (y && !base && !baseComp) { walk(y); y = y.expression || y.tag; } }
    const TAGS = { button: 'Button', input: 'Input', textarea: 'TextArea', select: 'Select', a: 'Link', label: 'Text', span: 'Text', p: 'Text', h1: 'Text', h2: 'Text', h3: 'Text', h4: 'Text', h5: 'Text', h6: 'Text', strong: 'Text', table: 'DataTable', thead: 'DataTable', tbody: 'DataTable', tr: 'DataTable', td: 'DataTable', th: 'DataTable', img: 'Thumbnail', hr: 'Divider', ul: 'layout', li: 'layout', div: 'layout', section: 'layout', header: 'layout', footer: 'layout', form: 'layout', nav: 'layout', svg: 'icon' };
    let target = base ? (TAGS[base] || 'layout') : null;
    if (baseComp) { const imp = imports.get(baseComp.split('.')[0]); if (imp) { const layer = layerOf(imp.target); const nm = imp.imported === 'default' ? baseComp : imp.imported; const r = layer === 'ds' ? { ds: 'DS ' + nm + ' (override)' } : matchRule(layer, nm); target = r ? r.ds : 'styled(' + baseComp + ')'; } else target = 'styled(' + baseComp + ')'; }
    return { kind: 'styled', base: base || baseComp, styledTarget: target, counts: {} };
  }
  const localStyled = new Set();
  (function fs_(n) { if (ts.isVariableDeclaration(n) && n.initializer && ts.isIdentifier(n.name) && /^styled[.(]/.test(n.initializer.getText(sf).slice(0, 8))) localStyled.add(n.name.text); ts.forEachChild(n, fs_); })(sf);
  const counts = { mapped: 0, ds: 0, html: 0, styled: 0, radixLayout: 0, thirdParty: 0, local: 0 }; const mappedTo = {};
  (function visit(n) {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(sf); const head = tag.split('.')[0];
      if (/^[a-z]/.test(tag)) counts.html++;
      else if (localStyled.has(head) || (imports.get(head) && /styled/i.test(imports.get(head).target))) counts.styled++;
      else if (imports.has(head)) {
        const imp = imports.get(head); const layer = layerOf(imp.target);
        const nm = imp.imported === 'default' || imp.imported === '*' ? head : imp.imported;
        if (layer === 'ds') counts.ds++;
        else if (layer === 'third-party' || layer === 'radix-primitives') counts.thirdParty++;
        else { const r = matchRule(layer, nm);
          if (r && r.id === 'radix-layout') counts.radixLayout++;
          else if (r && r.action !== 'exclude') { counts.mapped++; mappedTo[r.ds] = (mappedTo[r.ds] || 0) + 1; }
          else counts.local++; }
      } else counts.local++;
    }
    ts.forEachChild(n, visit);
  })(node);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  let kind;
  if (total === 0) kind = 'no-jsx';
  else if (counts.mapped + counts.ds > 0 && counts.mapped + counts.ds + counts.radixLayout + counts.local >= total - counts.html - counts.styled && (counts.mapped + counts.ds) >= counts.styled) kind = 'composite';
  else if (counts.mapped + counts.ds > 0) kind = 'mixed';
  else if (counts.thirdParty > 0) kind = 'third-party-wrapper';
  else if (counts.styled + counts.html > 0 && counts.local === 0) kind = 'custom-visual';
  else kind = 'local-only';
  return { kind, counts, mappedTo };
}

const rows = JSON.parse(fs.readFileSync('agg.json', 'utf8')).filter((r) => r.layer !== 'ds' && !matchRule(r.layer, r.name));
const out = rows.map((r) => {
  const file = r.target.startsWith('pkg:') ? null : toFile(r.target);
  const decl = file ? findDecl(file, r.name) || findDecl(file, 'default') : null;
  let res;
  try { res = decl ? classifyChildren(decl) : { kind: r.target.startsWith('pkg:') ? 'package' : 'unresolved', counts: {} }; }
  catch (e) { res = { kind: 'error', counts: {}, err: e.message }; }
  return { ...r, scenes: r.scenes.length, file: decl ? path.relative(root, decl.file) : null, ...res };
});
const byKind = {};
out.forEach((o) => { byKind[o.kind] = byKind[o.kind] || { rows: 0, n: 0 }; byKind[o.kind].rows++; byKind[o.kind].n += o.n; });
fs.writeFileSync('longtail.json', JSON.stringify(out, null, 1));
console.log('rows', out.length, 'instances', out.reduce((a, b) => a + b.n, 0));
console.log(byKind);
