#!/usr/bin/env node
// Copies the Design System token CSS (color, space, size, radius, text, control, motion, elevation)
// from a web-app checkout on the DS branch into src/styles/ds-tokens. Tokens only, no component source.
// Usage: node engine/sync-tokens.cjs --ds <path>
const fs = require('fs');
const path = require('path');
const i = process.argv.indexOf('--ds');
if (i < 0) { console.error('Usage: node engine/sync-tokens.cjs --ds <web-app checkout>'); process.exit(1); }
const src = path.join(path.resolve(process.argv[i + 1]), 'src/design-system/styles');
const dest = path.join(__dirname, '..', 'src/styles/ds-tokens');
fs.mkdirSync(dest, { recursive: true });
const files = fs.readdirSync(src).filter((f) => f.endsWith('-tokens.css'));
for (const f of files) fs.copyFileSync(path.join(src, f), path.join(dest, f));
fs.writeFileSync(path.join(dest, 'index.css'), files.map((f) => `@import './${f}';`).join('\n') + '\n');
console.log(`Synced ${files.length} token files from ${src}`);
