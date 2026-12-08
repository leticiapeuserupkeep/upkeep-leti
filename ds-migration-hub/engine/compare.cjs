// Prop compatibility: legacy props used at every instance vs the DS component API. Read-only, syntactic.
// Usage: node compare.js <productRepo> <dsRepo>   (reads mapping.v1.json, writes props.json)
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const [productRoot, dsRoot] = process.argv.slice(2);
const mapping = require('./mapping.v1.json');
const rules = mapping.rules.map((r) => ({ ...r, L: new RegExp('^(' + r.layer + ')$'), N: new RegExp(r.name) }));
const matchRule = (layer, name) => rules.find((x) => x.L.test(layer) && x.N.test(name));

// ---------- DS API extraction ----------
const DS_DIR = path.join(dsRoot, 'src/design-system/components');
const TARGETS = {
  Text: ['atoms/Text', 'TextProps'], Button: ['atoms/Button', 'ButtonProps'], IconButton: ['atoms/Button', 'IconButtonProps'],
  Input: ['atoms/Input', 'InputProps'], Spinner: ['atoms/Spinner', 'SpinnerProps'], Select: ['molecules/Select', 'SelectProps'],
  Tooltip: ['atoms/Tooltip', 'TooltipProps'], Badge: ['atoms/Badge', 'BadgeProps'], Skeleton: ['atoms/Skeleton', 'SkeletonProps'],
  Checkbox: ['atoms/Checkbox', 'CheckboxProps'], Toggle: ['atoms/Toggle', 'ToggleProps'], Radio: ['atoms/Radio', 'RadioGroupProps'],
  Divider: ['atoms/Divider', 'DividerProps'], Link: ['atoms/Link', 'LinkProps'], PageHeader: ['molecules/PageHeader', 'PageHeaderProps'],
  EmptyState: ['molecules/EmptyState', 'EmptyStateProps'], Alert: ['molecules/Alert', 'AlertProps'], TextArea: ['molecules/TextArea', 'TextAreaProps'],
  DatePicker: ['molecules/DatePicker', 'DatePickerProps'], SearchField: ['molecules/SearchField', 'SearchFieldProps'],
  'Field / FormField': ['molecules/FormField', 'FormFieldProps'], Chip: ['atoms/Chip', 'ChipProps'], Avatar: ['atoms/Avatar', 'AvatarProps'],
  Progress: ['atoms/Progress', 'ProgressProps'], SegmentedControl: ['molecules/SegmentedControl', 'SegmentedControlProps'],
  ConfirmDialog: ['molecules/ConfirmDialog', 'ConfirmDialogProps'],
};
const HTML_BASES = /^(\w+HTMLAttributes|HTMLAttributes|AllHTMLAttributes|ComponentProps(WithoutRef)?|ComponentPropsWithRef|DOMAttributes|AriaAttributes)$/;
const RADIX_TEXT_EXTRA = ['truncate', 'align', 'wrap', 'highContrast'];
const HTML_ATTRS = new Set(['id', 'className', 'style', 'title', 'role', 'tabIndex', 'hidden', 'children', 'key', 'ref', 'type', 'disabled', 'name', 'value',
  'form', 'autoFocus', 'placeholder', 'readOnly', 'required', 'maxLength', 'minLength', 'checked', 'defaultValue', 'defaultChecked', 'autoComplete',
  'href', 'target', 'rel', 'htmlFor', 'dangerouslySetInnerHTML', 'lang', 'dir', 'draggable', 'min', 'max', 'step', 'pattern', 'inputMode', 'download']);
const isHtmlAttr = (p) => HTML_ATTRS.has(p) || /^on[A-Z]/.test(p) || /^(aria|data)-/.test(p);

function filesIn(dir) { return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /\.(ts|tsx)$/.test(f) && !/stories|test/.test(f)).map((f) => path.join(dir, f)) : []; }
function parseFile(f) { return ts.createSourceFile(f, fs.readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS); }

