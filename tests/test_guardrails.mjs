import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLISH_DIR = path.join(ROOT, 'astro-ui', 'dist');
const NETLIFY_TOML = path.join(ROOT, 'astro-ui', 'netlify.toml');
const EXPECTED_ORIGIN = 'https://30-days-linux-fundamentals.nealfrazier.tech';

const FRONTIER_BOTS = ['*', 'Googlebot', 'GPTBot', 'ClaudeBot', 'PerplexityBot', 'Applebot'];
const STRIPE_COFFEE_URL = 'https://buy.stripe.com/3cIfZg27PdKo2D64Ocfw40X';
const SOLANA_TIP_ADDR = 'GG2eQbVh8ut1BK6j1A2tz7pSySdLpD38BgyEhGcxdXoK';

function readText(filePath) {
  assert.ok(fs.existsSync(filePath), `Missing required file: ${path.relative(ROOT, filePath)}`);
  return fs.readFileSync(filePath, 'utf8');
}

function collectHtmlFiles(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

describe('30-days-of-Linux-Fundamentals production guardrails', () => {
  it('robots.txt allows all 6 frontier bots, sets Crawl-delay: 0, and declares Sitemap', () => {
    const robots = readText(path.join(PUBLISH_DIR, 'robots.txt'));
    for (const bot of FRONTIER_BOTS) {
      const escaped = bot.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const pattern = new RegExp(`User-agent:\\s*${escaped}\\s*\\r?\\nAllow:\\s*/`, 'i');
      assert.match(robots, pattern, `robots.txt must explicitly allow ${bot}`);
    }
    assert.doesNotMatch(robots, /^\s*Disallow:\s*\/\s*$/m, 'robots.txt must not disallow root');
    assert.match(robots, /^Crawl-delay:\s*0\s*$/im, 'robots.txt must set Crawl-delay: 0');
    assert.match(
      robots,
      new RegExp(`^Sitemap:\\s*${EXPECTED_ORIGIN.replace(/\./g, '\\.')}/sitemap\\.xml\\s*$`, 'im'),
      'robots.txt must reference canonical sitemap.xml'
    );
  });

  it('sitemap.xml is valid XML with canonical HTTPS <loc> entries', () => {
    const sitemap = readText(path.join(PUBLISH_DIR, 'sitemap.xml'));
    assert.match(sitemap, /^<\?xml\s+version="1\.0"\s+encoding="UTF-8"\?>/i);
    assert.match(sitemap, /<urlset\s+[^>]*xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/i);
    assert.match(sitemap, /<\/urlset>\s*$/i);

    const locs = [...sitemap.matchAll(/<loc>(https:\/\/[^<\s]+)<\/loc>/gi)].map((m) => m[1]);
    assert.ok(locs.length >= 30, `Expected at least 30 curriculum <loc> entries, got ${locs.length}`);
    for (const loc of locs) {
      assert.ok(loc.startsWith(`${EXPECTED_ORIGIN}/`), `Unexpected sitemap <loc>: ${loc}`);
    }

    const openUrls = (sitemap.match(/<url>/gi) || []).length;
    const closeUrls = (sitemap.match(/<\/url>/gi) || []).length;
    assert.equal(openUrls, closeUrls, 'Balanced <url> tags required in sitemap.xml');
    assert.equal(openUrls, locs.length, 'Every <url> block must contain a <loc>');
  });

  it('astro-ui/netlify.toml defines publish dir, security headers, and SPA catch-all redirect', () => {
    const toml = readText(NETLIFY_TOML);
    assert.match(toml, /publish\s*=\s*"dist"/);
    assert.match(toml, /X-Frame-Options\s*=\s*"(SAMEORIGIN|DENY)"/i);
    assert.match(toml, /X-Content-Type-Options\s*=\s*"nosniff"/i);
    assert.match(toml, /Referrer-Policy\s*=\s*"strict-origin-when-cross-origin"/i);
    assert.match(
      toml,
      /\[\[redirects\]\][\s\S]*?from\s*=\s*"\/\*"[\s\S]*?to\s*=\s*"\/index\.html"[\s\S]*?status\s*=\s*200/
    );
  });

  it('built index.html has viewport, OpenGraph, and Twitter Card meta tags', () => {
    const html = readText(path.join(PUBLISH_DIR, 'index.html'));
    assert.match(html, /<meta\s+[^>]*name=["']viewport["'][^>]*width=device-width/i);
    for (const prop of ['og:title', 'og:description', 'og:url', 'og:type', 'og:image']) {
      assert.match(
        html,
        new RegExp(`<meta\\s+[^>]*property=["']${prop}["'][^>]*content=["'][^"']+["']`, 'i'),
        `Missing OpenGraph meta tag: ${prop}`
      );
    }
    assert.match(html, /<meta\s+[^>]*property=["']og:image["'][^>]*content=["']https:\/\/[^"']+["']/i);
    for (const name of ['twitter:card', 'twitter:image']) {
      assert.match(
        html,
        new RegExp(`<meta\\s+[^>]*name=["']${name}["'][^>]*content=["'][^"']+["']`, 'i'),
        `Missing Twitter meta tag: ${name}`
      );
    }
  });

  it('built index.html contains valid JSON-LD with @graph (WebApplication + FAQPage)', () => {
    const html = readText(path.join(PUBLISH_DIR, 'index.html'));
    const scripts = [...html.matchAll(/<script\s+[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    assert.ok(scripts.length >= 1, 'Expected at least one application/ld+json block');

    const parsed = scripts.map((m, idx) => {
      try {
        return JSON.parse(m[1]);
      } catch (err) {
        assert.fail(`Invalid JSON-LD in block #${idx}: ${err.message}`);
      }
    });

    const graphBlock = parsed.find((obj) => Array.isArray(obj['@graph']));
    assert.ok(graphBlock, 'Expected a JSON-LD block containing @graph');
    const types = graphBlock['@graph'].flatMap((node) =>
      Array.isArray(node['@type']) ? node['@type'] : [node['@type']]
    );
    assert.ok(types.includes('WebApplication') || types.includes('SoftwareApplication'), '@graph must include WebApplication/SoftwareApplication');
    assert.ok(types.includes('FAQPage'), '@graph must include FAQPage');
  });

  it('built index.html has balanced core HTML, style, and script tags', () => {
    const html = readText(path.join(PUBLISH_DIR, 'index.html'));
    assert.match(html, /<!doctype\s+html>/i);
    for (const tag of ['html', 'head', 'body']) {
      assert.equal((html.match(new RegExp(`<${tag}\\b`, 'gi')) || []).length, 1, `Expected 1 <${tag}>`);
      assert.equal((html.match(new RegExp(`</${tag}>`, 'gi')) || []).length, 1, `Expected 1 </${tag}>`);
    }
    for (const tag of ['script', 'style']) {
      const opens = (html.match(new RegExp(`<${tag}\\b`, 'gi')) || []).length;
      const closes = (html.match(new RegExp(`</${tag}>`, 'gi')) || []).length;
      assert.equal(opens, closes, `Unbalanced <${tag}> tags: ${opens} open vs ${closes} close`);
    }
  });

  it('built index.html includes Stripe Coffee + Solana tip links and zero paywall/DePay stubs', () => {
    const html = readText(path.join(PUBLISH_DIR, 'index.html'));
    assert.ok(html.includes(STRIPE_COFFEE_URL), 'Missing Stripe Buy Us a Coffee URL in built index.html');
    assert.ok(html.includes(SOLANA_TIP_ADDR), 'Missing Solana tip address in built index.html');

    const forbidden = [/depay\.com/i, /DePayWidgets/i, /Free Citizen Tier/i, /Founding Lifetime/i];
    for (const pat of forbidden) {
      assert.doesNotMatch(html, pat, `Forbidden paywall/DePay stub matched: ${pat}`);
    }
  });

  it('all built HTML pages have zero <img> tags with missing or empty alt attributes', () => {
    const htmlFiles = collectHtmlFiles(PUBLISH_DIR);
    assert.ok(htmlFiles.length >= 1, 'Expected at least one built HTML file');

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      const imgs = html.match(/<img\b[^>]*>/gi) || [];
      for (const img of imgs) {
        const altMatch = img.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
        const altText = altMatch ? (altMatch[1] ?? altMatch[2] ?? '').trim() : '';
        assert.ok(
          altText.length > 0,
          `Empty or missing alt attribute in ${path.relative(ROOT, file)}: ${img}`
        );
      }
    }
  });

  it('Wave 3 Build tab renders chmod, 5-run cron, and systemd command builders cleanly', async () => {
    const html = readText(path.join(PUBLISH_DIR, 'index.html'));
    assert.ok(html.includes('data-pocket-tab="build"'), 'Missing 🛠 Build tab button');
    assert.ok(html.includes('data-pocket-panel="build"'), 'Missing 🛠 Build tab panel');
    assert.ok(html.includes('data-bld-sub="chmod"'), 'Missing chmod sub-tool');
    assert.ok(html.includes('data-bld-sub="cron"'), 'Missing cron sub-tool');
    assert.ok(html.includes('data-bld-sub="systemd"'), 'Missing systemd sub-tool');

    // Also test pure builder logic via TypeScript strip-types (Node 22+)
    const buildersMod = await import('../astro-ui/src/lib/linuxBuilders.ts');
    const c755 = buildersMod.computeChmod({ special: 0, owner: 7, group: 5, other: 5 }, 'run.sh');
    assert.equal(c755.octal4, '0755');
    assert.equal(c755.symbolic9, 'rwxr-xr-x');
    assert.equal(c755.command, 'chmod 0755 run.sh');
    assert.equal(c755.risk, 'safe');

    const c777 = buildersMod.computeChmod(buildersMod.parseOctalToBits('0777'), 'open.txt');
    assert.equal(c777.risk, 'danger');

    const baseDate = new Date('2026-06-01T10:00:00Z');
    const cron = buildersMod.simulateCronSchedule('*/15 * * * *', 5, baseDate);
    assert.equal(cron.valid, true);
    assert.equal(cron.nextRuns.length, 5);
    assert.match(cron.human, /Every 15 minutes/);

    const badCron = buildersMod.simulateCronSchedule('99 * * * *', 5, baseDate);
    assert.equal(badCron.valid, false);
    assert.equal(badCron.nextRuns.length, 0);

    const sd = buildersMod.generateSystemdUnit({
      name: 'worker',
      user: 'www-data',
      execStart: '/usr/bin/node /opt/worker/index.js',
      restart: 'on-failure',
      hardened: true,
    });
    assert.equal(sd.unitPath, '/etc/systemd/system/worker.service');
    assert.match(sd.unitFile, /ExecStart=\/usr\/bin\/node \/opt\/worker\/index\.js/);
    assert.match(sd.unitFile, /NoNewPrivileges=true/);
    assert.match(sd.systemctlCommands, /systemctl enable --now worker\.service/);
  });
});
