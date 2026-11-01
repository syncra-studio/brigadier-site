// Read-only .pen -> HTML renderer. Mirrors Pencil's layout rules closely enough
// to cut animation layers that line up with Pencil's own exports. Usage:
//   node render.mjs <file.pen> <nodeId> <out.html> [rootWidth]
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);

const [, , penFile, rootId, outFile, rootWidth] = process.argv;
const doc = JSON.parse(fs.readFileSync(penFile, 'utf8'));
const penDir = path.dirname(path.resolve(penFile));
const vars = doc.variables || {};

function resolveVar(v, depth = 0) {
  if (typeof v !== 'string' || !v.startsWith('$') || v === '$' || v.startsWith('$ ')) return v;
  const def = vars[v.slice(1)];
  if (!def) return v;
  let val = def.value;
  if (Array.isArray(val)) val = val[0].value;
  return depth > 10 ? val : resolveVar(val, depth + 1);
}
const R = resolveVar;

function color(c) {
  c = R(c);
  if (typeof c !== 'string') return 'transparent';
  if (/^#[0-9a-fA-F]{8}$/.test(c)) {
    const a = parseInt(c.slice(7, 9), 16) / 255;
    const r = parseInt(c.slice(1, 3), 16), g = parseInt(c.slice(3, 5), 16), b = parseInt(c.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${+a.toFixed(4)})`;
  }
  return c;
}

function fillToCss(f, w, h) {
  if (f == null) return null;
  if (typeof f === 'string') return { color: color(f) };
  if (f.enabled === false || R(f.enabled) === false) return null;
  if (f.type === 'color') return { color: color(f.color) };
  if (f.type === 'gradient') {
    const cs = (f.colors || []).map((s) => ({ c: color(s.color), p: +R(s.position) }));
    const op = f.opacity != null ? +R(f.opacity) : 1;
    const gt = f.gradientType || 'linear';
    const cx = (f.center?.x ?? 0.5) * 100, cy = (f.center?.y ?? 0.5) * 100;
    if (gt === 'linear') {
      const rot = +R(f.rotation ?? 0);
      const hgt = +R(f.size?.height ?? 1);
      const ang = ((360 - rot) % 360 + 360) % 360; // pen 0 => stop 0 at bottom, stop 1 at top
      const stops = cs.map((s) => `${s.c} ${((0.5 + (s.p - 0.5) * hgt) * 100).toFixed(2)}%`).join(',');
      return { image: `linear-gradient(${ang}deg,${stops})`, opacity: op };
    }
    if (gt === 'radial') {
      const sw = +R(f.size?.width ?? 1) * 50, sh = +R(f.size?.height ?? 1) * 50;
      const stops = cs.map((s) => `${s.c} ${(s.p * 100).toFixed(2)}%`).join(',');
      return { image: `radial-gradient(${sw}% ${sh}% at ${cx}% ${cy}%,${stops})`, opacity: op };
    }
    const stops = cs.map((s) => `${s.c} ${(s.p * 360).toFixed(2)}deg`).join(',');
    return { image: `conic-gradient(from ${90 - +R(f.rotation ?? 0)}deg at ${cx}% ${cy}%,${stops})`, opacity: op };
  }
  if (f.type === 'image') {
    const url = 'file://' + path.resolve(penDir, f.url);
    const mode = f.mode || 'cover';
    return { image: `url('${url}')`, size: mode === 'stretch' ? '100% 100%' : mode, opacity: f.opacity != null ? +R(f.opacity) : 1 };
  }
  return null;
}

function fillsCss(fill, w, h) {
  const arr = (Array.isArray(fill) ? fill : [fill]).map((f) => fillToCss(f, w, h)).filter(Boolean);
  if (!arr.length) return '';
  // CSS backgrounds stack top-first; pen fills are bottom-first
  const layers = [];
  let baseColor = null;
  arr.forEach((f, i) => {
    if (f.color && i === 0) baseColor = f.color;
    else if (f.color) layers.push({ image: `linear-gradient(${f.color},${f.color})` });
    else layers.push(f);
  });
  let css = '';
  if (baseColor) css += `background-color:${baseColor};`;
  if (layers.length) {
    const ls = layers.reverse();
    css += `background-image:${ls.map((l) => l.image).join(',')};`;
    css += `background-size:${ls.map((l) => l.size || '100% 100%').join(',')};background-position:center;background-repeat:no-repeat;`;
  }
  return css;
}

function textColor(fill) {
  const f = (Array.isArray(fill) ? fill : [fill]).map((x) => fillToCss(x)).filter(Boolean)[0];
  if (!f) return '';
  if (f.color) return `color:${f.color};`;
  return `background-image:${f.image};-webkit-background-clip:text;background-clip:text;color:transparent;`;
}

const px = (v) => `${+R(v)}px`;
function padCss(p) {
  if (p == null) return '';
  if (Array.isArray(p)) {
    if (p.length === 2) return `padding:${px(p[0])} ${px(p[1])};`;
    return `padding:${p.map(px).join(' ')};`;
  }
  return `padding:${px(p)};`;
}
function radiusCss(r) {
  if (r == null) return '';
  if (Array.isArray(r)) return `border-radius:${r.map(px).join(' ')};`;
  return `border-radius:${px(r)};`;
}
const JC = { start: 'flex-start', center: 'center', end: 'flex-end', space_between: 'space-between', space_around: 'space-around' };
const AI = { start: 'flex-start', center: 'center', end: 'flex-end' };

function sizeSpec(v) {
  v = R(v);
  if (v == null) return { kind: 'auto' };
  if (typeof v === 'number') return { kind: 'fixed', v };
  const m = /^(fill_container|fit_content)(?:\(([\d.]+)\))?$/.exec(v);
  if (m) return { kind: m[1], fb: m[2] != null ? +m[2] : null };
  return { kind: 'auto' };
}

function strokeOverlay(n) {
  if (!n.stroke) return '';
  const sc = (Array.isArray(n.stroke) ? n.stroke : [n.stroke]).map((x) => fillToCss(x)).filter(Boolean)[0];
  if (!sc) return '';
  const col = sc.color || 'rgba(255,255,255,0.2)';
  const sw = n.strokeWidth ?? 1;
  const align = n.strokeAlignment || 'inner';
  let b = '', inset = 0;
  if (typeof sw === 'object' && !Array.isArray(sw)) {
    for (const side of ['top', 'right', 'bottom', 'left']) if (sw[side]) b += `border-${side}:${px(sw[side])} solid ${col};`;
  } else {
    const w = +R(sw);
    if (!w) return '';
    b = `border:${w}px solid ${col};`;
    inset = align === 'outer' ? -w : align === 'center' ? -w / 2 : 0;
  }
  return `<div style="position:absolute;inset:${inset}px;${b}border-radius:inherit;pointer-events:none;box-sizing:border-box"></div>`;
}

function strokeCss(n) {
  if (!n.stroke) return '';
  const sc = (Array.isArray(n.stroke) ? n.stroke : [n.stroke]).map((x) => fillToCss(x)).filter(Boolean)[0];
  if (!sc) return '';
  const col = sc.color || 'rgba(255,255,255,0.2)';
  const sw = n.strokeWidth ?? 1;
  const align = n.strokeAlignment || 'inner';
  if (typeof sw === 'object' && !Array.isArray(sw)) {
    let s = '';
    for (const side of ['top', 'right', 'bottom', 'left']) if (sw[side]) s += `border-${side}:${px(sw[side])} solid ${col};`;
    return s;
  }
  const w = +R(sw);
  if (!w) return '';
  if (align === 'outer') return `outline:${w}px solid ${col};`;
  if (align === 'center') return `outline:${w}px solid ${col};outline-offset:-${w / 2}px;`;
  return `border:${w}px solid ${col};`;
}

function effectsCss(n) {
  if (!n.effect) return '';
  const effs = (Array.isArray(n.effect) ? n.effect : [n.effect]).filter((e) => e.enabled !== false);
  const shadows = [];
  let s = '';
  for (const e of effs) {
    if (e.type === 'shadow') {
      shadows.push(`${e.shadowType === 'inner' ? 'inset ' : ''}${px(e.offset?.x ?? 0)} ${px(e.offset?.y ?? 0)} ${px(e.blur ?? 0)} ${px(e.spread ?? 0)} ${color(e.color ?? '#00000040')}`);
    } else if (e.type === 'background_blur') s += `backdrop-filter:blur(${px(e.radius ?? 0)});`;
    else if (e.type === 'blur') s += `filter:blur(${px(e.radius ?? 0)});`;
  }
  if (shadows.length) s += `box-shadow:${shadows.join(',')};`;
  return s;
}

function iconSvg(n, w, h) {
  const lib = R(n.library) || 'lucide';
  const name = R(n.icon);
  const col = textColor(n.fill).replace(/^color:|;$/g, '') || 'currentColor';
  if (name === 'github') return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></svg>`;
  try {
    if (lib === 'lucide' || lib === 'feather') {
      let svg = fs.readFileSync(require.resolve(`lucide-static/icons/${name}.svg`), 'utf8');
      svg = svg.replace(/<!--.*?-->/gs, '').replace(/width="24"/, `width="${w}"`).replace(/height="24"/, `height="${h}"`).replace(/stroke="currentColor"/, `stroke="${col}"`);
      return svg;
    }
    if (lib === 'phosphor') {
      const wt = +R(n.weight ?? 400);
      const wn = wt >= 700 ? 'bold' : wt <= 200 ? 'thin' : wt <= 300 ? 'light' : 'regular';
      const file = wn === 'regular' ? `${name}.svg` : `${name}-${wn}.svg`;
      let svg = fs.readFileSync(require.resolve(`@phosphor-icons/core/assets/${wn}/${file}`), 'utf8');
      svg = svg.replace('<svg ', `<svg width="${w}" height="${h}" fill="${col}" `);
      return svg;
    }
  } catch (e) {
    return `<div style="width:${w}px;height:${h}px;background:red" title="missing icon ${lib}/${name}"></div>`;
  }
  return '';
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function render(n, parent, index = 0) {
  if (n.enabled === false || R(n.enabled) === false) return '';
  const t = n.type;
  if (['note', 'prompt', 'context', 'script', 'browser'].includes(t)) return '';
  const pLayout = parent ? (parent.layout || (parent.type === 'frame' ? 'horizontal' : 'none')) : 'none';
  const inFlex = parent && pLayout !== 'none' && n.layoutPosition !== 'absolute';
  const dir = pLayout === 'vertical' ? 'column' : 'row';
  let css = 'box-sizing:border-box;flex-shrink:0;';
  if (!inFlex && parent) css += `position:absolute;left:${n.x ?? 0}px;top:${n.y ?? 0}px;`;
  if (inFlex && index > 0 && +R(parent.gap ?? 0) < 0) css += `margin-${dir === 'row' ? 'left' : 'top'}:${+R(parent.gap)}px;`;

  const W = sizeSpec(n.width), H = sizeSpec(n.height);
  const isText = t === 'text';
  const growth = n.textGrowth || 'auto';
  const sizing = (spec, axis) => {
    const main = inFlex && ((axis === 'w' && dir === 'row') || (axis === 'h' && dir === 'column'));
    const prop = axis === 'w' ? 'width' : 'height';
    if (isText && growth === 'auto') return '';
    if (isText && growth === 'fixed-width' && axis === 'h') return '';
    if (spec.kind === 'fixed') return `${prop}:${spec.v}px;`;
    if (spec.kind === 'fill_container') {
      if (inFlex) return main ? `flex:1 1 100%;min-${prop}:0;` : `align-self:stretch;`;
      if (spec.fb != null) return `${prop}:${spec.fb}px;`;
      return `${prop}:100%;`;
    }
    return '';
  };
  css += sizing(W, 'w') + sizing(H, 'h');
  if (n.opacity != null) css += `opacity:${+R(n.opacity)};`;
  if (n.rotation) css += `transform:rotate(${-R(n.rotation)}deg);transform-origin:0 0;`;
  if (n.flipX || n.flipY) css += `scale:${n.flipX ? -1 : 1} ${n.flipY ? -1 : 1};`;
  css += effectsCss(n);
  const id = `data-id="${n.id}" title="${esc(n.name || '')}"`;

  if (t === 'frame' || t === 'group' || t === 'rectangle') {
    const layout = t === 'frame' ? n.layout || 'horizontal' : 'none';
    const fillMain = inFlex && ((dir === 'row' && W.kind === 'fill_container') || (dir === 'column' && H.kind === 'fill_container'));
    if (fillMain && n.padding != null && layout !== 'none') {
      // Pencil splits fill_container siblings by outer size; CSS shrinks by inner size. Move padding inward.
      let outer = css + 'display:flex;position:' + (css.includes('position:absolute') ? 'absolute' : 'relative') + ';';
      outer += radiusCss(R(n.cornerRadius)) + fillsCss(n.fill);
      if (R(n.clip)) outer += 'overflow:hidden;';
      let inner = `box-sizing:border-box;flex:1 1 auto;align-self:stretch;min-width:0;min-height:0;display:flex;flex-direction:${layout === 'vertical' ? 'column' : 'row'};`;
      if (n.gap != null && +R(n.gap) > 0) inner += `gap:${px(n.gap)};`;
      if (n.justifyContent) inner += `justify-content:${JC[n.justifyContent]};`;
      inner += `align-items:${AI[n.alignItems] || 'flex-start'};` + padCss(n.padding);
      const kids = (n.children || []).filter((c) => !(c.enabled === false || R(c.enabled) === false)).map((c, i) => render(c, n, i)).join('');
      return `<div ${id} style="${outer}"><div style="${inner}">${kids}</div>${strokeOverlay(n)}</div>`;
    }
    if (layout === 'none') css += 'position:' + (css.includes('position:absolute') ? 'absolute' : 'relative') + ';';
    else {
      css += `display:flex;flex-direction:${layout === 'vertical' ? 'column' : 'row'};`;
      if (!css.includes('position:absolute')) css += 'position:relative;';
      if (n.gap != null && +R(n.gap) > 0) css += `gap:${px(n.gap)};`;
      if (n.justifyContent) css += `justify-content:${JC[n.justifyContent]};`;
      css += `align-items:${AI[n.alignItems] || 'flex-start'};`;
    }
    css += padCss(n.padding) + radiusCss(R(n.cornerRadius)) + fillsCss(n.fill);
    if (R(n.clip)) css += 'overflow:hidden;';
    const kids = (n.children || []).filter((c) => !(c.enabled === false || R(c.enabled) === false)).map((c, i) => render(c, n, i)).join('');
    return `<div ${id} style="${css}">${kids}${strokeOverlay(n)}</div>`;
  }
  if (isText) {
    const fs_ = +R(n.fontSize ?? 14);
    let fw = R(n.fontWeight ?? 'normal');
    if (fw === 'normal') fw = 400; else if (fw === 'bold') fw = 700;
    css += `font-family:'${R(n.fontFamily) || 'Inter'}';font-size:${fs_}px;font-weight:${fw};`;
    if (n.lineHeight != null) css += `line-height:${+R(n.lineHeight)};`;
    else css += 'line-height:normal;';
    if (n.letterSpacing != null) css += `letter-spacing:${px(n.letterSpacing)};`;
    if (n.fontStyle) css += `font-style:${R(n.fontStyle)};`;
    if (n.textAlign) css += `text-align:${n.textAlign};`;
    if (R(n.underline)) css += 'text-decoration:underline;';
    if (R(n.strikethrough)) css += 'text-decoration:line-through;';
    css += textColor(n.fill ?? '#000000');
    css += growth === 'auto' ? 'white-space:pre;' : 'white-space:pre-wrap;overflow-wrap:break-word;';
    if (growth === 'fixed-width-height' && n.textAlignVertical) {
      css += `display:flex;flex-direction:column;justify-content:${{ top: 'flex-start', middle: 'center', bottom: 'flex-end' }[n.textAlignVertical]};`;
      return `<div ${id} style="${css}"><span>${esc(R(n.content ?? ''))}</span></div>`;
    }
    return `<div ${id} style="${css}">${esc(R(n.content ?? ''))}</div>`;
  }
  const w = W.kind === 'fixed' ? W.v : 24, h = H.kind === 'fixed' ? H.v : 24;
  if (t === 'icon') {
    return `<div ${id} style="${css}width:${w}px;height:${h}px;display:flex">${iconSvg(n, w, h)}</div>`;
  }
  if (t === 'path') {
    const vb = n.viewBox || [0, 0, w, h];
    const f = (Array.isArray(n.fill) ? n.fill : [n.fill]).map((x) => fillToCss(x)).filter(Boolean)[0];
    let fillAttr = 'none', defs = '';
    if (f?.color) fillAttr = f.color;
    else if (f?.image) { css += `background-image:${f.image};-webkit-mask:url(#m);`; fillAttr = '#fff'; }
    let strokeAttr = '';
    if (n.stroke) {
      const sc = (Array.isArray(n.stroke) ? n.stroke : [n.stroke]).map((x) => fillToCss(x)).filter(Boolean)[0];
      if (sc?.color) strokeAttr = ` stroke="${sc.color}" stroke-width="${+R(n.strokeWidth ?? 1)}" stroke-linecap="${n.strokeLinecap || 'butt'}" stroke-linejoin="${n.strokeLinejoin || 'miter'}" vector-effect="non-scaling-stroke"`;
    }
    return `<svg ${id} style="${css}overflow:visible" width="${w}" height="${h}" viewBox="${vb.join(' ')}" preserveAspectRatio="none">${defs}<path d="${n.geometry || ''}" fill="${fillAttr}" fill-rule="${n.fillRule || 'nonzero'}"${strokeAttr}/></svg>`;
  }
  if (t === 'ellipse') {
    const inner = +R(n.innerRadius ?? 0), sweep = +R(n.sweepAngle ?? 360), start = +R(n.startAngle ?? 0);
    const f = (Array.isArray(n.fill) ? n.fill : [n.fill]).map((x) => fillToCss(x)).filter(Boolean)[0];
    if (inner === 0 && Math.abs(sweep) >= 360) {
      css += `border-radius:50%;width:${w}px;height:${h}px;` + fillsCss(n.fill) + strokeCss(n);
      return `<div ${id} style="${css}"></div>`;
    }
    // ring/arc via conic + radial mask
    const col = f?.color || '#fff';
    const a0 = 90 - start; // css conic 0deg=up clockwise; pen 0=right CCW
    const from = sweep >= 0 ? a0 - sweep : a0;
    const span = Math.abs(sweep);
    css += `width:${w}px;height:${h}px;border-radius:50%;background:conic-gradient(from ${from}deg, ${col} 0deg ${span}deg, transparent ${span}deg 360deg);`;
    if (inner > 0) css += `-webkit-mask:radial-gradient(closest-side, transparent ${inner * 100}%, #000 calc(${inner * 100}% + 0.5px));mask:radial-gradient(closest-side, transparent ${inner * 100}%, #000 calc(${inner * 100}% + 0.5px));`;
    return `<div ${id} style="${css}"></div>`;
  }
  return '';
}

function find(n, id) {
  if (n.id === id) return n;
  for (const c of n.children || []) { const r = find(c, id); if (r) return r; }
}
const root = find({ children: doc.children }, rootId);
if (!root) throw new Error('node not found ' + rootId);
const fsrc = (pkg, file) => 'file://' + require.resolve(`@fontsource-variable/${pkg}/files/${file}`);
const fontFaces = [
  ['Geist', 'geist', 'geist-latin-wght-normal.woff2'],
  ['Geist Mono', 'geist-mono', 'geist-mono-latin-wght-normal.woff2'],
  ['Inter', 'inter', 'inter-latin-wght-normal.woff2'],
  ['JetBrains Mono', 'jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2'],
].map(([fam, pkg, file]) => `@font-face{font-family:'${fam}';src:url('${fsrc(pkg, file)}') format('woff2');font-weight:100 900;}`).join('\n');
const rootCopy = { ...root, x: 0, y: 0 };
if (rootWidth) rootCopy.width = +rootWidth;
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${fontFaces}
html,body{margin:0;padding:0;background:#333;-webkit-font-smoothing:antialiased}
#root{position:relative;display:inline-block}
</style></head><body><div id="root">${render(rootCopy, null)}</div></body></html>`;
fs.writeFileSync(outFile, html);
console.log('wrote', outFile, html.length);
