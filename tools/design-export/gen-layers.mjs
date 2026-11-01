// Generates base + layer images and a manifest for the animated product shots.
// Setup once: (cd tools/design-export && pnpm install --ignore-workspace)
// Then, from the repo root:
//   node tools/design-export/gen-layers.mjs <path/to/brigadier-landing-real.pen> src/assets/visuals src/data
// Each layer lists the node ids it reveals, the motion kind and its timing in
// seconds, following the design's Motion Spec frame.
import { execFileSync } from 'node:child_process';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const [, , pen, outAssets, outData] = process.argv;
const here = path.dirname(fileURLToPath(import.meta.url));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'brigadier-layers-'));

// kinds: fade | rise | type | wipe-x | wipe-y | wipe-center | pop | box (css-only overlay, nothing hidden)
const VISUALS = [
  {
    key: 'tour-1', id: 'APWyE',
    layers: [
      { name: 'prompt', ids: ['FetRf'], kind: 'type', at: 0.4, msPerChar: 12, pad: 2 },
      { name: 'selector', ids: ['huzjc'], kind: 'box', at: 2.0, dur: 0.15, radius: 999 },
      { name: 'menu', ids: ['oFjwU'], kind: 'pop', at: 2.0, dur: 0.15, pad: 56 },
    ],
  },
  {
    key: 'tour-2', id: 'NMBHf',
    layers: [
      { name: 'site-header', ids: ['D5HKT'], kind: 'fade', at: 0.3, dur: 0.25, pad: 2 },
      { name: 'filters', ids: ['tR4hP', 'j2jT7'], kind: 'fade', at: 0.45, dur: 0.25, pad: 2 },
      { name: 'empty', ids: ['RU5CB'], kind: 'rise', at: 0.8, dur: 0.4, rise: 8, pad: 12 },
      { name: 'clear-hover', ids: ['CdW83'], kind: 'box', at: 1.4, dur: 0.6, radius: 999, hover: true },
    ],
  },
  {
    key: 'tour-3', id: 'qeAKR',
    layers: [
      { name: 'w-brief', ids: ['VBl82'], kind: 'fade', at: 0.6, dur: 0.2, pad: 2 },
      { name: 'w-head', ids: ['JJvuf'], kind: 'fade', at: 0.7, dur: 0.2, pad: 2 },
      { name: 'w-prev', ids: ['jtAQk'], kind: 'fade', at: 0.8, dur: 0.2, pad: 2 },
      { name: 'w-step', ids: ['GYK8a'], kind: 'fade', at: 0.9, dur: 0.2, pad: 2 },
      { name: 'w-received', ids: ['rIAKd'], kind: 'rise', at: 1.4, dur: 0.3, rise: 6, pad: 4 },
      { name: 'w-live', ids: ['pS0ZU'], kind: 'fade', at: 1.65, dur: 0.3, pad: 2 },
    ],
  },
  {
    key: 'tour-4', id: 'Ijqkj',
    layers: [
      { name: 'h1', ids: ['c3NCG'], kind: 'fade', at: 0.4, dur: 0.2, pad: 0 },
      { name: 'h2', ids: ['u7WBu'], kind: 'fade', at: 0.48, dur: 0.2, pad: 0 },
      { name: 'h3', ids: ['D9NM12'], kind: 'fade', at: 0.56, dur: 0.2, pad: 0 },
      { name: 'h4', ids: ['u4IIC'], kind: 'fade', at: 0.64, dur: 0.2, pad: 0 },
      { name: 'b1', ids: ['j60Vw'], kind: 'wipe-y', at: 0.7, dur: 0.3, pad: 0 },
      { name: 'b2', ids: ['xxjCW'], kind: 'wipe-y', at: 0.7, dur: 0.3, pad: 0 },
    ],
  },
  {
    key: 'models', id: 'l4WncR', width: 1200,
    layers: [
      { name: 'divider', ids: ['u7bbW'], kind: 'wipe-center', at: 0.2, dur: 0.5, pad: 2 },
      { name: 'row-edited', ids: ['hcIOR'], kind: 'fade', at: 0.75, dur: 0.25, pad: 2 },
      { name: 'row-ran', ids: ['Oegpm'], kind: 'fade', at: 0.85, dur: 0.25, pad: 2 },
      { name: 'row-text', ids: ['CE5dY'], kind: 'fade', at: 0.95, dur: 0.25, pad: 2 },
      { name: 'in-use', ids: ['GvvcQ'], kind: 'pop', at: 1.1, dur: 0.2, pad: 4 },
      { name: 'resumes', ids: ['E3Z4B'], kind: 'rise', at: 1.4, dur: 0.4, rise: 12, pad: 8 },
    ],
  },
  {
    key: 'skills', id: 'G5EK5C', width: 1200,
    layers: [
      { name: 'lib-1', ids: ['F4xgVN'], kind: 'fade', at: 0.1, dur: 0.25, pad: 0 },
      { name: 'lib-2', ids: ['xQ8JE'], kind: 'fade', at: 0.2, dur: 0.25, pad: 0 },
      { name: 'lib-3', ids: ['FY8XB'], kind: 'fade', at: 0.3, dur: 0.25, pad: 0 },
      { name: 'pointer', ids: ['qoVbg'], kind: 'rise', at: 0.55, dur: 0.3, rise: 10, pad: 6 },
      { name: 'mark-claude', ids: ['XWt6S'], kind: 'pop', at: 0.95, dur: 0.15, pad: 1 },
      { name: 'mark-codex', ids: ['TynBs'], kind: 'pop', at: 1.05, dur: 0.15, pad: 1 },
      { name: 'wire-1', ids: ['mEf53', 'slSnt', 'Y22fE'], kind: 'wipe-x', at: 1.15, dur: 0.35, pad: 4 },
      { name: 'wire-2', ids: ['F4DEVR', 'Y2RiQr'], kind: 'wipe-x', at: 1.15, dur: 0.35, pad: 4 },
      { name: 'cc-row', ids: ['n0iPJ'], kind: 'fade', at: 1.5, dur: 0.25, pad: 0 },
      { name: 'cx-row', ids: ['mIeD9'], kind: 'fade', at: 1.6, dur: 0.25, pad: 0 },
    ],
  },
];

