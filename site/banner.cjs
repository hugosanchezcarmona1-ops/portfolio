// Render the GitHub artwork using the same typography and demand surface as the site.
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');
(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1500, height: 524 } });
    const base = 'https://portfolio.test/portfolio/';
    await page.route('**/*', (route) => {
      const url = route.request().url();
      if (!url.startsWith(base)) return route.abort();
      const file = path.resolve('docs', url.slice(base.length) + (url.endsWith('/') ? 'index.html' : ''));
      if (!file.startsWith(path.resolve('docs') + path.sep) || !fs.existsSync(file)) return route.abort();
      return route.fulfill({
        path: file,
        ...(file.endsWith('.mjs') ? { contentType: 'text/javascript' } : {}),
      });
    });
    for (const en of [false, true]) {
      await page.goto(base + (en ? 'en/' : ''));
      await page.waitForSelector('#cursor');
      await page.addStyleTag({
        content: `
 header,footer,#projects,#about,.summary,figcaption,.skip,.actions .inline{display:none!important}
 .wrap{width:100%;margin:0;max-width:none}
 .hero{height:524px;grid-template-columns:52% 48%;padding:0 66px;background:linear-gradient(112deg,#f9faff 0%,#f2f6ff 67%,#e0e9ff 100%)}
 .eyebrow{display:flex;align-items:center;text-transform:none;letter-spacing:-.03em;color:#131923;font:800 31px Manrope;gap:15px}
 .eyebrow img{height:47px;width:47px}
 .pitch h1{font-size:88px;margin:27px 0 34px}
 .actions .primary{font-size:24px;padding:17px 30px}
 .primary .icon{width:25px;height:25px}
 #surface{margin:0 -1%}
 #terrain input{display:none}
 `,
      });
      await page.evaluate((english) => {
        const brand = document.querySelector('.eyebrow');
        brand.replaceChildren(document.querySelector('.brand img'), 'Hugo Sánchez Carmona');
        document.querySelector('#cursor text').textContent = english
          ? 'Simulated demand'
          : 'Demanda simulada';
        const button = document.querySelector('.actions .primary');
        button.replaceChildren(
          english ? 'Open six interactive demos' : 'Abrir las seis demos',
          document.querySelector('.linkedin .icon'),
        );
      }, en);
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({ path: 'docs/assets/' + (en ? 'cover-en' : 'cover') + '.png' });
    }
  } finally {
    await browser.close();
  }
})();
