// The app's own pieces, drawn as the app draws them (brigadier app/ui/src at origin/main 5d90c4f): the sidebar, the
// top bar, worker glyphs, the summary card and the composer. Only what the demos show; the words are the app's.
import type { ReactNode } from 'react'
import * as I from './app-icons'
import { Collapse } from './kit/motion/Collapse'

/** The mark, onboarding/mark.tsx's master cut at rest. */
const STRIPES = [38.4, 108.8, 145.6, 171.2, 185.6, 198.4, 204.8, 211.2, 204.8, 198.4, 185.6, 171.2, 145.6, 108.8, 38.4]
const CORE = [0, 0, 57.6, 97.6, 124.8, 144, 153.6, 156.8, 153.6, 144, 124.8, 97.6, 57.6, 0, 0]
const bar = (k: string, cx: number, width: number, height: number) => {
  const w = Math.min(width, height)
  return w > 0 ? <rect key={k} x={cx - w / 2} y={128 - height / 2} width={w} height={height} rx={w / 2} /> : null
}
export function Mark({ size = 24 }: { size?: number }) {
  return (
    <svg viewBox="0 0 256 256" width={size} height={size} fill="currentColor" aria-hidden>
      {STRIPES.map((h, i) => bar(`s${i}`, 27.2 + i * 14.4, 4.4, h))}
      <circle cx={128} cy={128} r={59} />
      {CORE.map((h, i) => bar(`c${i}`, 27.2 + i * 14.4, 9.6, h))}
    </svg>
  )
}

/** Worker glyphs, icons/worker-glyphs.tsx, each in its shape's colour (COLORS[index % 8]). A glyph is hashed from the
 * worker's id, so it differs run to run: the demo draws the hero-b run's (desk-01b, its poster, and desk-01b-workers):
 * Empty state UI the anchor, Clear filters the cog, both reviews the sabres. */
export const GLYPHS = {
  anchor: { base: 'M1.5 8.5H4.25A3.75 3.75 0 0 0 11.75 8.5H14.5A6.5 6.5 0 0 1 1.5 8.5Z', mark: 'M6.75 1.5L9.25 1.5L9.25 13.5L6.75 13.5ZM4 3.5L12 3.5L12 5.75L4 5.75Z', color: 'var(--glyph-7)' },
  cog: {
    base: 'M15.16 6.58L15.16 9.42L13.1 9.01L12.32 10.89L14.07 12.06L12.06 14.07L10.89 12.32L9.01 13.1L9.42 15.16L6.58 15.16L6.99 13.1L5.11 12.32L3.94 14.07L1.93 12.06L3.68 10.89L2.9 9.01L0.84 9.42L0.84 6.58L2.9 6.99L3.68 5.11L1.93 3.94L3.94 1.93L5.11 3.68L6.99 2.9L6.58 0.84L9.42 0.84L9.01 2.9L10.89 3.68L12.06 1.93L14.07 3.94L12.32 5.11L13.1 6.99ZM8 5.4a2.6 2.6 0 1 0 0 5.2a2.6 2.6 0 1 0 0-5.2Z',
    mark: 'M8 5.4a2.6 2.6 0 1 1 0 5.2a2.6 2.6 0 1 1 0-5.2Z',
    color: 'var(--glyph-6)',
  },
  sabres: { base: 'M2.88 1.12L14.88 13.12L13.12 14.88L1.12 2.88Z', mark: 'M1.12 13.12L13.12 1.12L14.88 2.88L2.88 14.88Z', color: 'var(--glyph-8)' },
} as const
export type GlyphName = keyof typeof GLYPHS
export function Glyph({ name, className = '' }: { name: GlyphName; className?: string }) {
  const g = GLYPHS[name]
  return (
    <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden className={`glyph ${className}`} style={{ color: g.color }}>
      <path d={g.base} className="base" />
      <path d={g.mark} />
    </svg>
  )
}

/** Spinner, icons/index.tsx's, turning. */
export const Spin = ({ className = 'i16' }: { className?: string }) => (
  <span className="spin" style={{ display: 'inline-flex' }}>
    <I.Spinner className={className} />
  </span>
)