function extractApi(dirRel, propsName) {
  const dir = path.join(DS_DIR, dirRel); const sfs = filesIn(dir).map(parseFile);
  const decls = {};
  sfs.forEach((sf) => sf.statements.forEach((s) => { if ((ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s)) && s.name) decls[s.name.text] = { s, sf }; }));
  const literalValues = (typeNode, sf, seen = new Set()) => {
    if (!typeNode) return null;
    if (ts.isUnionTypeNode(typeNode)) { const vals = []; for (const t of typeNode.types) { const v = literalValues(t, sf, seen); if (v === null) { if (t.kind === ts.SyntaxKind.BooleanKeyword || t.kind === ts.SyntaxKind.UndefinedKeyword) continue; return null; } vals.push(...v); } return vals; }
    if (ts.isLiteralTypeNode(typeNode)) { const l = typeNode.literal; if (ts.isStringLiteral(l) || ts.isNumericLiteral(l)) return [l.text]; return null; }
    if (ts.isTypeReferenceNode(typeNode) && ts.isIdentifier(typeNode.typeName)) { const n = typeNode.typeName.text; if (seen.has(n)) return null; seen.add(n); const d = decls[n]; if (d && ts.isTypeAliasDeclaration(d.s)) return literalValues(d.s.type, d.sf, seen); }
    return null;
  };
  const api = { found: false, props: {}, bases: [], omitted: [] };
  const addMembers = (members, sf) => members.forEach((m) => { if (m.name) { const n = m.name.getText(sf).replace(/['"]/g, ''); api.props[n] = { values: literalValues(m.type, sf) }; } });
  const handleType = (t, sf, depth = 0) => {
    if (!t || depth > 5) return;
    if (ts.isTypeLiteralNode(t)) addMembers(t.members, sf);
    else if (ts.isIntersectionTypeNode(t) || ts.isUnionTypeNode(t)) t.types.forEach((x) => handleType(x, sf, depth + 1));
    else if (ts.isParenthesizedTypeNode(t)) handleType(t.type, sf, depth + 1);
    else if (ts.isTypeReferenceNode(t)) {
      const n = t.typeName.getText(sf);
      if (n === 'Omit' && t.typeArguments) { handleType(t.typeArguments[0], sf, depth + 1); const keys = literalValues(t.typeArguments[1], sf) || []; api.omitted.push(...keys); }
      else if (decls[n]) handleDecl(decls[n], depth + 1);
      else api.bases.push(n.split('.').pop());
    }
  };
  const handleDecl = ({ s, sf }, depth = 0) => {
    api.found = true;
    if (ts.isInterfaceDeclaration(s)) {
      addMembers(s.members, sf);
      (s.heritageClauses || []).forEach((h) => h.types.forEach((ht) => {
        const n = ht.expression.getText(sf);
        if (n === 'Omit' || n.endsWith('Omit')) {
          // Omit<Base, 'a' | 'b'>
          const base = ht.typeArguments && ht.typeArguments[0]; if (base) handleType(base, sf, depth + 1);
          const keys = ht.typeArguments && literalValues(ht.typeArguments[1], sf); if (keys) api.omitted.push(...keys);
        } else if (decls[n]) handleDecl(decls[n], depth + 1); else api.bases.push(n.split('.').pop());
      }));
    } else handleType(s.type, sf, depth);
  };
  if (decls[propsName]) handleDecl(decls[propsName]);
  api.html = api.bases.some((b) => HTML_BASES.test(b)) || api.bases.some((b) => /Radix|Props$/.test(b));
  api.radixText = api.bases.some((b) => /RadixTextProps|TextProps/.test(b));
  return api;
}
const dsApi = {};
for (const [k, [dir, name]] of Object.entries(TARGETS)) dsApi[k] = extractApi(dir, name);

function supports(api, prop) {
  if (api.props[prop]) return 'ds';
  if (api.omitted.includes(prop)) return 'omitted';
  if (api.radixText && RADIX_TEXT_EXTRA.includes(prop)) return 'inherited';
  if (isHtmlAttr(prop) && (api.html || prop === 'key' || prop === 'children' || prop === 'ref')) return 'html';
  if (api.bases.length && !api.bases.every((b) => HTML_BASES.test(b))) return 'maybe-inherited';
  return 'missing';
}

// ---------- mechanical vs semantic ----------
const LAYOUT = /^(m|mt|mb|ml|mr|mx|my|p|pt|pb|pl|pr|px|py|w|h|mw|mh|minW|maxW|maxWidth|minWidth|width|height|display|gap|flex|grow|shrink|justify|autoHeight|isFullWidth|fullWidth)$/;
const RENAMES = { isLoading: 'loading', iconBefore: 'leadingIcon', iconAfter: 'trailingIcon', isError: 'invalid', isDisabled: 'disabled', isOpen: 'open', onClose: 'onOpenChange',
  dataCy: 'data-testid', 'data-cy': 'data-testid', ariaLabel: 'aria-label', delayDuration: 'delay', place: 'side', helperText: 'description' };
const RADIX_VISUAL = /^(color|radius|highContrast|weight|size|variant|resize)$/;
const COMPOSE = /^(label|errorText|isLabelShown|tooltipMessage|tooltip)$/;
function isMechanical(i, dsKey, r, nm, layer) {
  if (i.kind === 'missing') {
    if (LAYOUT.test(i.prop) || i.prop === 'if') return true;
    if (RENAMES[i.prop]) return true;
    if (/^on(Change|Click)$/.test(i.prop) && ['Checkbox', 'Toggle', 'Radio', 'Select', 'DatePicker'].includes(dsKey)) return true;
    if (layer === 'radix-themes' && RADIX_VISUAL.test(i.prop)) return true;
    if (COMPOSE.test(i.prop) && ['Input', 'TextArea', 'Select', 'DatePicker', 'Checkbox'].includes(dsKey)) return true;
    if (i.prop === 'type' && dsKey === 'Spinner') return false;
    return false;
  }
  // value mismatch
  if (/^size$/.test(i.prop) && /^\d$/.test(i.value)) return true;               // Radix 1-9 scale
  if (layer === 'radix-themes' && /^(color|variant)$/.test(i.prop)) return true;  // Radix color names, surface
  if (/^size$/.test(i.prop) && /^(xs|small|medium|large|xlg|xxl|xxxl)$/.test(i.value)) return true;
  return false;
}
function mechLabel(i) { if (i.kind === 'value') return /^\d$/.test(i.value) ? i.prop + ' (Radix number scale)' : i.prop + ' values (mapping table)';
  if (LAYOUT.test(i.prop)) return 'layout props (m, mt, w…)'; if (i.prop === 'if') return 'if → conditional render'; if (RENAMES[i.prop]) return i.prop + ' → ' + RENAMES[i.prop];
  if (/^on(Change|Click)$/.test(i.prop)) return i.prop + ' → on…Change'; if (COMPOSE.test(i.prop)) return i.prop + ' → wrap in FormField'; return i.prop + ' (Radix visual prop)'; }

// ---------- legacy usage scan ----------
const ALIASES = [['@/', 'src/'], ['@atomic', 'src/components/@atomic'], ['core-components', 'src/core-components'], ['design-system', 'src/design-system'],
  ['components', 'src/components'], ['scenes', 'src/scenes'], ['modules', 'src/components/Modules'], ['styleguide', 'src/core-components/_Theme']];
function resolveSpec(spec, fromFile) { if (spec.startsWith('.')) return path.relative(productRoot, path.resolve(path.dirname(fromFile), spec));
  for (const [a, t] of ALIASES) if (spec === a || spec.startsWith(a.endsWith('/') ? a : a + '/')) return t + spec.slice(a.length); return 'pkg:' + spec; }
function layerOf(t) { if (t.startsWith('pkg:')) { const p = t.slice(4); if (p.startsWith('@radix-ui/themes')) return 'radix-themes'; if (p.startsWith('@radix-ui/')) return 'radix-primitives'; return 'third-party'; }
  if (t.startsWith('src/design-system')) return 'ds'; if (t.startsWith('src/components/@atomic')) return 'atomic'; if (t.startsWith('src/core-components')) return 'core';
  if (t.startsWith('src/components')) return 'legacy-shared'; if (t.startsWith('src/scenes')) return 'scene-local'; return 'other-local'; }
const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === 'node_modules' || e.name.startsWith('.')) continue; const p = path.join(d, e.name);
  if (e.isDirectory()) walk(p); else if (/\.(jsx?|tsx?)$/.test(e.name) && !/\.d\.ts$|__tests__|\.test\.|\.spec\.|\.stories\.|__mocks__/.test(p)) files.push(p); } })(path.join(productRoot, 'src'));

