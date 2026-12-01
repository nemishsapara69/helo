#!/usr/bin/env node
/**
 * Enforces the repository file-size budget.
 *
 *   server/node-server/src/**  -> 150 lines
 *   client/src/**  -> 200 lines
 *   server/python-server/app, scripts -> 150 lines
 *
 * Exempt: tests, the single shared constants file, and generated content.
 * Run with `npm run lint:size`; exits non-zero when a file is over budget.
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');

const RULES = [
  { dir: 'server/node-server/src', max: 150 },
  { dir: 'client/src', max: 200 },
  { dir: 'scripts', max: 150 },
  { dir: 'server/python-server/app', max: 150 },
];

const EXEMPT_FILES = new Set(['shared/constants.ts']);
const EXEMPT_PATTERNS = [/\.test\.tsx?$/, /\.spec\.tsx?$/, /\.d\.ts$/, /\/test\//, /\/__mocks__\//];

function walk(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === 'dist') continue;
      files.push(...walk(full));
    } else if (/\.(ts|tsx|js|jsx|mjs|css|py|sh)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function lineCount(file) {
  const content = fs.readFileSync(file, 'utf8');
  if (content === '') return 0;
  return content.replace(/\n$/, '').split('\n').length;
}

const violations = [];
const checked = [];

for (const rule of RULES) {
  const dir = path.join(ROOT, rule.dir);
  if (!fs.existsSync(dir)) continue;
  for (const file of walk(dir)) {
    const relative = path.relative(ROOT, file).split(path.sep).join('/');
    if (EXEMPT_FILES.has(relative)) continue;
    if (EXEMPT_PATTERNS.some((pattern) => pattern.test(relative))) continue;
    const lines = lineCount(file);
    checked.push(relative);
    if (lines > rule.max) violations.push({ relative, lines, max: rule.max });
  }
}

if (violations.length > 0) {
  console.error(`\nFile size budget exceeded (${violations.length} file(s)):\n`);
  for (const v of violations) {
    console.error(`  ${v.relative}  ${v.lines} lines  (max ${v.max})`);
  }
  console.error('\nSplit the file into smaller modules before committing.\n');
  process.exit(1);
}

console.log(`File size check passed: ${checked.length} files within budget.`);
