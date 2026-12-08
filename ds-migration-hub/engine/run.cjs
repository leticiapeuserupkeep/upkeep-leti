#!/usr/bin/env node
// DS Migration Hub — audit engine entry point.
// Reads two local checkouts of upkeepapp/web-app (product ref + DS ref), writes a findings-only snapshot.
// It never writes to the audited repos and never copies source code into the snapshot.
//
// Usage: node engine/run.cjs --product <path> --ds <path> [--scope full] [--trigger manual]
const { execSync, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const METHODOLOGY_VERSION = '0.4.0'; // 0.2.0: screens and per-screen status · 0.3.0: section totals, gaps · 0.4.0: mapping 1.1 (Accordion, Drawer, Banner, Callout, Uploader)
const args = Object.fromEntries(process.argv.slice(2).reduce((acc, a, i, arr) => (a.startsWith('--') ? [...acc, [a.slice(2), arr[i + 1]]] : acc), []));
if (!args.product || !args.ds) { console.error('Usage: node engine/run.cjs --product <web-app checkout> --ds <web-app checkout on the DS branch>'); process.exit(1); }
const productRoot = path.resolve(args.product);
const dsRoot = path.resolve(args.ds);
const engineDir = __dirname;
const workDir = path.join(engineDir, '.work');
const outDir = path.join(engineDir, '..', 'public', 'data');
fs.mkdirSync(workDir, { recursive: true });
fs.mkdirSync(path.join(outDir, 'runs'), { recursive: true });

const git = (root, cmd) => execSync(`git -C "${root}" ${cmd}`, { encoding: 'utf8' }).trim();
const repoMeta = (root) => ({
  repo: git(root, 'remote get-url origin').replace(/^.*github\.com[:/]/, '').replace(/\.git$/, ''),
  branch: git(root, 'rev-parse --abbrev-ref HEAD'),
  commit: git(root, 'rev-parse HEAD'),
  commitDate: git(root, 'log -1 --format=%cI'),
});
const node = (script, scriptArgs) => execFileSync(process.execPath, [path.join(engineDir, script), ...scriptArgs], { cwd: workDir, encoding: 'utf8', maxBuffer: 1 << 28 });
const t0 = Date.now();

// 1. Scan both refs
const scanProduct = JSON.parse(node('probe.cjs', [productRoot]));
const scanDs = JSON.parse(node('probe.cjs', [dsRoot]));

// 2. Aggregate component families (product ref) for the mapping
const agg = {};
for (const c of scanProduct.all) {
  const root = c.name.split('.')[0]; const k = c.layer + '|' + root + '|' + c.target;
  agg[k] = agg[k] || { layer: c.layer, name: root, target: c.target, n: 0, files: 0, scenes: new Set() };
  agg[k].n += c.n; agg[k].files += c.files; c.scenes.forEach((s) => agg[k].scenes.add(s));
}
const aggRows = Object.values(agg).map((r) => ({ ...r, scenes: [...r.scenes] })).sort((a, b) => b.n - a.n);
fs.writeFileSync(path.join(workDir, 'agg.json'), JSON.stringify(aggRows));

// 3. Apply mapping rules
const mapping = require('./mapping.v1.json');
const rules = mapping.rules.map((r) => ({ ...r, L: new RegExp('^(' + r.layer + ')$'), N: new RegExp(r.name) }));
const matchRule = (layer, name) => rules.find((x) => x.L.test(layer) && x.N.test(name));
const nonDs = aggRows.filter((r) => r.layer !== 'ds');
const total = nonDs.reduce((a, b) => a + b.n, 0);
const byRule = {};
const byAction = {};
for (const r of nonDs) {
  const hit = matchRule(r.layer, r.name); if (!hit) continue;
  byAction[hit.action] = (byAction[hit.action] || 0) + r.n;
  const b = byRule[hit.id] = byRule[hit.id] || { id: hit.id, ds: hit.ds, action: hit.action, why: hit.why, instances: 0, implementations: 0, scenes: new Set(), layers: new Set(), legacy: {} };
  b.instances += r.n; b.implementations++; r.scenes.forEach((s) => b.scenes.add(s)); b.layers.add(r.layer);
  const lk = r.layer + ':' + r.name; b.legacy[lk] = b.legacy[lk] || { layer: r.layer, name: r.name, instances: 0, paths: [] };
  b.legacy[lk].instances += r.n; if (!r.target.startsWith('pkg:') && b.legacy[lk].paths.length < 3) b.legacy[lk].paths.push(r.target);
}

// 4. Long tail: classify by what each component renders
node('classify.cjs', [productRoot]);
const longtail = JSON.parse(fs.readFileSync(path.join(workDir, 'longtail.json'), 'utf8'));
const ICON = /icon|svg/i;
function bucket(x) {
  if (x.kind === 'unresolved') return /\.svg$/.test(x.file || x.target) || ICON.test(x.name) ? 'icon' : 'review-other';
  if (x.kind === 'package') return 'review-other';
  if (x.kind === 'no-jsx') return /styled\.(js|ts)x?$/.test(x.file || '') ? 'styled-layout' : 'behavior';
  if (x.kind === 'styled') { const t = x.styledTarget || '';
    if (/^styled\((Div|Row|Column|Flex|Box|Wrapper|Container)\)$/.test(t) || t === 'layout' || t === '—') return 'styled-layout';
    if (/^styled\(.*[Ii]con\)$/.test(t) || t === 'icon') return 'icon';
    if (/^styled\((BaseText|TagText|Text)\)$/.test(t)) return 'styled-primitive:Text';
    if (t.startsWith('styled(')) return 'styled-layout';
    return 'styled-primitive:' + t; }
  if (x.kind === 'composite' || x.kind === 'mixed' || x.kind === 'local-only') return 'composite';
  if (x.kind === 'custom-visual') return 'custom-visual';
  if (x.kind === 'third-party-wrapper') return 'third-party';
  return 'review-other';
}
const bucketAction = (b) => (b === 'styled-layout' || b === 'composite' ? 'keep' : b === 'icon' ? 'adapt' : b === 'behavior' ? 'exclude' : /override/.test(b) ? 'review' : b.startsWith('styled-primitive:') ? 'replace' : 'review');
const longtailOut = longtail.map((x) => { const b = bucket(x); return { layer: x.layer, name: x.name, file: x.file || x.target, instances: x.n, scenes: x.scenes, class: b.startsWith('styled-primitive:') ? 'styled-primitive' : b, imitates: b.startsWith('styled-primitive:') ? b.slice(17) : null, action: bucketAction(b) }; });
longtailOut.forEach((x) => { byAction[x.action] = (byAction[x.action] || 0) + x.instances; });

// 5. Prop compatibility for Replace rows
node('compare.cjs', [productRoot, dsRoot]);
const props = JSON.parse(fs.readFileSync(path.join(workDir, 'props.json'), 'utf8'));

// 5b. Screens: classify every UI-library instance on every routed screen
node('screens.cjs', [productRoot]);
const screensRaw = JSON.parse(fs.readFileSync(path.join(workDir, 'screens-raw.json'), 'utf8'));
const ltOutByKey = new Map(longtail.map((x, i) => [x.layer + '|' + x.name + '|' + x.target, longtailOut[i]]));
// Status of one instance: applied (DS), change (replace / adapt), create (DS gap), review (needs a person), ok (keep / exclude)
const STATUS = { replace: 'change', adapt: 'change', create: 'create', review: 'review', keep: 'ok', exclude: 'ok' };
function classifyKey(key) {
  const [layer, name, target] = key.split('|');
  if (layer === 'ds') return { status: 'applied', ds: name, action: 'applied' };
  const hit = matchRule(layer, name);
  if (hit) return { status: STATUS[hit.action], ds: hit.gap || hit.ds, action: hit.action, rule: hit.id };
  const lt = ltOutByKey.get(key);
  if (lt) return { status: STATUS[lt.action], ds: lt.imitates || null, action: lt.action };
  return { status: 'review', ds: null, action: 'review' };
}
const emptyCounts = () => ({ applied: 0, change: 0, create: 0, review: 0, ok: 0 });
function summarize(instances) {
  const counts = emptyCounts(); const items = {};
  for (const [key, n] of Object.entries(instances)) {
    const c = classifyKey(key); counts[c.status] += n;
    const [layer, name] = key.split('|');
    const ik = c.status + '|' + name + '|' + (c.ds || '');
    items[ik] = items[ik] || { status: c.status, name, layer, ds: c.ds, action: c.action, rule: c.rule || null, n: 0 };
    items[ik].n += n;
  }
  const list = Object.values(items).filter((i) => i.status !== 'ok').sort((a, b) => b.n - a.n);
  return { counts, items: list };
}
const screens = screensRaw.screens.map((s) => ({ entry: s.entry, component: s.component, scene: s.scene, scenesUsed: s.scenesUsed, routes: s.routes, files: s.files, ...summarize(s.instances) }));
const screensAll = summarize(screensRaw.unique);
const screensTotals = screensAll.counts;
const sections = screensRaw.sections.map((x) => ({ scene: x.scene, files: x.files, ...summarize(x.instances) }));

// Gaps: what blocks the migration. "create" = the DS has no component; "review" = a person must decide.
function gapsOf(status, groupOf) {
  const g = {};
  for (const [key, n] of Object.entries(screensRaw.unique)) {
    const c = classifyKey(key); if (c.status !== status) continue;
    const [layer, name] = key.split('|'); const id = groupOf(c, name);
    const rule = c.rule ? mapping.rules.find((r) => r.id === c.rule) : null;
    g[id] = g[id] || { id, name: c.ds && c.ds !== '—' ? c.ds : name, why: rule ? rule.why : null, instances: 0, legacy: {}, screens: new Set(), sections: new Set() };
    g[id].instances += n; g[id].legacy[name] = (g[id].legacy[name] || 0) + n;
  }
  for (const sc of screens) for (const i of sc.items) {
    if (i.status !== status) continue; const id = groupOf(i, i.name);
    if (g[id]) { g[id].screens.add(sc.entry); g[id].sections.add(sc.scene); }
  }
  return Object.values(g).map((x) => ({ ...x, legacy: Object.entries(x.legacy).sort((a, b) => b[1] - a[1]).map(([name, n]) => ({ name, n })), screens: x.screens.size, sections: [...x.sections] }))
    .sort((a, b) => b.screens - a.screens || b.instances - a.instances);
}
const gaps = {
  create: gapsOf('create', (c) => c.rule || 'other'),
  review: gapsOf('review', (c, name) => c.rule || (c.ds || name)),
};


// 6. DS inventory on both refs (folders + stories)
function dsInventory(root) {
  const base = path.join(root, 'src/design-system/components'); const out = [];
  if (!fs.existsSync(base)) return out;
  for (const level of fs.readdirSync(base)) {
    const lp = path.join(base, level); if (!fs.statSync(lp).isDirectory()) continue;
    for (const c of fs.readdirSync(lp)) {
      const cp = path.join(lp, c); if (!fs.statSync(cp).isDirectory()) continue;
      const story = fs.readdirSync(cp).find((f) => /\.stories\./.test(f));
      const stories = story ? (fs.readFileSync(path.join(cp, story), 'utf8').match(/^export const \w+/gm) || []).length : 0;
      const tests = fs.existsSync(path.join(cp, '__tests__'));
      out.push({ level, name: c, stories, tests });
    }
  }
  return out;
}
const readmeMentions = (root) => { const p = path.join(root, 'src/design-system/README.md'); return fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : ''; };
const dsReadme = readmeMentions(dsRoot);
const invDs = dsInventory(dsRoot).map((c) => ({ ...c, inReadme: dsReadme.includes(c.name), onMain: false }));
const invMain = new Set(dsInventory(productRoot).map((c) => c.level + '/' + c.name));
invDs.forEach((c) => { c.onMain = invMain.has(c.level + '/' + c.name); });

// 7. Routes
const routesSrc = fs.existsSync(path.join(productRoot, 'src/routes.js')) ? fs.readFileSync(path.join(productRoot, 'src/routes.js'), 'utf8') : '';
const routes = { paths: (routesSrc.match(/\bpath:/g) || []).length, guards: [...new Set(routesSrc.match(/\bcan[A-Z]\w+/g) || [])].length };

// 8. Snapshot
const product = repoMeta(productRoot); const ds = repoMeta(dsRoot);
const createdAt = new Date().toISOString();
const id = createdAt.slice(0, 10) + '-' + product.commit.slice(0, 7);
const UI = ['ds', 'atomic', 'core', 'legacy-shared', 'radix-themes'];
const share = (s) => { const den = UI.reduce((a, k) => a + (s.layerTotals[k] || 0), 0); return { ds: s.layerTotals.ds || 0, denominator: den, pct: den ? (s.layerTotals.ds || 0) / den : null }; };
const snapshot = {
  meta: { id, createdAt, methodologyVersion: METHODOLOGY_VERSION, mappingVersion: mapping.version, scope: args.scope || 'full', trigger: args.trigger || 'manual', durationMs: Date.now() - t0, product, ds,
    confidence: { scan: 'verified', mapping: 'inferred', longtail: 'inferred', props: 'verified (syntactic)', screens: 'inferred (routes → imports)', approval: 'not tracked yet' } },
  scan: {
    product: { files: scanProduct.analyzedFiles, parseErrors: scanProduct.parseErrors, jsx: scanProduct.jsxTotal, layerTotals: scanProduct.layerTotals, hex: scanProduct.hex, px: scanProduct.px, share: share(scanProduct) },
    ds: { files: scanDs.analyzedFiles, parseErrors: scanDs.parseErrors, jsx: scanDs.jsxTotal, layerTotals: scanDs.layerTotals, hex: scanDs.hex, px: scanDs.px, share: share(scanDs) },
  },
  scenes: Object.entries(scanProduct.sceneLayer).map(([scene, layers]) => ({ scene, layers, total: Object.values(layers).reduce((a, b) => a + b, 0) })).sort((a, b) => b.total - a.total),
  mapping: {
    totalInstances: total, byAction,
    rules: Object.values(byRule).map((b) => ({ ...b, scenes: b.scenes.size, layers: [...b.layers], legacy: Object.values(b.legacy).sort((x, y) => y.instances - x.instances) })).sort((a, b) => b.instances - a.instances),
  },
  longtail: longtailOut.sort((a, b) => b.instances - a.instances),
  props: props.summary,
  dsApi: props.dsApi,
  dsInventory: invDs,
  routes,
  screens: { routes: screensRaw.routes, reachableFiles: screensRaw.reachableFiles, totals: screensTotals, items: screensAll.items, list: screens, sections, gaps },
};
fs.writeFileSync(path.join(outDir, 'runs', id + '.json'), JSON.stringify(snapshot));
const indexPath = path.join(outDir, 'index.json');
const index = fs.existsSync(indexPath) ? JSON.parse(fs.readFileSync(indexPath, 'utf8')) : { runs: [] };
index.runs = [{ id, createdAt, scope: snapshot.meta.scope, trigger: snapshot.meta.trigger, methodologyVersion: METHODOLOGY_VERSION, product: { branch: product.branch, commit: product.commit }, ds: { branch: ds.branch, commit: ds.commit } },
  ...index.runs.filter((r) => r.id !== id)];
fs.writeFileSync(indexPath, JSON.stringify(index, null, 1));
fs.rmSync(workDir, { recursive: true, force: true });
console.log(`Audit ${id} written in ${Date.now() - t0} ms → public/data/runs/${id}.json`);