fs.mkdirSync(outData, { recursive: true });
const browser = await chromium.launch();
const manifest = {};

for (const v of VISUALS) {
  const html = path.join(tmp, `${v.key}.html`);
  execFileSync('node', [path.join(here, 'render.mjs'), pen, v.id, html, ...(v.width ? [String(v.width)] : [])]);
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace('background:#333', 'background:transparent'));
  const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 2 });
  await page.goto('file://' + html);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(300);
  const root = await page.$('#root > div');
  const rootBox = await root.boundingBox();
  const W = Math.round(rootBox.width), H = Math.round(rootBox.height);

  const info = await page.evaluate(({ layers, rx, ry }) => {
    const rect = (el) => { const r = el.getBoundingClientRect(); return { x: r.left - rx, y: r.top - ry, w: r.width, h: r.height }; };
    return layers.map((l) => {
      const els = l.ids.map((id) => document.querySelector(`[data-id="${id}"]`));
      if (els.some((e) => !e)) return { missing: l.ids.filter((id, i) => !els[i]) };
      const rs = els.map(rect);
      const x0 = Math.min(...rs.map((r) => r.x)), y0 = Math.min(...rs.map((r) => r.y));
      const x1 = Math.max(...rs.map((r) => r.x + r.w)), y1 = Math.max(...rs.map((r) => r.y + r.h));
      let lines;
      if (l.kind === 'type') {
        const tn = els[0].firstChild?.nodeType === 3 ? els[0].firstChild : els[0].querySelector('span')?.firstChild;
        const text = tn.textContent; const range = document.createRange(); const groups = [];
        for (let i = 0; i < text.length; i++) {
          range.setStart(tn, i); range.setEnd(tn, i + 1);
          const r = range.getBoundingClientRect(); if (!r.width && text[i] !== ' ') continue;
          const top = Math.round(r.top); let g = groups.find((g) => Math.abs(g.top - top) < 4);
          if (!g) { g = { top, x0: r.left, x1: r.right, y0: r.top, y1: r.bottom, chars: 0 }; groups.push(g); }
          g.x0 = Math.min(g.x0, r.left); g.x1 = Math.max(g.x1, r.right); g.y0 = Math.min(g.y0, r.top); g.y1 = Math.max(g.y1, r.bottom); g.chars++;
        }
        lines = groups.map((g) => ({ x: g.x0 - rx, y: g.y0 - ry, w: g.x1 - g.x0, h: g.y1 - g.y0, chars: g.chars }));
      }
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, lines };
    });
  }, { layers: v.layers, rx: rootBox.x, ry: rootBox.y });

  const full = await root.screenshot({ omitBackground: true });
  const dir = path.join(outAssets, v.key);
  fs.mkdirSync(dir, { recursive: true });
  const out = { w: W, h: H, layers: [] };

  for (let i = 0; i < v.layers.length; i++) {
    const l = v.layers[i], b = info[i];
    if (b.missing) throw new Error(`${v.key}: missing ${b.missing}`);
    const pad = l.pad ?? 0;
    const clamp = (x, y, w, h) => {
      const x0 = Math.max(0, Math.floor(x)), y0 = Math.max(0, Math.floor(y));
      const x1 = Math.min(W, Math.ceil(x + w)), y1 = Math.min(H, Math.ceil(y + h));
      return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };
    const entry = { name: l.name, kind: l.kind, at: l.at, dur: l.dur ?? 0.3 };
    if (l.rise) entry.rise = l.rise;
    if (l.kind === 'box') {
      Object.assign(entry, clamp(b.x, b.y, b.w, b.h), { radius: Math.min(l.radius ?? 0, b.h / 2), hover: !!l.hover });
      out.layers.push(entry);
      continue;
    }
    const box = l.kind === 'type'
      ? clamp(Math.min(...b.lines.map((r) => r.x)) - pad, Math.min(...b.lines.map((r) => r.y)) - pad, Math.max(...b.lines.map((r) => r.x + r.w)) - Math.min(...b.lines.map((r) => r.x)) + 2 * pad, Math.max(...b.lines.map((r) => r.y + r.h)) - Math.min(...b.lines.map((r) => r.y)) + 2 * pad)
      : clamp(b.x - pad, b.y - pad, b.w + 2 * pad, b.h + 2 * pad);
    Object.assign(entry, box);
    if (l.kind === 'type') {
      entry.lines = b.lines.map((r) => ({ x: r.x - box.x, y: r.y - box.y, w: r.w, h: r.h, chars: r.chars }));
      entry.msPerChar = l.msPerChar;
    }
    const file = `${l.name}.png`;
    // Cut each layer from a frame where layers that appear later are hidden, so
    // nothing that overlaps it shows up early.
    const later = v.layers.filter((o) => o.kind !== 'box' && o.at > l.at).flatMap((o) => o.ids);
    let src = full;
    if (later.length) {
      await page.evaluate((ids) => ids.forEach((id) => { document.querySelector(`[data-id="${id}"]`).style.visibility = 'hidden'; }), later);
      src = await root.screenshot({ omitBackground: true });
      await page.evaluate((ids) => ids.forEach((id) => { document.querySelector(`[data-id="${id}"]`).style.visibility = ''; }), later);
    }
    await sharp(src).extract({ left: box.x * 2, top: box.y * 2, width: box.w * 2, height: box.h * 2 }).png().toFile(path.join(dir, file));
    entry.file = file;
    out.layers.push(entry);
  }

  // Base: hide everything a non-box layer reveals
  const hide = v.layers.filter((l) => l.kind !== 'box').flatMap((l) => l.ids);
  await page.evaluate((ids) => ids.forEach((id) => { document.querySelector(`[data-id="${id}"]`).style.visibility = 'hidden'; }), hide);
  await root.screenshot({ path: path.join(dir, 'base.png'), omitBackground: true });
  await page.close();
  manifest[v.key] = out;
  console.log(v.key, W, H, out.layers.map((l) => `${l.name}:${l.w}x${l.h}`).join(' '));
}
await browser.close();
fs.writeFileSync(path.join(outData, 'visuals.json'), JSON.stringify(manifest, null, 1));
