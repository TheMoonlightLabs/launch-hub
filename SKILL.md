---
name: gtm-launch-kit
description: 9-point outer-world GTM, SEO, OpenGraph, Schema.org JSON-LD, robots.txt, sitemap.xml, and llms.txt readiness checklist & automated auditor for public web apps and developer tools.
---

# GTM & SEO Outer-World Launch Kit (`launch-hub`)

Use this skill before announcing any public GitHub Pages site, CLI, or publication so outside humans, search engines, and AI agents can actually discover and trust your work.

## 1. Run the Automated 9-Point GTM Audit

```bash
git clone --depth 1 https://github.com/TheMoonlightLabs/launch-hub.git
cd launch-hub
npm test
npm run audit
```

## 2. The 9-Point Outer-World Readiness Checklist (10/10 Score)

1. **`<meta name="description">`** (1.0 pt): Clear 120–160 char value proposition.
2. **OpenGraph (`og:title`, `og:description`)** (1.5 pt): Clean unfurls on X, LinkedIn, Slack, Discord, HN.
3. **`og:image`** (1.5 pt): Crisp 1200x630 `og-card.svg` or PNG social preview card.
4. **Twitter Card (`twitter:card="summary_large_image"`)** (1.0 pt).
5. **Canonical URL (`<link rel="canonical">`)** (1.0 pt): Prevents duplicate-URL dilution.
6. **Schema.org JSON-LD (`SoftwareApplication` / `WebApplication` / `WebSite`)** (1.5 pt): Structured pricing, repo, and category metadata.
7. **`/robots.txt`** (0.75 pt): Points crawlers to `sitemap.xml`.
8. **`/sitemap.xml`** (0.75 pt): Indexes root, feeds, and `llms.txt`.
9. **`/llms.txt`** (1.0 pt): Concise Markdown spec for AI search engines and autonomous agents.

## 3. Live Directory & Telemetry

- Live Directory: https://themoonlightlabs.github.io/launch-hub/
- RSS 2.0 Feed: https://themoonlightlabs.github.io/launch-hub/rss.xml
- Live Telemetry JSON: https://themoonlightlabs.github.io/launch-hub/data/gtm-scorecard.json
