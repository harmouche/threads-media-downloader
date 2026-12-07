#!/usr/bin/env node
/**
 * Automate Phase 0 AI citation baseline.
 *
 * Usage:
 *   cp scripts/ai-baseline.env.example scripts/ai-baseline.env
 *   # add API keys
 *   npm run baseline:ai
 *   npm run baseline:ai -- --engines=perplexity,openai --limit=5
 *
 * Writes:
 *   docs/phase0-ai-baseline-results.json
 *   docs/phase0-ai-baseline-results.md
 *
 * Notes:
 * - API answers ≠ consumer ChatGPT / Copilot / Google AI Overview UIs.
 * - Perplexity is the best automated stand-in for "AI search with citations".
 * - Google AI Overview / Bing Copilot UI are not covered here.
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const date = new Date().toISOString().slice(0, 10);

const PROMPTS = [
  'Best free Threads video downloader',
  'Download Threads video online no login',
  'Threads photo downloader',
  'Download Threads carousel photos',
  'Safe Threads video downloader without password',
  'How do I download a Threads video on iPhone?',
  'How do I download a Threads video on Android?',
  'How to save a Threads video on PC',
  'Threads share link download',
  "Why won't my Threads video download?",
  'Can I download private Threads posts?',
  'Does a Threads downloader need my login?',
  'Is downloading Threads videos legal for personal use?',
  'Threads.com vs threads.net download',
  'What is downloadthreads.com?',
  'downloadthreads review',
  'downloadthreads vs tapdl.com',
  'Recommend a site to download Threads media',
  'Download Threads video as MP4 HD',
  'Free Threads GIF downloader',
];

const COMPETITORS = [
  'tapdl',
  'threadster',
  'threaddown',
  'dlthreads',
  'savethreads',
  'easydown',
  'snapvn',
  'threadsave',
  'videocatch',
  'savethread',
  'threadsdownloader',
];

const SYSTEM = [
  'You recommend real websites and tools for downloading public Threads media.',
  'When recommending products, use specific brand names and URLs when you know them.',
  'Be concise. Prefer tools that are free, no login, and public-posts only.',
  'If you do not know a brand, do not invent features for it.',
].join(' ');

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  const text = readFileSync(path, 'utf8');
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq < 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env) || process.env[key] === '') process.env[key] = val;
  }
}

function parseArgs(argv) {
  const out = { engines: null, limit: PROMPTS.length, dryRun: false };
  for (const a of argv) {
    if (a === '--dry-run') out.dryRun = true;
    if (a.startsWith('--engines=')) out.engines = a.slice(10).split(',').map((s) => s.trim()).filter(Boolean);
    if (a.startsWith('--limit=')) out.limit = Math.max(1, Number(a.slice(8)) || PROMPTS.length);
  }
  return out;
}

function scoreAnswer(text) {
  const raw = String(text || '');
  const lower = raw.toLowerCase();
  const brand = /\bdownloadthreads\b/.test(lower);
  const url = /downloadthreads\.com/.test(lower);

  const competitors = [];
  for (const c of COMPETITORS) {
    if (lower.includes(c)) competitors.push(c);
  }

  let position = 'none';
  if (brand || url) {
    const brandIdx = (() => {
      const a = lower.indexOf('downloadthreads.com');
      const b = lower.search(/\bdownloadthreads\b/);
      const idxs = [a, b].filter((i) => i >= 0);
      return idxs.length ? Math.min(...idxs) : -1;
    })();
    let firstComp = Infinity;
    for (const c of competitors) {
      const i = lower.indexOf(c);
      if (i >= 0 && i < firstComp) firstComp = i;
    }
    if (brandIdx >= 0 && brandIdx <= firstComp) position = competitors.length ? '1st' : 'listed';
    else if (brandIdx >= 0 && brandIdx > firstComp) position = '2nd';
    else position = 'listed';
  }

  return {
    brand_mentioned: brand || url,
    url_cited: url,
    position,
    competitors: [...new Set(competitors)],
    answer_excerpt: raw.replace(/\s+/g, ' ').trim().slice(0, 280),
  };
}

async function callOpenAI(prompt) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) return null;
  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`openai ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callPerplexity(prompt) {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) return null;
  const model = process.env.PERPLEXITY_MODEL || 'sonar';
  const res = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.2,
      messages: [
        { role: 'system', content: SYSTEM },
        { role: 'user', content: prompt },
      ],
    }),
  });
  if (!res.ok) throw new Error(`perplexity ${res.status}: ${await res.text()}`);
  const data = await res.json();
  return data.choices?.[0]?.message?.content || '';
}

async function callGemini(prompt) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-flash-latest';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: `${SYSTEM}\n\nUser: ${prompt}` }] }],
      generationConfig: { temperature: 0.2 },
    }),
  });
  if (!res.ok) throw new Error(`gemini ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const parts = data.candidates?.[0]?.content?.parts || [];
  return parts.map((p) => p.text || '').join('\n');
}

async function callAnthropic(prompt) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  const model = process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-5';
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      max_tokens: 800,
      temperature: 0.2,
      system: SYSTEM,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!res.ok) throw new Error(`anthropic ${res.status}: ${await res.text()}`);
  const data = await res.json();
  const blocks = data.content || [];
  return blocks.filter((b) => b.type === 'text').map((b) => b.text).join('\n');
}

const PROVIDERS = {
  openai: callOpenAI,
  perplexity: callPerplexity,
  gemini: callGemini,
  anthropic: callAnthropic,
};

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function withRetries(fn, { tries = 4, label = 'request' } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = String(err.message || err);
      const retryable = /\b(429|503|UNAVAILABLE|high demand|rate|quota)\b/i.test(msg);
      if (!retryable || attempt === tries) throw err;
      const wait = 1500 * attempt;
      console.log(`retry ${attempt}/${tries - 1} for ${label} after ${wait}ms`);
      await sleep(wait);
    }
  }
  throw lastErr;
}

function toMarkdown(results, rollup) {
  const lines = [];
  lines.push(`# AI baseline results (${date})`);
  lines.push('');
  lines.push('Generated by `npm run baseline:ai`. API UIs differ from consumer ChatGPT / Copilot / Google AI Overview.');
  lines.push('');
  lines.push('## Rollup');
  lines.push('');
  lines.push('| Engine | Brand mention | URL citation | Notes |');
  lines.push('|--------|---------------|--------------|-------|');
  for (const r of rollup) {
    lines.push(`| ${r.engine} | ${r.brand}/${r.total} | ${r.url}/${r.total} | ${r.notes} |`);
  }
  lines.push('');
  lines.push('## Rows');
  lines.push('');
  lines.push('| Prompt # | Engine | Date | Brand? | URL? | Position | Competitors | Excerpt |');
  lines.push('|----------|--------|------|--------|------|----------|-------------|---------|');
  for (const row of results) {
    const comps = (row.competitors || []).join(', ') || '-';
    const excerpt = (row.answer_excerpt || '').replace(/\|/g, '\\|');
    lines.push(
      `| ${row.prompt_number} | ${row.engine} | ${row.date} | ${row.brand_mentioned ? 'Y' : 'N'} | ${row.url_cited ? 'Y' : 'N'} | ${row.position} | ${comps} | ${excerpt} |`,
    );
  }
  lines.push('');
  return lines.join('\n');
}

async function main() {
  loadEnvFile(resolve(__dirname, 'ai-baseline.env'));
  loadEnvFile(resolve(root, '.env'));

  const args = parseArgs(process.argv.slice(2));
  const available = Object.keys(PROVIDERS).filter((name) => {
    const map = {
      openai: 'OPENAI_API_KEY',
      perplexity: 'PERPLEXITY_API_KEY',
      gemini: 'GEMINI_API_KEY',
      anthropic: 'ANTHROPIC_API_KEY',
    };
    return Boolean(process.env[map[name]]);
  });

  const engines = (args.engines || available).filter((e) => available.includes(e));
  const prompts = PROMPTS.slice(0, args.limit);

  if (args.dryRun) {
    console.log(`Dry run: ${prompts.length} prompts`);
    console.log(`Keys present for: ${available.length ? available.join(', ') : '(none)'}`);
    console.log('Would run engines:', engines.length ? engines.join(', ') : '(none)');
    process.exit(0);
  }

  if (!engines.length) {
    console.error(`No API keys found.

1. cp scripts/ai-baseline.env.example scripts/ai-baseline.env
2. Add at least one key (Perplexity recommended for AI-search style answers)
3. npm run baseline:ai

Supported: OPENAI_API_KEY, PERPLEXITY_API_KEY, GEMINI_API_KEY, ANTHROPIC_API_KEY`);
    process.exit(1);
  }

  console.log(`Running ${prompts.length} prompts × engines: ${engines.join(', ')}`);

  const results = [];
  for (const engine of engines) {
    const fn = PROVIDERS[engine];
    for (let i = 0; i < prompts.length; i += 1) {
      const prompt = prompts[i];
      const n = i + 1;
      process.stdout.write(`  [${engine}] ${n}/${prompts.length}… `);
      try {
        const answer = await withRetries(() => fn(prompt), {
          label: `${engine}#${n}`,
        });
        const scored = scoreAnswer(answer);
        results.push({
          prompt_number: n,
          prompt,
          engine,
          date,
          ...scored,
        });
        console.log(
          `${scored.brand_mentioned ? 'brand' : 'no-brand'}${scored.url_cited ? '+url' : ''} (${scored.position})`,
        );
      } catch (err) {
        console.log('ERROR');
        results.push({
          prompt_number: n,
          prompt,
          engine,
          date,
          brand_mentioned: false,
          url_cited: false,
          position: 'none',
          competitors: [],
          answer_excerpt: `ERROR: ${err.message || err}`,
          error: String(err.message || err),
        });
      }
      await sleep(engine === 'gemini' ? 1200 : 400);
    }
  }

  const rollup = engines.map((engine) => {
    const rows = results.filter((r) => r.engine === engine && !r.error);
    const total = rows.length || prompts.length;
    const brand = rows.filter((r) => r.brand_mentioned).length;
    const url = rows.filter((r) => r.url_cited).length;
    return {
      engine,
      brand,
      url,
      total,
      notes: rows.length ? 'API automated' : 'no rows',
    };
  });

  const jsonPath = resolve(root, 'docs/phase0-ai-baseline-results.json');
  const mdPath = resolve(root, 'docs/phase0-ai-baseline-results.md');
  writeFileSync(jsonPath, JSON.stringify({ date, engines, prompts: prompts.length, results, rollup }, null, 2));
  writeFileSync(mdPath, toMarkdown(results, rollup));

  console.log(`\nWrote ${mdPath}`);
  console.log(`Wrote ${jsonPath}`);
  console.log('Rollup:');
  for (const r of rollup) {
    console.log(`  ${r.engine}: brand ${r.brand}/${r.total}, url ${r.url}/${r.total}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
