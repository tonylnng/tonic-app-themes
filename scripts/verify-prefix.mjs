import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

async function walkFiles(dir, extFilter) {
  const out = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walkFiles(full, extFilter)));
    else if (!extFilter || extFilter(e.name)) out.push(full);
  }
  return out;
}

async function main() {
  const errors = [];

  // 1. CSS classes in themes/app-theme-1/css/*.css must start with .app-theme-1- (unless chained .is-* state modifier)
  const cssFiles = await walkFiles(path.join(ROOT, 'themes/app-theme-1/css'), (n) => n.endsWith('.css') && !n.endsWith('-all.css'));
  for (const file of cssFiles) {
    const text = await fs.readFile(file, 'utf8');
    // Match class selectors not preceded by another selector chain (or standalone lines)
    for (const line of text.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('/*') || trimmed.startsWith('*') || trimmed.startsWith('@')) continue;
      if (trimmed.includes('{') || trimmed.endsWith(',')) {
        const selectorPart = trimmed.split('{')[0];
        // Ignore data-attribute values or numbers like .07
        const cleaned = selectorPart.replace(/\[[^\]]+\]/g, '');
        for (const m of cleaned.matchAll(/(^|[\s,>+~])\.([a-zA-Z_-][a-zA-Z0-9_-]*)/g)) {
          const cls = m[2];
          if (!cls.startsWith('app-theme-1-')) {
            errors.push(`${path.relative(ROOT, file)}: unprefixed root class ".${cls}" in "${trimmed}"`);
          }
        }
      }
    }
  }

  // 2. Every data-review-target in web/ must start with app-theme-1-
  const webFiles = await walkFiles(path.join(ROOT, 'web'), (n) => n.endsWith('.html') || n.endsWith('.js'));
  for (const file of webFiles) {
    const text = await fs.readFile(file, 'utf8');
    for (const m of text.matchAll(/data-review-target="([^"$]+)"/g)) {
      if (!m[1].startsWith('app-theme-1-')) {
        errors.push(`${path.relative(ROOT, file)}: data-review-target="${m[1]}" missing app-theme-1- prefix`);
      }
    }
  }

  // 3. Docker & Caddy prefix checks
  for (const composeFile of ['docker-compose.yml', 'docker-compose.cohost.yml']) {
    const content = await fs.readFile(path.join(ROOT, composeFile), 'utf8');
    if (!/^name:\s*app-theme-1\s*$/m.test(content)) {
      errors.push(`${composeFile}: missing "name: app-theme-1"`);
    }
    for (const m of content.matchAll(/container_name:\s*([^\s#]+)/g)) {
      if (!m[1].startsWith('app-theme-1-')) errors.push(`${composeFile}: container_name "${m[1]}" missing app-theme-1- prefix`);
    }
    for (const m of content.matchAll(/image:\s*([^\s#:]+)/g)) {
      if (m[1] !== 'caddy' && !m[1].startsWith('app-theme-1-')) {
        errors.push(`${composeFile}: image "${m[1]}" missing app-theme-1- prefix`);
      }
    }
    if (!content.includes('app-theme-1-net')) {
      errors.push(`${composeFile}: missing app-theme-1-net network`);
    }
  }

  for (const caddyFile of ['deploy/Caddyfile.web', 'deploy/Caddyfile.proxy', 'deploy/Caddyfile.cohost.example']) {
    const content = await fs.readFile(path.join(ROOT, caddyFile), 'utf8');
    if (!content.includes('app-theme-1-web')) errors.push(`${caddyFile}: missing app-theme-1-web reference`);
  }

  if (errors.length > 0) {
    console.error('[verify-prefix] FAILED:\n - ' + errors.join('\n - '));
    process.exit(1);
  }
  console.log('[verify-prefix] PASSED: all CSS classes, review targets, Docker names, and Caddy targets follow app-theme-1- convention.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