const usage = {}; // key ruleId|layer:name -> stats
for (const f of files) {
  const text = fs.readFileSync(f, 'utf8');
  const sf = ts.createSourceFile(f, text, ts.ScriptTarget.Latest, true, f.endsWith('.tsx') ? ts.ScriptKind.TSX : f.endsWith('.ts') ? ts.ScriptKind.TS : ts.ScriptKind.JSX);
  const imports = new Map();
  sf.statements.forEach((s) => { if (ts.isImportDeclaration(s) && s.importClause) { const target = resolveSpec(s.moduleSpecifier.text, f); const c = s.importClause;
    if (c.name) imports.set(c.name.text, { target, imported: 'default' });
    if (c.namedBindings && ts.isNamedImports(c.namedBindings)) c.namedBindings.elements.forEach((el) => imports.set(el.name.text, { target, imported: (el.propertyName || el.name).text })); } });
  (function visit(n) {
    if (ts.isJsxOpeningElement(n) || ts.isJsxSelfClosingElement(n)) {
      const tag = n.tagName.getText(sf);
      if (!tag.includes('.') && imports.has(tag)) {
        const imp = imports.get(tag); const layer = layerOf(imp.target); const nm = imp.imported === 'default' ? tag : imp.imported;
        const r = ['atomic', 'core', 'legacy-shared', 'radix-themes'].includes(layer) && matchRule(layer, nm);
        if (r && r.action === 'replace') {
          const dsKey = Object.keys(TARGETS).find((k) => r.ds === k || r.ds.split(' / ')[0] === k);
          if (dsKey) {
            const key = r.id + '|' + layer + ':' + nm;
            const u = usage[key] = usage[key] || { rule: r.id, ds: dsKey, impl: layer + ':' + nm, n: 0, direct: 0, spread: 0, props: {}, values: {}, examples: [] };
            u.n++; let ok = true, spread = false; const issues = [];
            n.attributes.properties.forEach((a) => {
              if (ts.isJsxSpreadAttribute(a)) { spread = true; return; }
              const p = a.name.getText(sf); const st = supports(dsApi[dsKey], p);
              u.props[p] = u.props[p] || { n: 0, status: st }; u.props[p].n++;
              if (st === 'missing' || st === 'omitted') { ok = false; issues.push({ prop: p, kind: 'missing' }); }
              const dsVals = dsApi[dsKey].props[p] && dsApi[dsKey].props[p].values;
              let lit = null; if (a.initializer) { if (ts.isStringLiteral(a.initializer)) lit = a.initializer.text; else if (ts.isJsxExpression(a.initializer) && a.initializer.expression && (ts.isStringLiteral(a.initializer.expression) || ts.isNumericLiteral(a.initializer.expression))) lit = a.initializer.expression.text; }
              if (lit !== null && dsVals) { const valid = dsVals.includes(lit); const vk = p + '=' + lit; u.values[vk] = u.values[vk] || { n: 0, valid }; u.values[vk].n++; if (!valid) { ok = false; issues.push({ prop: p, kind: 'value', value: lit }); } }
            });
            u.mech = u.mech || 0; u.sem = u.sem || 0; u.semProps = u.semProps || {}; u.mechProps = u.mechProps || {};
            if (spread) u.spread++; else if (ok) u.direct++;
            else { const sem = issues.filter((i) => !isMechanical(i, dsKey, r, nm, layer)); if (sem.length) { u.sem++; sem.forEach((i) => { const k = i.kind === 'value' ? i.prop + '=' + i.value : i.prop; u.semProps[k] = (u.semProps[k] || 0) + 1; }); } else { u.mech++; } issues.filter((i) => isMechanical(i, dsKey, r, nm, layer)).forEach((i) => { const k = mechLabel(i); u.mechProps[k] = (u.mechProps[k] || 0) + 1; }); }
            if (!ok && u.examples.length < 3) u.examples.push(path.relative(productRoot, f) + ':' + (sf.getLineAndCharacterOfPosition(n.getStart()).line + 1));
          }
        }
      }
    }
    ts.forEachChild(n, visit);
  })(sf);
}

