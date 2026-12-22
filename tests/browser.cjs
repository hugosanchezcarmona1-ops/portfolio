// Optional browser-level checks. No user sessions, persistent storage or external services.
const { chromium, webkit } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const local = 'https://portfolio.test/portfolio/';
const published = 'https://hugosanchezcarmona1-ops.github.io/portfolio/';
const base = process.argv.includes('--live') ? published : local;
const browsers = process.argv.includes('--webkit') ? [webkit] : [chromium];
const projects = ['', 'fasart/', 'investoria/', 'biblioteca/', 'hub/', 'agenda/', 'entrevista/'];
const errors = [];
let visited = 0,
  audits = 0,
  downloads = 0;
async function audit(page, tag) {
  await page.addScriptTag({ path: require.resolve('axe-core/axe.min.js') });
  const violations = await page.evaluate(async () =>
    (
      await window.axe.run({
        runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      })
    ).violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
  );
  if (violations.length) errors.push({ tag, violations });
  audits++;
}

async function download(page, selector) {
  const [file] = await Promise.all([page.waitForEvent('download'), page.click(selector)]);
  const content = fs.readFileSync(await file.path(), 'utf8');
  await file.delete();
  downloads++;
  return content;
}

async function checkPage(page, slug, language, width) {
  const url = base + language + slug;
  const tag = url + ' ' + width;
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector(slug ? '#app[aria-busy="false"]' : '#terrain input', { state: 'attached' });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.locator('html').getAttribute('lang'), language ? 'en' : 'es');
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(
    await page.locator('img').evaluateAll((imgs) => imgs.every((x) => x.complete && x.naturalWidth)),
    true,
  );
  assert.equal(
    await page.locator('.language').evaluate((a) => a.href),
    base + (language ? '' : 'en/') + slug,
  );
  const noOverflow = async (state) => {
    const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (extra > 1) errors.push({ tag, state, extra });
  };
  await noOverflow('initial');
  if (process.argv.includes('--axe') && [390, 1280].includes(width)) await audit(page, tag);
  visited++;
  if (!slug) {
    const count = async (id) => {
      await page.click('[data-filter="' + id + '"]');
      return page.locator('.card:visible').count();
    };
    assert.equal(await count('data'), 4);
    assert.equal(await count('software'), 4);
    assert.equal(await count('ai'), 3);
    assert.equal(await count('all'), 6);
    const range = page.locator('#terrain input');
    await range.focus();
    await range.press('Home');
    assert.match(await range.getAttribute('aria-valuetext'), /08:00/);
    await range.press('End');
    assert.match(await range.getAttribute('aria-valuetext'), /20:00/);
  }
  if (slug === 'fasart/') {
    assert.match(await page.innerText('#validation'), /6/);
    await page.click('#break');
    assert.equal(await page.isDisabled('#download'), true);
    await page.click('#editor .reset');
    await page.fill('#brief', '# A & B\n> <b>Omega</b>\n@ P01');
    assert.equal(await page.locator('#output b').count(), 0);
    await page.click('#toggle');
    const xml = await download(page, '#download');
    assert.match(xml, /A &amp; B/);
    assert.match(xml, /&lt;b&gt;Omega/);
    await page.click('.quality summary');
    for (const state of ['duplicate', 'stale', 'clean']) {
      await page.click('[data-mode="' + state + '"]');
      assert.equal(await page.isDisabled('#changes .light-btn'), state !== 'clean');
    }
    await page.fill('#changes input', '');
    assert.equal(await page.isDisabled('#changes .light-btn'), true);
  }
  if (slug === 'investoria/') {
    assert.equal(await page.locator('[data-index]').count(), 48);
    await page.selectOption('#company', '47');
    assert.match(await page.innerText('#profile'), /C48/);
    await page.uncheck('#scale');
    await page.selectOption('#group', '5');
    assert.equal(await page.locator('.legend span').count(), 5);
    const csv = await download(page, '.export');
    assert.equal(csv.split('\n').length, 49);
    assert.match(csv, /,5,false/);
  }
  if (slug === 'biblioteca/') {
    assert.match(await page.innerText('#ranking'), language ? /24 \/ 24/ : /23 \/ 24/);
    await page.click('.failure');
    assert.match(await page.innerText('.result:nth-child(2) .ranking-caption'), /9$/);
    assert.equal(await page.locator('.rank .hit').count(), 0);
    await page.click('.rank summary >> nth=0');
    assert.equal(await page.locator('.rank details[open]').count(), 1);
    await page.selectOption('#languages', 'en-es');
    await page.selectOption('#limit', '1');
    await page.selectOption('#question', { index: 1 });
    assert.match(await page.innerText('#ranking'), /22 \/ 24/);
    assert.match(await download(page, '.export'), /en,es,Q02,D09,semantic/);
  }
  if (slug === 'hub/') {
    const first = page.locator('.contacts input').first();
    await first.check();
    await page.click('#next');
    assert.equal(await first.isChecked(), true);
    await page.click('#next');
    assert.equal(await first.isChecked(), false);
    await page.locator('.contacts summary').first().click();
    assert.equal(await page.locator('.contacts details[open] p').count(), 2);
    for (let i = 0; i < 3; i++) await page.click('#next');
    assert.equal(await page.isDisabled('#next'), true);
    assert.deepEqual(await page.locator('#leads strong').allTextContents(), ['5', '1', '4']);
    await page.click('.reset');
    assert.equal(await page.locator('.contacts li').count(), 1);
  }
  if (slug === 'agenda/') {
    const boxes = page.locator('.row input');
    await boxes.nth(1).uncheck();
    assert.match(await page.innerText('#result'), /87[,.]5 %/);
    await boxes.nth(2).uncheck();
    assert.match(await page.innerText('#result'), /62[,.]5 %/);
    await boxes.nth(0).uncheck();
    await boxes.nth(3).uncheck();
    assert.match(await page.innerText('#result'), /09:00 – 11:00/);
  }
  if (slug === 'entrevista/') {
    for (const role of ['software', 'ai', 'data']) {
      await page.click('[data-mode="' + role + '"]');
      await page.click('.prompt summary');
      assert.equal(await page.locator('details[open] p').isVisible(), true);
    }
  }
  await noOverflow('active');
}

