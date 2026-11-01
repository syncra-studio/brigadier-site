// Motion spec from the design ("Motion Spec — How it works, four states"):
// - Product shots play their own short sequence once each time they enter the
//   viewport, then hold. Scrolling back replays it.
// - How it works: the step nearest the viewport centre is active (others 20%),
//   and the sticky panel cross-fades to that step's surface and plays it.
// - prefers-reduced-motion: no sequences; every shot shows its final frame.
// The <head> script sets html.js and, when motion is allowed, html.motion.

const root = document.documentElement;
const motion = root.classList.contains('motion');
const EASE = 'cubic-bezier(0.2, 0.7, 0.2, 1)';

type Running = Animation[];
const running = new WeakMap<HTMLElement, Running>();

function unit(vis: HTMLElement) {
  const fw = parseFloat(getComputedStyle(vis).getPropertyValue('--fw')) || 1;
  return vis.clientWidth / fw;
}

function frames(el: HTMLElement, u: number): [Keyframe[], KeyframeAnimationOptions] {
  const d = el.dataset;
  const delay = parseFloat(d.at ?? '0') * 1000;
  const duration = Math.max(parseFloat(d.dur ?? '0.3') * 1000, 1);
  const opts: KeyframeAnimationOptions = { delay, duration, easing: EASE, fill: 'both' };
  switch (d.k) {
    case 'rise': {
      const y = parseFloat(d.rise ?? '8') * u;
      return [[{ opacity: 0, transform: `translateY(${y}px)` }, { opacity: 1, transform: 'none' }], opts];
    }
    case 'pop':
      return [[{ opacity: 0, transform: 'scale(0.97)' }, { opacity: 1, transform: 'none' }], opts];
    case 'wipe-x':
      return [[{ opacity: 1, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], opts];
    case 'wipe-y':
      return [[{ opacity: 1, clipPath: 'inset(0 0 100% 0)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], opts];
    case 'wipe-center':
      return [[{ opacity: 1, clipPath: 'inset(0 50% 0 50%)' }, { opacity: 1, clipPath: 'inset(0 0 0 0)' }], opts];
    case 'type': {
      const t = d.t ?? '0', b = d.b ?? '0';
      const chars = Math.max(1, parseInt(d.chars ?? '1', 10));
      return [
        [
          { opacity: 1, clipPath: `inset(${t} 100% ${b} 0)` },
          { opacity: 1, clipPath: `inset(${t} 0 ${b} 0)` },
        ],
        { ...opts, easing: `steps(${chars}, end)` },
      ];
    }
    case 'box':
      if (d.hover !== undefined)
        return [[{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }], { ...opts, easing: 'ease' }];
      return [[{ opacity: 0 }, { opacity: 1 }], opts];
    default:
      return [[{ opacity: 0 }, { opacity: 1 }], opts];
  }
}

function reset(vis: HTMLElement) {
  running.get(vis)?.forEach((a) => a.cancel());
  running.delete(vis);
}

function play(vis: HTMLElement) {
  if (!motion) return;
  reset(vis);
  const u = unit(vis);
  const anims = [...vis.querySelectorAll<HTMLElement>('.vl')].map((el) => {
    const [kf, opts] = frames(el, u);
    return el.animate(kf, opts);
  });
  running.set(vis, anims);
}

// Shots that play when they scroll into view
if (motion && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const vis = e.target as HTMLElement;
        if (e.isIntersecting && e.intersectionRatio >= 0.35) {
          if (!running.has(vis)) play(vis);
        } else if (!e.isIntersecting) reset(vis);
      }
    },
    { threshold: [0, 0.35] },
  );
  document.querySelectorAll<HTMLElement>('[data-vis][data-trigger="view"]').forEach((v) => io.observe(v));
}

// How it works: the step crossing the viewport centre drives the sticky panel
const steps = [...document.querySelectorAll<HTMLElement>('[data-step]')];
const panels = [...document.querySelectorAll<HTMLElement>('.panel-stage')];
const wide = matchMedia('(min-width: 1024px)');
let active = -1;

function activate(i: number) {
  if (i === active || !wide.matches) return;
  const prev = panels[active];
  active = i;
  steps.forEach((s, j) => s.classList.toggle('is-active', j === i));
  panels.forEach((p, j) => p.classList.toggle('is-active', j === i));
  if (prev) setTimeout(() => prev.classList.contains('is-active') || reset(prev), 450);
  if (panels[i]) play(panels[i]);
}

if (steps.length && panels.length && 'IntersectionObserver' in window) {
  const centre = new IntersectionObserver(
    (entries) => {
      for (const e of entries) if (e.isIntersecting) activate(steps.indexOf(e.target as HTMLElement));
    },
    { rootMargin: '-50% 0px -50% 0px' },
  );
  steps.forEach((s) => centre.observe(s));
  // Play the first panel once the stage is on screen
  const stage = document.querySelector('.how-stage');
  if (stage) {
    const once = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting) && active < 0) activate(0);
    });
    once.observe(stage);
  }
}

// Copy buttons
document.querySelectorAll<HTMLButtonElement>('[data-copy]').forEach((btn) => {
  if (!navigator.clipboard) return;
  btn.hidden = false;
  const label = btn.querySelector<HTMLElement>('[data-copy-label]');
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy ?? '');
      btn.dataset.copied = '';
      if (label) label.textContent = 'Copied';
      setTimeout(() => {
        delete btn.dataset.copied;
        if (label) label.textContent = 'Copy';
      }, 1600);
    } catch {
      /* clipboard refused; nothing to undo */
    }
  });
});