type SideRow = { title: string; on?: boolean; mark?: 'dot' | 'working' | 'stopped' | null }
/** The sidebar: header, New chat, Plugins, Pull Requests, storefront's sessions, the chats, the foot. */
export function Sidebar({ sessions, chats, awake = false }: { sessions: SideRow[]; chats: SideRow[]; awake?: boolean }) {
  const row = (r: SideRow, sub = false) => (
    <div key={r.title} className="bx-navrow" data-on={r.on || undefined}>
      <span className={`grow${sub ? ' sub' : ''}`}>{r.title}</span>
      {r.mark === 'dot' && <span className="bx-mark-dot" />}
      {/* 'stopped': the spinner fades out where it was, so nothing in the row hops. */}
      {(r.mark === 'working' || r.mark === 'stopped') && (
        <span className="row-spin enter" data-off={r.mark === 'stopped' || undefined} style={{ display: 'inline-flex', marginRight: 4, color: 'var(--muted-foreground)' }}>
          <I.SidebarSpinner className="i14" />
        </span>
      )}
    </div>
  )
  return (
    <aside className="bx-side">
      <div style={{ position: 'absolute', top: 8, left: 86, display: 'flex', gap: 6 }}>
        <span className="bx-ib"><I.ArrowLeft /></span>
        <span className="bx-ib" style={{ opacity: 0.4 }}><I.ArrowRight /></span>
        <span className="bx-ib"><I.Sidebar /></span>
      </div>
      <div style={{ position: 'absolute', top: 57, left: 12, right: 12, height: 26, display: 'flex', alignItems: 'center', gap: 8 }}>
        <Mark size={24} />
        <span style={{ fontSize: 18, fontWeight: 600, color: '#fff', flex: 1 }}>Brigadier</span>
        <span className="bx-ib"><I.ListFilter /></span>
        <span className="bx-ib"><I.MagnifyingGlassSearch /></span>
      </div>
      <div className="bx-nav" style={{ top: 92 }}>
        <div className="bx-navrow" style={{ paddingLeft: 8 }}><I.ComposeEditSquare />New chat</div>
        <div className="bx-navrow" style={{ paddingLeft: 8 }}><I.Plugin />Plugins</div>
        <div className="bx-navrow" style={{ paddingLeft: 8 }}><I.PullRequestOpen />Pull Requests</div>
        <div style={{ height: 13 }} />
        <div className="bx-label" style={{ paddingLeft: 8 }}>Projects</div>
        <div className="bx-navrow" style={{ paddingLeft: 8 }}><span className="bx-tile">ST</span>storefront</div>
        {sessions.map((r) => row(r, true))}
        <div style={{ height: 21 }} />
        <div className="bx-label" style={{ paddingLeft: 8 }}>Chats</div>
        {chats.map((r) => row(r))}
      </div>
      <div style={{ position: 'absolute', bottom: 12, left: 12, display: 'flex', gap: 10, color: 'var(--toolbar-foreground)' }}>
        <span className="bx-ib"><I.Settings /></span>
        <span className="bx-ib"><I.ThumbMixed /></span>
        {/* Keep awake (sidebar/foot.tsx): the bulb is lit, with a dot, while an agent works. */}
        <span className="bx-ib bx-awake" data-on={awake || undefined}><I.Lightbulb /><span className="dot" /></span>
        <span className="bx-ib"><I.BarChart /></span>
      </div>
    </aside>
  )
}

/** The main area's top bar: the project tile, the chat's title and its state, and the three buttons on the right. */
export function TopBar({ title, working }: { title: string; working: boolean }) {
  return (
    <div className="bx-top">
      <span className="bx-tile" style={{ marginLeft: 22 }}>ST</span>
      <span style={{ marginLeft: 16, color: 'var(--chat-title)', fontSize: 14.5 }}>{title}</span>
      <span style={{ marginLeft: 12, color: 'var(--muted-foreground)', display: 'inline-flex' }}>
        <span className="stack" style={{ placeItems: 'center' }}>
          <span className="fx" data-off={!working || undefined} style={{ display: 'inline-flex' }}><Spin className="i14" /></span>
          <span className="fx" data-off={working || undefined} style={{ display: 'inline-flex' }}><I.DotsHorizontal className="i16" /></span>
        </span>
      </span>
      <span style={{ flex: 1 }} />
      <span className="bx-ib"><I.Plus /></span>
      <span className="bx-ib" data-on style={{ marginLeft: 6 }}><I.Tasks /></span>
      <span className="bx-ib" style={{ margin: '0 12px 0 6px' }}><I.Sidebar style={{ transform: 'scaleX(-1)' }} /></span>
    </div>
  )
}

/** The composer: "Do anything", the + and the session's Full access and Overnight pills, the send or stop button. */
export function Composer({ working }: { working: boolean }) {
  return (
    <div className="bx-composer">
      <span className="ph">Do anything</span>
      <div className="bar">
        <span className="bx-ib" style={{ color: 'var(--foreground)' }}><I.Plus /></span>
        <span className="full"><I.ExclamationMarkCircle className="i16" />Full access</span>
        <span className="sep" />
        <I.Moon className="i16" />
        <span>Overnight</span>
        <span className="grow" />
        <span className="bx-send stack" data-idle={working ? undefined : true} style={{ placeItems: 'center' }}>
          <I.Stop className="fx" data-off={!working || undefined} />
          <I.ArrowUp className="fx" data-off={working || undefined} />
        </span>
      </div>
    </div>
  )
}

/** The summary card: Changes (the project and branch) and Workers (their glyphs and how many are at work or done). */
export function Rail({ workers }: { workers?: ReactNode }) {
  return (
    <div className="bx-rail enter">
      <div className="t">Changes</div>
      <div className="l">
        <I.Branch className="i16" />
        <span className="grow">storefront · brigadier/add-an-empty-state</span>
      </div>
      {/* The Workers part is absent until a worker exists (workers/live.tsx TeamCard). */}
      <Collapse open={!!workers}>
        <div>
          <div className="sep" />
          <div className="t">Workers</div>
          {workers}
        </div>
      </Collapse>
    </div>
  )
}
