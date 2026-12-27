import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

export const GTM_CHECKS = [
  { id: 'meta_description', weight: 1, label: 'Meta description' },
  { id: 'og_tags', weight: 1.5, label: 'OpenGraph title & description' },
  { id: 'og_image', weight: 1.5, label: 'OpenGraph og:image' },
  { id: 'twitter_card', weight: 1, label: 'Twitter Card' },
  { id: 'canonical', weight: 1, label: 'Canonical URL' },
  { id: 'json_ld', weight: 1.5, label: 'Schema.org JSON-LD' },
  { id: 'robots_txt', weight: 0.75, label: 'robots.txt' },
  { id: 'sitemap_xml', weight: 0.75, label: 'sitemap.xml' },
  { id: 'llms_txt', weight: 1, label: 'llms.txt (AI discovery)' }
];

export function scoreHtmlAndEndpoints(html, endpoints = {}) {
  const text = String(html || '');
  const checks = {
    meta_description: /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(text),
    og_tags: /<meta[^>]+property=["']og:title["']/i.test(text) && /<meta[^>]+property=["']og:description["']/i.test(text),
    og_image: /<meta[^>]+property=["']og:image["'][^>]+content=["'][^"']+["']/i.test(text),
    twitter_card: /<meta[^>]+name=["']twitter:card["']/i.test(text),
    canonical: /<link[^>]+rel=["']canonical["'][^>]+href=["'][^"']+["']/i.test(text),
    json_ld: /<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i.test(text),
    robots_txt: Boolean(endpoints.robots_txt),
    sitemap_xml: Boolean(endpoints.sitemap_xml),
    llms_txt: Boolean(endpoints.llms_txt)
  };
  let score = 0;
  for (const c of GTM_CHECKS) {
    if (checks[c.id]) score += c.weight;
  }
  const missing = GTM_CHECKS.filter(c => !checks[c.id]).map(c => c.id);
  return { score: Number(score.toFixed(2)), maxScore: 10, checks, missing };
}

function curlGet(url) {
  try {
    const out = execFileSync('curl', ['-sS', '-L', '--max-time', '10', '-w', '\n%{http_code}', url], {
      encoding: 'utf8',
      maxBuffer: 4 * 1024 * 1024
    });
    const idx = out.lastIndexOf('\n');
    const body = idx >= 0 ? out.slice(0, idx) : '';
    const status = idx >= 0 ? Number(out.slice(idx + 1).trim()) : 0;
    return { status, body };
  } catch {
    return { status: 0, body: '' };
  }
}

export async function auditSite(entry) {
  const base = entry.url.replace(/\/+$/, '');
  const main = curlGet(entry.url);
  const robots = curlGet(`${base}/robots.txt`);
  const sitemap = curlGet(`${base}/sitemap.xml`);
  const llms = curlGet(`${base}/llms.txt`);
  const result = scoreHtmlAndEndpoints(main.body, {
    robots_txt: robots.status >= 200 && robots.status < 300,
    sitemap_xml: sitemap.status >= 200 && sitemap.status < 300,
    llms_txt: llms.status >= 200 && llms.status < 300
  });
  return { ...entry, status: main.status, ...result, auditedAt: new Date().toISOString() };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const catalogPath = process.argv[2] || 'data/catalog.json';
  const outPath = process.argv[3] || 'docs/data/gtm-scorecard.json';
  const catalog = JSON.parse(readFileSync(catalogPath, 'utf8'));
  const results = await Promise.all(catalog.map(auditSite));
  results.sort((a, b) => b.score - a.score);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), count: results.length, products: results }, null, 2));
  console.log(`Audited ${results.length} flagship products -> ${outPath}`);
}
