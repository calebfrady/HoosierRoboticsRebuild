#!/usr/bin/env node
/**
 * Generates derived brand images:
 *  - public/images/brand/og-default.png       1200×630 share image
 *  - public/images/brand/apple-touch-icon.png 180×180
 *
 * Uses Playwright (Chromium) when it can be resolved so the share image renders in the
 * real brand fonts; otherwise falls back to sharp with system fonts.
 * Run with `npm run brand:images` after changing the badge or tagline.
 */
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const out = (p) => fileURLToPath(new URL(`../public/images/brand/${p}`, import.meta.url));
const badge = readFileSync(new URL('../public/images/brand/crew-badge-reversed.svg', import.meta.url), 'utf8');
const badgeData = `data:image/svg+xml;base64,${Buffer.from(badge).toString('base64')}`;
const font = (pkg, file) => {
  const p = fileURLToPath(new URL(`../node_modules/@fontsource-variable/${pkg}/files/${file}`, import.meta.url));
  return `url("data:font/woff2;base64,${readFileSync(p).toString('base64')}") format("woff2")`;
};

const html = `<!doctype html><html><head><style>
@font-face{font-family:Archivo;src:${font('archivo', 'archivo-latin-wdth-normal.woff2')};font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:Figtree;src:${font('figtree', 'figtree-latin-wght-normal.woff2')};font-weight:300 900}
html,body{margin:0}
.og{width:1200px;height:630px;background:#0B2F5A;color:#fff;position:relative;overflow:hidden;font-family:Figtree,sans-serif}
.gear{position:absolute;right:-120px;top:-140px;width:560px;height:560px;border-radius:50%;border:6px dashed rgba(255,255,255,.14)}
.gear::after{content:"";position:absolute;inset:60px;border-radius:50%;border:6px solid rgba(255,255,255,.12)}
.lock{position:absolute;left:80px;top:96px;display:flex;align-items:center;gap:36px}
.lock img{width:200px;height:200px}
.name{font-family:Archivo;font-weight:850;font-stretch:88%;font-size:76px;line-height:.9;text-transform:uppercase}
.desc{margin-top:14px;font-weight:700;font-size:19px;letter-spacing:.2em;color:#C9D6EA}
.tag{position:absolute;left:80px;bottom:88px;font-family:Archivo;font-weight:850;font-stretch:88%;font-size:66px;line-height:1;text-transform:uppercase}
.tag b{display:block;color:#F2B33D;font-weight:850}
.stripe{position:absolute;left:0;right:0;bottom:0;height:14px;display:grid;grid-template-columns:repeat(5,1fr)}
</style></head><body><div class="og">
<div class="gear"></div>
<div class="lock"><img src="${badgeData}" alt=""><div><div class="name">Hoosier<br>Robotics</div><div class="desc">K–12 STEM · NSWC CRANE</div></div></div>
<div class="tag">Solving today.<b>Building tomorrow.</b></div>
<div class="stripe"><i style="background:#E22321"></i><i style="background:#F57C14"></i><i style="background:#FBC814"></i><i style="background:#209C3F"></i><i style="background:#0170D5"></i></div>
</div></body></html>`;

async function withPlaywright() {
  const require = createRequire(import.meta.url);
  let pw;
  for (const spec of ['playwright', '/opt/node-tools/node_modules/playwright']) {
    try { pw = require(spec); break; } catch {}
  }
  if (!pw) return false;
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(html);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: out('og-default.png') });
  await browser.close();
  return true;
}

async function withSharp() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="#0B2F5A"/>
  <image href="${badgeData}" x="80" y="100" width="200" height="200"/>
  <text x="316" y="190" font-family="Arial Narrow, Arial, sans-serif" font-weight="800" font-size="76" fill="#fff">HOOSIER</text>
  <text x="316" y="262" font-family="Arial Narrow, Arial, sans-serif" font-weight="800" font-size="76" fill="#fff">ROBOTICS</text>
  <text x="318" y="300" font-family="Arial, sans-serif" font-weight="700" font-size="19" fill="#C9D6EA" letter-spacing="4">K–12 STEM · NSWC CRANE</text>
  <text x="80" y="470" font-family="Arial Narrow, Arial, sans-serif" font-weight="800" font-size="66" fill="#fff">SOLVING TODAY.</text>
  <text x="80" y="540" font-family="Arial Narrow, Arial, sans-serif" font-weight="800" font-size="66" fill="#F2B33D">BUILDING TOMORROW.</text>
  <rect x="0" y="616" width="240" height="14" fill="#E22321"/><rect x="240" y="616" width="240" height="14" fill="#F57C14"/><rect x="480" y="616" width="240" height="14" fill="#FBC814"/><rect x="720" y="616" width="240" height="14" fill="#209C3F"/><rect x="960" y="616" width="240" height="14" fill="#0170D5"/></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(out('og-default.png'));
}

const used = (await withPlaywright()) ? 'playwright' : (await withSharp(), 'sharp');

const touch = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><rect width="180" height="180" rx="36" fill="#0B2F5A"/><image href="${badgeData}" x="14" y="14" width="152" height="152"/></svg>`;
await sharp(Buffer.from(touch)).png().toFile(out('apple-touch-icon.png'));
console.log(`brand images written (share image via ${used})`);
