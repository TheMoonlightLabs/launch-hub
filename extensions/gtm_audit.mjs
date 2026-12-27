import { execFileSync } from 'node:child_process';

const CHECKS = [
  { id: 'meta_description', weight: 1 },
  { id: 'og_tags', weight: 1.5 },
  { id: 'og_image', weight: 1.5 },
  { id: 'twitter_card', weight: 1 },
  { id: 'canonical', weight: 1 },
  { id: 'json_ld', weight: 1.5 },
  { id: 'robots_txt', weight: 0.75 },
  { id: 'sitemap_xml', weight: 0.75 },
  { id: 'llms_txt', weight: 1 }
];

function curlGet(url) {
  try {
    const out = execFileSync('curl', ['-sS', '-L', '--max-time', '10', '-w', '\n%{http_code}', url], {
      encoding: 'utf8',
      maxBuffer: 2 * 1024 * 1024
    });
    const idx = out.lastIndexOf('\n');
    return {
      body: idx >= 0 ? out.slice(0, idx) : '',
      status: idx >= 0 ? Number(out.slice(idx + 1).trim()) : 0
    };
  } catch {
    return { body: '', status: 0 };
  }
}

export function auditUrl(url) {
  const base = String(url).replace(/\/+$/, '');
  const main = curlGet(url);
  const robots = curlGet(`${base}/robots.txt`);
  const sitemap = curlGet(`${base}/sitemap.xml`);
  const llms = curlGet(`${base}/llms.txt`);
  const text = main.body || '';
  const checks = {
    meta_description: /<meta[^>]+name=["']description["'][^>]+content=["'][^"']+["']/i.test(text),
    og_tags: /<meta[^>]+property=["']og:title["']/i.test(text) && /<meta[^>]+property=["']og:description["']/i.test(text),
    og_image: /<meta[^>]+property=["']og:image["'][^>]+content=["'][^"']+["']/i.test(text),
    twitter_card: /<meta[^>]+name=["']twitter:card["']/i.test(text),
    canonical: /<link[^>]+rel=["']canonical["'][^>]+href=["'][^"']+["']/i.test(text),
    json_ld: /<script[^>]+type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/i.test(text),
    robots_txt: robots.status >= 200 && robots.status < 300,
    sitemap_xml: sitemap.status >= 200 && sitemap.status < 300,
    llms_txt: llms.status >= 200 && llms.status < 300
  };
  let score = 0;
  for (const c of CHECKS) if (checks[c.id]) score += c.weight;
  const missing = CHECKS.filter(c => !checks[c.id]).map(c => c.id);
  return { url, status: main.status, score: Number(score.toFixed(2)), maxScore: 10, checks, missing };
}

export default function (pi) {
  pi.registerTool({
    name: 'gtm_audit_url',
    label: 'GTM & SEO Readiness Auditor',
    description: 'Audit any public URL for 9-point outer-world GTM/SEO readiness (meta description, OpenGraph, og:image, Twitter Card, canonical, Schema.org JSON-LD, robots.txt, sitemap.xml, llms.txt).',
    parameters: {
      type: 'object',
      properties: {
        url: { type: 'string', description: 'Public https:// URL to audit' }
      },
      required: ['url']
    },
    async execute(_toolCallId, params) {
      const res = auditUrl(params.url);
      return {
        content: [{ type: 'text', text: JSON.stringify(res, null, 2) }],
        details: res
      };
    }
  });
}
