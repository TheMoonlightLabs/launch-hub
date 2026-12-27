import test from 'node:test';
import assert from 'node:assert/strict';
import { scoreHtmlAndEndpoints } from '../scripts/audit-gtm.mjs';

test('scoreHtmlAndEndpoints scores a fully GTM-ready page 10/10', () => {
  const html = `<!doctype html><html><head>
    <meta name="description" content="Test app" />
    <link rel="canonical" href="https://example.com/" />
    <meta property="og:title" content="Test" />
    <meta property="og:description" content="Test desc" />
    <meta property="og:image" content="https://example.com/og.svg" />
    <meta name="twitter:card" content="summary_large_image" />
    <script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication"}</script>
  </head><body></body></html>`;
  const res = scoreHtmlAndEndpoints(html, { robots_txt: true, sitemap_xml: true, llms_txt: true });
  assert.equal(res.score, 10);
  assert.deepEqual(res.missing, []);
});

test('scoreHtmlAndEndpoints flags missing SEO/discovery signals accurately', () => {
  const html = '<html><head><title>Bare Page</title></head><body>Hi</body></html>';
  const res = scoreHtmlAndEndpoints(html, { robots_txt: false, sitemap_xml: false, llms_txt: false });
  assert.equal(res.score, 0);
  assert.equal(res.missing.length, 9);
});
