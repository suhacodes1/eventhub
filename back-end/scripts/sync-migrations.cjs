#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'src', 'main', 'resources', 'db', 'migration');
const destDir = path.join(__dirname, '..', 'supabase', 'migrations');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

if (!fs.existsSync(srcDir)) {
  console.error('Source migrations directory not found:', srcDir);
  process.exit(1);
}

const files = fs.readdirSync(srcDir)
  .filter(f => /^V\d+__.*\.sql$/i.test(f))
  .sort();

// Determine padding width so lexicographic order matches numeric order
const versions = files.map(f => Number(/^V(\d+)__/.exec(f)[1]));
const maxDigits = String(Math.max(...versions)).length;

const existing = new Set(fs.readdirSync(destDir));

files.forEach((file) => {
  const src = path.join(srcDir, file);
  const match = /^V(\d+)__(.*)\.sql$/i.exec(file);
  if (!match) return;
  const version = String(Number(match[1])).padStart(maxDigits, '0'); // pad to consistent width
  const name = match[2].replace(/\s+/g, '_');

  // Rename to <version>_<name>.sql (e.g., V3__x.sql -> 3_x.sql)
  const targetName = `${version}_${name}.sql`;

  const dest = path.join(destDir, targetName);
  fs.copyFileSync(src, dest);
  existing.add(targetName);
  console.log('Synced', file, '->', path.basename(dest));
});

console.log('Done.');