(async () => {
  for (const engine of browsers) {
    const browser = await engine.launch();
    try {
      const page = await browser.newPage({ reducedMotion: 'reduce', acceptDownloads: true });
      page.setDefaultTimeout(7500);
      page.on('pageerror', (err) => errors.push(err.message));
      page.on('response', (response) => {
        if (response.status() >= 400) errors.push([response.status(), response.url()]);
      });
      if (base === local)
        await page.route('**/*', (route) => {
          const u = route.request().url();
          if (!u.startsWith(base)) {
            errors.push('Unexpected request ' + u);
            return route.abort();
          }
          const file = path.resolve(
            'docs',
            u.slice(base.length).split('?')[0] + (u.endsWith('/') ? 'index.html' : ''),
          );
          if (!file.startsWith(path.resolve('docs') + path.sep) || !fs.existsSync(file))
            return route.fulfill({ status: 404 });
          return route.fulfill({
            path: file,
            ...(file.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}),
          });
        });
      const widths = process.env.WIDTHS ? process.env.WIDTHS.split(',').map(Number) : [1280, 390];
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        for (const lang of ['', 'en/'])
          for (const slug of projects) {
            try {
              await checkPage(page, slug, lang, width);
            } catch (e) {
              errors.push([lang + slug, width, String(e).slice(0, 420)]);
            }
          }
        console.log(engine.name(), width, { visited, downloads, audits, errors: errors.length });
      }
    } finally {
      await browser.close();
    }
  }
  if (errors.length) {
    console.error(JSON.stringify(errors, null, 2));
    process.exitCode = 1;
  }
})().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
