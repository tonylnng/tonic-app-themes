import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function parseCssBlocks(css) {
  const darkMatch = css.match(/:root,\s*\[data-theme="dark"\]\s*\{([\s\S]*?)\n\}/);
  const lightMatch = css.match(/\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/);
  const compactMatch = css.match(/\[data-density="compact"\]\s*\{([\s\S]*?)\n\}/);

  const extractVars = (block) => {
    const map = {};
    if (!block) return map;
    for (const m of block.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
      map[m[1].trim()] = m[2].trim().replace(/\s+/g, '');
    }
    return map;
  };

  return {
    dark: extractVars(darkMatch?.[1]),
    light: extractVars(lightMatch?.[1]),
    compact: extractVars(compactMatch?.[1]),
  };
}

function norm(val) {
  return String(val).trim().replace(/\s+/g, '');
}

async function main() {
  const errors = [];

  const tokensJson = JSON.parse(await fs.readFile(path.join(ROOT, 'tokens/signal.tokens.json'), 'utf8'));
  const tokensCss = await fs.readFile(path.join(ROOT, 'themes/app-theme-1/css/app-theme-1-tokens.css'), 'utf8');
  const parsed = parseCssBlocks(tokensCss);

  // Check Dark, Paper, AgentsDark, Typography, Radius, Shadow, Motion, Comfortable Density against :root
  const rootGroups = [
    tokensJson.color.dark,
    tokensJson.color.paper,
    tokensJson.color.agentsDark,
    tokensJson.typography,
    tokensJson.radius,
    tokensJson.motion,
    tokensJson.density.comfortable,
  ];
  for (const grp of rootGroups) {
    for (const [k, def] of Object.entries(grp)) {
      if (!def.$cssVar) continue;
      const got = parsed.dark[def.$cssVar];
      if (!got) errors.push(`Missing CSS dark/:root var ${def.$cssVar} (${k})`);
      else if (got !== norm(def.$value)) errors.push(`Mismatch ${def.$cssVar} in dark: JSON="${def.$value}" vs CSS="${got}"`);
    }
  }
  if (parsed.dark['--sh'] !== norm(tokensJson.shadow.dark.$value)) {
    errors.push(`Mismatch --sh in dark: JSON="${tokensJson.shadow.dark.$value}" vs CSS="${parsed.dark['--sh']}"`);
  }

  // Check Light + AgentsLight + Light shadow
  for (const grp of [tokensJson.color.light, tokensJson.color.agentsLight]) {
    for (const [k, def] of Object.entries(grp)) {
      if (!def.$cssVar) continue;
      const got = parsed.light[def.$cssVar];
      if (!got) errors.push(`Missing CSS light var ${def.$cssVar} (${k})`);
      else if (got !== norm(def.$value)) errors.push(`Mismatch ${def.$cssVar} in light: JSON="${def.$value}" vs CSS="${got}"`);
    }
  }
  if (parsed.light['--sh'] !== norm(tokensJson.shadow.light.$value)) {
    errors.push(`Mismatch --sh in light`);
  }

  // Check Compact density
  for (const [k, def] of Object.entries(tokensJson.density.compact)) {
    const got = parsed.compact[def.$cssVar];
    if (!got || got !== norm(def.$value)) {
      errors.push(`Mismatch compact density ${def.$cssVar} (${k})`);
    }
  }

  // Check 11 sample pages + 20 AI scenarios + docs + manifest + llms.txt + web modules
  const pagesData = JSON.parse(await fs.readFile(path.join(ROOT, 'data/pages.json'), 'utf8'));
  const compData = JSON.parse(await fs.readFile(path.join(ROOT, 'data/components.json'), 'utf8'));
  const aiData = JSON.parse(await fs.readFile(path.join(ROOT, 'data/ai-scenarios.json'), 'utf8'));
  const manifest = JSON.parse(await fs.readFile(path.join(ROOT, 'manifest.json'), 'utf8'));
  const llmsTxt = await fs.readFile(path.join(ROOT, 'llms.txt'), 'utf8');

  if (pagesData.pages.length !== 11) errors.push(`Expected 11 sample pages, got ${pagesData.pages.length}`);
  if (compData.groups.length !== 6) errors.push(`Expected 6 component groups, got ${compData.groups.length}`);
  if (aiData.scenarios.length !== 20) errors.push(`Expected 20 AI scenarios, got ${aiData.scenarios.length}`);

  if (manifest.samplePages?.length !== 11) errors.push(`manifest.json samplePages count != 11`);
  if (manifest.aiScenarios?.length !== 20) errors.push(`manifest.json aiScenarios count != 20`);

  for (const p of pagesData.pages) {
    const samplePath = path.join(ROOT, 'web/js/views/samples', `${p.slug}.js`);
    try { await fs.access(samplePath); } catch { errors.push(`Missing sample module: ${samplePath}`); }
    if (!llmsTxt.includes(p.slug)) errors.push(`llms.txt missing sample page slug: ${p.slug}`);
    if (!manifest.samplePages.some((m) => m.slug === p.slug)) errors.push(`manifest.json missing sample slug: ${p.slug}`);
  }

  for (const g of compData.groups) {
    try { await fs.access(path.join(ROOT, g.docPath)); } catch { errors.push(`Missing component doc: ${g.docPath}`); }
  }

  try { await fs.access(path.join(ROOT, 'docs/ai-scenarios/INDEX.md')); } catch { errors.push('Missing docs/ai-scenarios/INDEX.md'); }
  const rendererSrc = await fs.readFile(path.join(ROOT, 'web/js/ai-demos/scenario-renderers.js'), 'utf8');
  for (const s of aiData.scenarios) {
    const docFile = path.join(ROOT, 'docs/ai-scenarios', `${s.slug}.md`);
    try { await fs.access(docFile); } catch { errors.push(`Missing AI scenario doc: ${docFile}`); }
    if (!llmsTxt.includes(s.code)) errors.push(`llms.txt missing scenario code: ${s.code}`);
    if (!manifest.aiScenarios.some((m) => m.id === s.id)) errors.push(`manifest.json missing AI scenario: ${s.id}`);
    if (!rendererSrc.includes(`'${s.id}'`) && !rendererSrc.includes(`"${s.id}"`)) {
      errors.push(`scenario-renderers.js missing interactive renderer key for ${s.id}`);
    }
  }

  if (errors.length > 0) {
    console.error('[verify-sync] FAILED:\n - ' + errors.join('\n - '));
    process.exit(1);
  }
  console.log('[verify-sync] PASSED: tokens, CSS, manifest, llms.txt, 6 component docs, 11 sample pages, and 20 AI scenarios are 100% synced.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