const summary = {};
Object.values(usage).forEach((u) => { const s = summary[u.ds] = summary[u.ds] || { ds: u.ds, n: 0, direct: 0, spread: 0, mech: 0, sem: 0, impls: [] }; s.n += u.n; s.direct += u.direct; s.spread += u.spread; s.mech += u.mech || 0; s.sem += u.sem || 0;
  s.impls.push({ impl: u.impl, n: u.n, direct: u.direct, spread: u.spread,
    missing: Object.entries(u.props).filter(([, v]) => v.status === 'missing' || v.status === 'omitted').sort((a, b) => b[1].n - a[1].n).slice(0, 6).map(([k, v]) => k + ' ' + v.n),
    maybe: Object.entries(u.props).filter(([, v]) => v.status === 'maybe-inherited').sort((a, b) => b[1].n - a[1].n).slice(0, 4).map(([k, v]) => k + ' ' + v.n),
    badValues: Object.entries(u.values).filter(([, v]) => !v.valid).sort((a, b) => b[1].n - a[1].n).slice(0, 5).map(([k, v]) => k + ' ' + v.n),
    examples: u.examples, mech: u.mech || 0, sem: u.sem || 0,
    semTop: Object.entries(u.semProps || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ' ' + v),
    mechTop: Object.entries(u.mechProps || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => k + ' ' + v) }); });
Object.values(summary).forEach((s) => s.impls.sort((a, b) => b.n - a.n));
const apiOut = Object.fromEntries(Object.entries(dsApi).map(([k, a]) => [k, { found: a.found, props: Object.fromEntries(Object.entries(a.props).map(([p, v]) => [p, v.values])), bases: a.bases, omitted: a.omitted }]));
fs.writeFileSync('props.json', JSON.stringify({ dsApi: apiOut, summary: Object.values(summary).sort((a, b) => b.n - a.n) }, null, 1));
console.log(Object.values(summary).sort((a, b) => b.n - a.n).map((s) => `${s.ds}: n=${s.n} direct=${s.direct} mech=${s.mech} sem=${s.sem} spread=${s.spread}`).join('\n'));
console.log('DS API not found:', Object.entries(dsApi).filter(([, a]) => !a.found).map(([k]) => k).join(', '));
