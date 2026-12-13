/**
 * Draft comparison and buyer-question pages, then regenerate sitemap.xml and llms.txt
 * from aeo/site-pages.json. Weekly scoring does not call this script.
 *
 * Usage: node scripts/aeo/generate-pages.mjs [--force]
 * --force rewrites generated HTML. Without it, existing drafts are left alone.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const FORCE = process.argv.includes('--force');
const ORIGIN = 'https://downloadthreads.com';

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

function log(message) {
  console.log(`aeo: ${message}`);
}

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function jsonLd(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}

function footerHtml() {
  return `  <footer class="site-footer">
    <nav aria-label="Footer">
      <a href="./how-to">How to</a>
      <a href="./faq">FAQ</a>
      <a href="./terms">Terms</a>
      <a href="./privacy">Privacy</a>
      <a href="./disclaimer">Disclaimer</a>
      <span class="guides-label">Guides</span>
      <a href="./about">About</a>
      <a href="./safety">Safety</a>
      <a href="./iphone">iPhone</a>
      <a href="./android">Android</a>
      <a href="./photos">Photos</a>
      <a href="./video">Video</a>
      <a href="./troubleshooting">Troubleshooting</a>
      <!-- AEO_COMPARE -->
    </nav>
    <p>downloadthreads does not host videos or images. Resolved links point at Meta CDN.</p>
    <p>Not affiliated with Meta Platforms, Inc. or Threads.</p>
  </footer>`;
}

function compareBlock(pages) {
  const links = pages
    .filter((page) => page.footerLabel)
    .map((page) => `      <a href=".${page.path}">${esc(page.footerLabel)}</a>`)
    .join('\n');
  return `<!-- aeo-compare-start -->
      <span class="guides-label">Compare</span>
${links}
      <!-- aeo-compare-end -->`;
}

function tableHtml(drafts, toolIds) {
  const head = drafts.columns
    .map(([, label]) => `<th scope="col">${esc(label)}</th>`)
    .join('');
  const rows = toolIds
    .map((id) => {
      const tool = drafts.tools[id];
      if (!tool) throw new Error(`Missing tool facts: ${id}`);
      const cells = drafts.columns
        .map(([key]) => `<td>${esc(tool[key] || 'Unknown')}</td>`)
        .join('');
      return `<tr><th scope="row">${esc(tool.name)}<br>${esc(tool.domain)}</th>${cells}</tr>`;
    })
    .join('\n');
  return `<div class="table-scroll">
        <table>
          <thead>
            <tr><th scope="col">Tool</th>${head}</tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>
      </div>
      <p>Competitor cells were read from each public homepage on ${esc(drafts.fetched)}. Unknown means that homepage did not state the fact. downloadthreads cells are this product's own limits. Written by downloadthreads. Row order is not a ranking.</p>`;
}

function pageHtml(page, draft, drafts, compare) {
  const url = `${ORIGIN}${page.path}`;
  const crumbName = draft.title;
  const answer = draft.paragraphs.slice(0, 2).join(' ');
  const blocks = [];
  blocks.push(`<h1 class="page-title">${esc(draft.title)}</h1>`);
  blocks.push('<article class="prose">');
  for (const paragraph of draft.paragraphs) {
    blocks.push(`      <p>${esc(paragraph)}</p>`);
  }
  if (draft.kind === 'compare') {
    blocks.push(tableHtml(drafts, draft.tools));
  }
  if (draft.links?.length) {
    const links = draft.links
      .map(([href, label]) => `<a class="btn btn-ghost" href="${esc(href)}">${esc(label)}</a>`)
      .join(' ');
    blocks.push(`      <p class="cta-row"><a class="btn btn-primary" href="./">Open downloadthreads</a> ${links}</p>`);
  }
  blocks.push('      <p class="updated-line">Last verified: 2026-12-13</p>');
  blocks.push('    </article>');

  const graph = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
        { '@type': 'ListItem', position: 2, name: crumbName, item: url },
      ],
    },
  ];
  if (draft.kind === 'question') {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: draft.title,
          acceptedAnswer: { '@type': 'Answer', text: answer },
        },
      ],
    });
  } else {
    graph.push({
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: draft.title,
      url,
      description: draft.description,
      isPartOf: `${ORIGIN}/`,
    });
  }

  const ld = graph
    .map(
      (item) => `  <script type="application/ld+json">
  ${jsonLd(item)}
  </script>`
    )
    .join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${esc(draft.description)}">
  <title>${esc(draft.title)} | downloadthreads</title>
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="downloadthreads">
  <meta property="og:title" content="${esc(draft.title)} | downloadthreads">
  <meta property="og:description" content="${esc(draft.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${ORIGIN}/og-image.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(draft.title)} | downloadthreads">
  <meta name="twitter:description" content="${esc(draft.description)}">
  <meta name="twitter:image" content="${ORIGIN}/og-image.png">
  <link rel="icon" href="./favicon.svg" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="./css/site.css">
  <style>
    .prose .table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; margin: 1rem 0; }
    .prose .table-scroll table { min-width: 52rem; margin: 0; }
    .prose .cta-row .btn-primary { color: #062019; }
    .prose .cta-row .btn-ghost { color: inherit; }
  </style>
${ld}
</head>
<body>
  <header class="site-header">
    <div class="nav">
      <a class="brand" href="./">download<span>threads</span></a>
      <ul class="nav-links">
        <li><a href="./how-to">How to</a></li>
        <li><a href="./faq">FAQ</a></li>
        <li><a href="./disclaimer">Disclaimer</a></li>
      </ul>
    </div>
  </header>

  <main class="shell">
    ${blocks.join('\n')}
  </main>

${footerHtml().replace('<!-- AEO_COMPARE -->', compare.trim())}
  <script>
    window.__GA_MEASUREMENT_ID = 'G-PHHFNQ127G';
  </script>
  <script type="module">
    import { initAnalytics } from './js/analytics.js';
    initAnalytics();
  </script>
</body>
</html>
`;
}

function writePages(site, drafts, compare) {
  const byPath = new Map(drafts.pages.map((page) => [page.path, page]));
  for (const page of site.pages.filter((item) => item.generated)) {
    const draft = byPath.get(page.path);
    if (!draft) {
      throw new Error(`aeo/page-drafts.json has no draft for ${page.path}`);
    }
    const dest = path.join(ROOT, page.file);
    if (fs.existsSync(dest) && !FORCE) {
      log(`skip existing ${page.file} (hand edits kept). Pass --force to rewrite the draft.`);
      continue;
    }
    fs.writeFileSync(dest, pageHtml(page, draft, drafts, compare));
    log(`wrote ${page.file}`);
  }
}

function patchFooters(site, compare) {
  const block = compareBlock(site.pages);
  for (const page of site.pages) {
    const dest = path.join(ROOT, page.file);
    if (!fs.existsSync(dest)) {
      log(`footer skip, missing ${page.file}`);
      continue;
    }
    let html = fs.readFileSync(dest, 'utf8');
    if (!html.includes('class="site-footer"')) continue;
    if (html.includes('<!-- aeo-compare-start -->')) {
      html = html.replace(
        /<!-- aeo-compare-start -->[\s\S]*?<!-- aeo-compare-end -->/,
        block.trim()
      );
    } else {
      html = html.replace(
        /(<footer class="site-footer">[\s\S]*?)(<\/nav>)/,
        `$1      ${block.trim()}\n    $2`
      );
    }
    fs.writeFileSync(dest, html);
    log(`footer links updated in ${page.file}`);
  }
}

function sitemapXml(site) {
  const urls = site.pages
    .filter((page) => page.sitemap)
    .slice()
    .sort((a, b) => (a.sitemapOrder || 100) - (b.sitemapOrder || 100))
    .map((page) => {
      const loc = `${site.origin}${page.path === '/' ? '/' : page.path}`;
      const bits = ['  <url>', `    <loc>${loc}</loc>`];
      if (page.sitemap.lastmod) bits.push(`    <lastmod>${page.sitemap.lastmod}</lastmod>`);
      bits.push(`    <changefreq>${page.sitemap.changefreq}</changefreq>`);
      bits.push(`    <priority>${page.sitemap.priority}</priority>`);
      bits.push('  </url>');
      return bits.join('\n');
    })
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function llmsTxt(site) {
  const section = (name, key) => {
    const lines = site.pages
      .filter((page) => page.llmsSection === key && page.llms)
      .map((page) => `- ${page.llms}`);
    return `## ${name}\n\n${lines.join('\n')}\n`;
  };
  const optional = site.optional.map((line) => `- ${line}`).join('\n');
  const facts = site.keyFacts.map((line) => `- ${line}`).join('\n');
  return `${site.intro}
${section('Primary', 'primary')}
${section('Legal', 'legal')}
## Optional

${optional}

${section('Compare', 'compare')}
## Key facts

${facts}
`;
}

function patchLlmsFull(site) {
  const dest = path.join(ROOT, 'llms-full.txt');
  if (!fs.existsSync(dest)) {
    log('llms-full.txt missing, skipped');
    return;
  }
  const paths = site.pages.map((page) => page.path).join(', ');
  let text = fs.readFileSync(dest, 'utf8');
  const line = `- Related pages for grounding: ${paths}`;
  if (text.includes('Related pages for grounding:')) {
    text = text.replace(/- Related pages for grounding:.*$/m, line);
  } else {
    text += `\n${line}\n`;
  }
  fs.writeFileSync(dest, text);
  log('updated related pages in llms-full.txt');
}

function readIndexNowKey() {
  const file = path.join(ROOT, 'aeo/indexnow.key');
  if (!fs.existsSync(file)) return null;
  const line = fs
    .readFileSync(file, 'utf8')
    .split('\n')
    .map((item) => item.trim())
    .find((item) => item && !item.startsWith('#'));
  if (!line || !/^[a-fA-F0-9]{8,128}$/.test(line)) return null;
  return line.toLowerCase();
}

function changedUrls(previous, next) {
  const pick = (xml) => {
    const map = new Map();
    const blocks = xml.split('<url>').slice(1);
    for (const block of blocks) {
      const loc = (block.match(/<loc>([^<]+)<\/loc>/) || [])[1];
      const lastmod = (block.match(/<lastmod>([^<]+)<\/lastmod>/) || [])[1] || '';
      if (loc) map.set(loc, lastmod);
    }
    return map;
  };
  const before = pick(previous);
  const after = pick(next);
  const urls = [];
  for (const [loc, lastmod] of after) {
    if (before.get(loc) !== lastmod) urls.push(loc);
  }
  return urls;
}

async function pingIndexNow(urls) {
  if (!urls.length) {
    log('IndexNow ping skipped: sitemap unchanged.');
    return;
  }
  const key = readIndexNowKey();
  if (!key) {
    log(
      'IndexNow ping skipped: no registered key. Add the Bing Webmaster key as one hex line in aeo/indexnow.key, then rerun generate. See aeo/README.md.'
    );
    return;
  }
  const keyFile = path.join(ROOT, `${key}.txt`);
  fs.writeFileSync(keyFile, `${key}\n`);
  log(`wrote public IndexNow key file ${key}.txt`);
  const body = {
    host: 'downloadthreads.com',
    key,
    keyLocation: `${ORIGIN}/${key}.txt`,
    urlList: urls.slice(0, 10000),
  };
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify(body),
  });
  log(`IndexNow ping status ${response.status} for ${body.urlList.length} url(s)`);
  if (!response.ok) {
    const text = await response.text();
    log(`IndexNow response body (trimmed): ${text.slice(0, 300)}`);
  }
}

async function main() {
  const site = readJson('aeo/site-pages.json');
  const drafts = readJson('aeo/page-drafts.json');
  const compare = compareBlock(site.pages);
  writePages(site, drafts, compare);
  patchFooters(site, compare);

  const sitemapPath = path.join(ROOT, 'sitemap.xml');
  const previous = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  const next = sitemapXml(site);
  fs.writeFileSync(sitemapPath, next);
  fs.writeFileSync(path.join(ROOT, 'llms.txt'), llmsTxt(site));
  patchLlmsFull(site);
  log('regenerated sitemap.xml and llms.txt from aeo/site-pages.json');
  await pingIndexNow(changedUrls(previous, next));
}

main().catch((err) => {
  console.error('aeo: generate failed', err && err.stack ? err.stack : err);
  process.exit(1);
});
