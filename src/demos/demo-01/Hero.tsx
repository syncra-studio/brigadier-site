// demo-01 · the hero: a lead session splits the job across two workers on two CLIs, each worker's commit is reviewed by
// the other company's model, the lead merges both and runs the suite. A staged replay of the seeded run behind desk-01,
// desk-01b and desk-01-done (stand-in CLIs, D5): every line is that run's own words (workers/w01/shots/scenes/hero.mjs,
// standin-claude/scripts/hero-lead.json, rig-log), every count follows the run's worker states.
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Stage } from '../kit/stage'
import { Camera } from '../kit/motion/Camera'
import { Collapse } from '../kit/motion/Collapse'
import type { Act } from '../kit/act'
import type { Rect } from '../kit/measure'
import * as I from '../app-icons'
import { Composer, Glyph, Rail, Sidebar, Spin, TopBar, type GlyphName } from '../parts'
import '../app.css'
import './hero.css'

type W = 'off' | 'working' | 'done'
type Run = 'off' | 'running' | 'done'
type S = {
  sent: boolean
  /** Rows of the lead's work shown so far. */
  n: number
  plan: number
  ui: W
  cf: W
  rUi: W
  rCf: W
  merge: Run
  open: boolean
  out: number
  tests: Run
  answer: number
  folded: boolean
  secs: number
  cfSecs: number
  focus: Rect | null
  fade: boolean
}

const initial: S = { sent: true, n: 0, plan: 0, ui: 'off', cf: 'off', rUi: 'off', rCf: 'off', merge: 'off', open: false, out: 0, tests: 'off', answer: 0, folded: false, cfSecs: 0, focus: null, fade: false, secs: 1 }

// The lead's words (hero-lead.json), as runs of [text, look]; a word is the unit that streams in.
type Look = 'p' | 'code' | 'b' | 'i' | 'file'
type Run_ = [string, Look]
const PLAN: Run_[][] = [
  [['renderResults', 'code'], [' draws an empty ', 'p'], ['<ul>', 'code'], [" when nothing matches, and there's no way to reset the filters. Two independent parts, so two workers in parallel:", 'p']],
  [['Empty state UI', 'b'], [' (Claude Code): a message and a ', 'p'], ['Clear filters', 'i'], [' button in ', 'p'], ['results.ts', 'file'], [', with tests.', 'p']],
  [['Clear filters', 'b'], [' (Codex): ', 'p'], ['clearFilters()', 'code'], [' in ', 'p'], ['search.ts', 'file'], [', keeping the query, with tests.', 'p']],
]
const ANSWER: Run_[][] = [
  [['Done. Search results now show an empty state with a ', 'p'], ['Clear filters', 'b'], [' button, and ', 'p'], ['clearFilters()', 'code'], [' resets the filters but keeps the query.', 'p']],
  [['results.ts', 'file'], [": the empty state (Claude Code's worker)", 'p']],
  [['search.ts', 'file'], [': ', 'p'], ['clearFilters()', 'code'], [" (Codex's worker)", 'p']],
  [["Each worker's commit was reviewed by the other company's model: no findings", 'p']],
  [['node --test', 'code'], [': 7 of 7 pass, the 4 new ones included', 'p']],
]
const wordsIn = (runs: Run_[][]) => runs.flat().reduce((n, [t, look]) => n + (look === 'p' ? t.split(' ').filter(Boolean).length : 1), 0)
const PLAN_WORDS = wordsIn(PLAN)
const ANSWER_WORDS = wordsIn(ANSWER)

/** Text whose words are all laid out from the start and show one by one: nothing reflows as it streams. */
function Words({ runs, from, count }: { runs: Run_[]; from: number; count: number }) {
  let i = from
  const out: ReactNode[] = []
  runs.forEach(([text, look], k) => {
    if (look !== 'p') {
      const on = i++ < count
      const inner = look === 'file' ? (<><I.File />{text}</>) : text
      const cls = look === 'code' ? 'bx-code' : look === 'file' ? 'bx-file' : undefined
      const el = look === 'b' ? <strong>{inner}</strong> : look === 'i' ? <em>{inner}</em> : <span className={cls}>{inner}</span>
      out.push(<span key={k} className="w" data-on={on || undefined}>{el}</span>)
      return
    }
    // Spaces stay outside the words so a hidden word still holds its place.
    text.split(/( )/).forEach((part, j) => {
      if (part === ' ' || part === '') return out.push(part)
      const on = i++ < count
      out.push(<span key={`${k}-${j}`} className="w" data-on={on || undefined}>{part}</span>)
    })
  })
  return <>{out}</>
}
const offsets = (runs: Run_[][]) => runs.reduce<number[]>((acc, _r, k) => [...acc, k === 0 ? 0 : acc[k - 1] + wordsIn([runs[k - 1]])], [])
const PLAN_AT = offsets(PLAN)
const ANSWER_AT = offsets(ANSWER)

const MERGE_OUT = ['Updating 0e5f2ec..6fc8d85', 'Fast-forward', ' src/search/results.test.ts | 13 +++++++++++++', ' src/search/results.ts      |  3 +++', ' 2 files changed, 16 insertions(+)', ' create mode 100644 src/search/results.test.ts']

const active = (s: S) => [s.ui, s.cf, s.rUi, s.rCf].filter((w) => w === 'working').length
const done = (s: S) => [s.ui, s.cf, s.rUi, s.rCf].filter((w) => w === 'done').length
/** Which of the four workers' glyphs show, in start order: the active ones, else everyone's (workers/live.tsx TeamLine). */
const slots = (s: S): [GlyphName, boolean, boolean][] => {
  const all: [W, GlyphName][] = [[s.ui, 'anchor'], [s.cf, 'cog'], [s.rUi, 'sabres'], [s.rCf, 'sabres']]
  const any = all.some(([w]) => w === 'working')
  return all.map(([w, g]) => [g, any ? w === 'working' : w !== 'off', w !== 'off'])
}
/** Every slot stays mounted; a glyph that leaves or joins folds its width, so the line never hops. */
function Glyphs({ s }: { s: S }) {
  return (
    <span className="gl">
      {slots(s).map(([g, on, started], i) => (
        <span key={i} className="gs" data-off={!on || undefined}>
          {started && <Glyph name={g} className="glyph-in" />}
        </span>
      ))}
    </span>
  )
}

async function tick(a: Act<S>, ms: number, every = 400) {
  // The turn's clock runs while it works, a time-lapse of the run's: about 10s at three workers (desk-01), Clear
  // filters at about 22s when the first branch is merged (desk-01b), 47s at the end (desk-01-done).
  for (let t = 0; t < ms; t += every) {
    const step = Math.min(every, ms - t)
    await a.wait(step)
    a.put((s) => {
      const inc = ((s.n < 8 ? 1.25 : s.n < 11 ? 2 : 2.4) * step) / 1000
      return { secs: Math.min(47, s.secs + inc), cfSecs: s.cf === 'working' ? s.cfSecs + inc : s.cfSecs }
    })
  }
}
// shortcut: below 760px the page shows a slice of the wide stage zoomed on the thread (Landing.astro .stage-desk), so a
// push centred on the whole stage would slide the thread out of it; no pushes there. Pass the slice in if that changes.
const crop = () => matchMedia('(max-width: 759px)').matches
const push = (a: Act<S>, name: string, layout = true) => (crop() ? Promise.resolve() : a.set({ focus: a.rect(name, { layout }) }))

async function script(a: Act<S>) {
  const wide = a.layout === 'wide'
  // It opens on the task just sent: the window is never empty, and the loop's seam is the same frame.
  await tick(a, 700)
  await a.set({ n: 1 })
  await tick(a, 800)
  await a.set({ n: 2 })
  await tick(a, 700)
  await a.set({ n: 3 })
  await tick(a, 500)
  await a.set({ n: 4 })
  await tick(a, 700)
  // The plan streams in; the camera pushes in on the split.
  await a.set({ n: 5 })
  void push(a, 'plan')
  for (let w = 0; w <= PLAN_WORDS; w += 2) {
    a.put({ plan: w })
    await a.wait(45)
  }
  a.put({ plan: PLAN_WORDS })
  await tick(a, 300)
  await a.set({ n: 6, ui: 'working', cf: 'working' })
  await tick(a, 1300)
  await a.set({ focus: null })
  await a.set({ n: 7 })
  await tick(a, 1000)
  await a.set({ n: 8, rUi: 'working' })
  await tick(a, 1800)
  await a.set({ rUi: 'done', ui: 'done' })
  await tick(a, 500)
  await a.set({ n: 9 })
  await tick(a, 500)
  await a.set({ n: 10, merge: 'running' })
  await tick(a, 600)
  await a.set({ merge: 'done' })
  // You open the merge to read it: the real git output, then Success.
  await a.enter('merge-row')
  await a.click()
  await a.set({ open: true })
  await a.move({ x: wide ? 1240 : 360, y: wide ? 820 : 700 }, { duration: 700 })
  await a.wait(350)
  void push(a, 'shell')
  for (let k = 1; k <= MERGE_OUT.length + 1; k++) {
    await tick(a, 220, 220)
    a.put({ out: k })
  }
  await tick(a, 1400)
  await a.set({ focus: null })
  await a.set({ n: 11 })
  // A beat on the frame desk-01b holds: merged, one worker still at work.
  await tick(a, 1700)
  await a.set({ n: 12, rCf: 'working' })
  await tick(a, 1800)
  await a.set({ rCf: 'done', cf: 'done' })
  await tick(a, 400)
  await a.set({ n: 13 })
  await tick(a, 500)
  await a.set({ n: 14, tests: 'running' })
  await tick(a, 1200)
  await a.set({ tests: 'done', n: 15 })
  // The answer streams in; the camera pushes in on the green suite.
  for (let w = 0; w <= ANSWER_WORDS; w += 2) {
    // The clock closes on 47s as the answer lands, step by step, never a jump.
    a.put((st) => ({ answer: w, secs: st.secs + (47 - st.secs) * (2 / (ANSWER_WORDS - w + 2)) }))
    await a.wait(40)
  }
  a.put({ answer: ANSWER_WORDS, secs: 47 })
  await a.wait(500)
  // The turn ends: its work folds into Worked for 47s and the answer rises under it; then the camera pushes in on it
  // (the answer sits at the stage's foot before the fold, below the first screen's fold).
  await a.set({ folded: true })
  // Measured where it lands on screen once the fold and the column have settled: the fold moves it by transform.
  await a.wait(900)
  await push(a, 'answer', false)
  await a.wait(2000)
  await a.set({ focus: null })
  await a.wait(600)
  // The cursor leaves the way it came, so the loop's seam is clean.
  await a.move(wide ? { x: 1500, y: 980 } : { x: 420, y: 800 }, { duration: 900 })
  await a.wait(1300)
  // Out and back in: the loop starts over from a fresh send.
  await a.set({ fade: true })
  await a.wait(450)
  await a.snap({ ...initial, fade: true })
  await a.set({ fade: false })
}

/** The thread follows its newest line, as the app's does: it scrolls once the work runs past the composer. It moves by
 * transform, never by layout, so the page's layout-shift score stays clean while the demo plays. */
function Follow({ children, room, less }: { children: ReactNode; room: number; less: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [y, setY] = useState(0)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setY(Math.min(0, room - (el.offsetHeight - less)))
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [room, less])
  return (
    <div ref={ref} className="bx-col" style={{ transform: `translateY(${y}px)` }}>
      {children}
    </div>
  )
}

/** The header's worker count (" · 2 workers running"): it opens and shuts in width, so the chevron after it glides
 * instead of jumping 130px in one frame. While it shuts it keeps its last words. */
function Grow({ text }: { text: string }) {
  const inner = useRef<HTMLSpanElement>(null)
  const last = useRef(text)
  if (text) last.current = text
  const [w, setW] = useState(0)
  useLayoutEffect(() => {
    const el = inner.current
    if (!el) return
    const read = () => setW(el.offsetWidth)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <span className="grow-w" style={{ width: text ? w : 0 }}>
      <span ref={inner}>{last.current}</span>
    </span>
  )
}

function Item({ on, children, name }: { on: boolean; children: ReactNode; name?: string }) {
  return (
    <Collapse open={on}>
      <div className="bx-item" data-target={name}>
        {children}
      </div>
    </Collapse>
  )
}

/** A row's label while it runs and once it ran ("Reading files" / "Read files"), stacked in one box and cross-faded,
 * so the swap never changes the row's width in one frame. */
function Row({ live, icon, verb, past, obj, pastObj = obj, extra, tail }: { live: boolean; icon: ReactNode; verb: string; past: string; obj?: string; pastObj?: string; extra?: ReactNode; tail?: ReactNode }) {
  return (
    <div className="bx-row">
      {icon}
      {extra}
      <span className="stack">
        <span className="live fx" data-off={!live || undefined}>
          {verb}
          {obj && <span className="obj"> {obj}</span>}
        </span>
        <span className="fx" data-off={live || undefined}>
          {past}
          {pastObj && <span className="obj"> {pastObj}</span>}
          {tail}
        </span>
      </span>
    </div>
  )
}

function WorkerLine({ glyphs: g, who, finished }: { glyphs: GlyphName[]; who: string; finished: boolean }) {
  return (
    <div className="bx-row">
      <span className="glyphs">
        {g.map((name, i) => (
          <Glyph key={i} name={name} className="glyph-in" />
        ))}
      </span>
      <span className="stack">
        <span className="fx" data-off={finished || undefined}>{who} started working</span>
        <span className="fx" data-off={!finished || undefined}>{who} finished</span>
      </span>
    </div>
  )
}

function Scene({ s, layout }: { s: S; layout: 'wide' | 'compact' }) {
  const wide = layout === 'wide'
  const work = useRef<HTMLDivElement>(null)
  const [h, setH] = useState(0)
  useLayoutEffect(() => {
    if (s.folded && work.current) setH(work.current.offsetHeight)
  }, [s.folded])
  const working = s.sent && !s.folded
  const act = active(s)
  const header = s.folded ? 'Worked for 47s' : `Working for ${Math.floor(s.secs)}s`
  const running = act ? ` · ${act} ${act === 1 ? 'worker' : 'workers'} running` : ''
  const strip = !s.folded && act > 0
  const one = act === 1 && s.cf === 'working'
  const shell = (
    <div className="bx-shell" data-target="shell">
      <div>Shell</div>
      <pre className="cmd">$ git merge --no-edit brigadier/empty-state-ui</pre>
      <pre>
        {MERGE_OUT.map((l, k) => (
          <span key={k} className="ln" data-on={k < s.out || undefined}>
            {l + '\n'}
          </span>
        ))}
      </pre>
      <div className="ok" data-on={s.out > MERGE_OUT.length || undefined}>
        <I.Check />
        Success
      </div>
    </div>
  )
  const thread = (
    <>
      <Collapse open={s.sent}>
        <div className="bx-bubble-row">
          <div className="bx-bubble">Add an empty state to search results with a Clear filters button, with tests.</div>
        </div>
      </Collapse>
      <Item on={s.sent}>
        <div className="bx-row" style={{ color: 'var(--row-foreground)' }}>
          <span className={s.folded ? undefined : 'live'}>
            {header}
            <Grow text={s.folded ? '' : running} />
          </span>
          <I.ChevronDown className="chev" />
        </div>
      </Item>
      {/* The fold (the turn ends): the work fades where it stands and the answer slides up over it by transform, so
          nothing moves by layout and the page's layout-shift score stays clean. */}
      <div ref={work} className="bx-work" data-off={s.folded || undefined}>
        <div>
          <Item on={s.n >= 1}>
            <Row live={s.n === 1} icon={<I.Branch />} verb="Creating a worktree" past="Created a worktree" />
          </Item>
          <Item on={s.n >= 2}>
            <Row live={s.n === 2} icon={<I.Lightbulb />} verb="Thinking" past="Thought" />
          </Item>
          <Item on={s.n >= 3}>
            <div className="bx-prose">I'll read the search code first.</div>
          </Item>
          <Item on={s.n >= 4}>
            <Row live={s.n === 4} icon={<I.File />} verb="Reading files" past="Read files" />
          </Item>
          <Item on={s.n >= 5} name="plan">
            <div className="bx-prose">
              <p>
                <Words runs={PLAN[0]} from={PLAN_AT[0]} count={s.plan} />
              </p>
              <ol>
                <li>
                  <Words runs={PLAN[1]} from={PLAN_AT[1]} count={s.plan} />
                </li>
                <li>
                  <Words runs={PLAN[2]} from={PLAN_AT[2]} count={s.plan} />
                </li>
              </ol>
            </div>
          </Item>
          <Item on={s.n >= 6}>
            <WorkerLine glyphs={['anchor', 'cog']} who="Empty state UI and Clear filters" finished={s.ui === 'done' && s.cf === 'done'} />
          </Item>
          <Item on={s.n >= 7}>
            <div className="bx-prose">Both workers are on it. I'll merge each branch as it reports back, then run the whole suite.</div>
          </Item>
          <Item on={s.n >= 8}>
            <WorkerLine glyphs={['sabres']} who="Adversarial review of Empty state UI" finished={s.rUi === 'done'} />
          </Item>
          <Item on={s.n >= 9}>
            <div className="bx-prose">The empty state is in. Merging its branch.</div>
          </Item>
          <Item on={s.n >= 10}>
            <div data-target="merge-row" style={{ width: 'fit-content' }}>
              <Row live={s.merge === 'running'} icon={<I.Terminal />} verb="Running:" past="Ran:" obj="Merge the worker's branch" tail={<I.ChevronDown className="chev fx" data-off={!s.open || undefined} />} />
            </div>
            <Collapse open={s.open}>{shell}</Collapse>
          </Item>
          <Item on={s.n >= 11}>
            <div className="bx-prose">Merged. Waiting on Clear filters.</div>
          </Item>
          <Item on={s.n >= 12}>
            <WorkerLine glyphs={['sabres']} who="Adversarial review of Clear filters" finished={s.rCf === 'done'} />
          </Item>
          <Item on={s.n >= 13}>
            <div className="bx-prose">Clear filters is done. Merging, then the full suite.</div>
          </Item>
          <Item on={s.n >= 14}>
            <Row live={s.tests === 'running'} icon={<I.Terminal />} verb="Running:" obj="Run every test" past="Ran commands" pastObj="" />
          </Item>
        </div>
      </div>
      <div className="bx-after" data-folded={s.folded || undefined} style={s.folded ? { transform: `translateY(${-h}px)` } : undefined}>
      <Item on={s.n >= 15} name="answer">
        <div className="bx-prose">
          <p>
            <Words runs={ANSWER[0]} from={ANSWER_AT[0]} count={s.answer} />
          </p>
          <ul>
            {ANSWER.slice(1).map((runs, k) => (
              <li key={k} className="w" data-on={s.answer > ANSWER_AT[k + 1] || undefined}>
                <Words runs={runs} from={ANSWER_AT[k + 1]} count={s.answer} />
              </li>
            ))}
          </ul>
        </div>
      </Item>
      </div>
    </>
  )
  const team = active(s) > 0 ? `${act} working` : `${done(s)} done`
  return (
    <div className="bx" data-layout={layout} data-fade={s.fade || undefined}>
      {wide && (
        <Sidebar
          awake={working}
          sessions={[
            { title: 'Product page image zoom', mark: 'dot' },
            { title: 'Search results empty state', on: true, mark: working ? 'working' : s.sent ? 'stopped' : null },
            { title: 'Checkout totals rounding', mark: 'dot' },
          ]}
          chats={[
            { title: 'Release notes for search', mark: 'dot' },
            { title: 'node --test or vitest', mark: 'dot' },
          ]}
        />
      )}
      <div className="bx-main">
        <TopBar title="Search results empty state" working={working} />
        <div className="bx-thread">
          <Follow room={wide ? (strip ? 666 : 708) : strip ? 540 : 580} less={s.folded ? h : 0}>
            {thread}
          </Follow>
        </div>
        {wide && s.n >= 1 && (
          <Rail
            workers={
              act + done(s) > 0 && (
                <div className="l" style={act ? undefined : { color: 'var(--muted-foreground)' }}>
                  <Glyphs s={s} />
                  <span className="grow">{team}</span>
                  <span className="q fx" data-off={!(act > 0 && done(s) > 0) || undefined}>{done(s)} done</span>
                </div>
              )
            }
          />
        )}
        <div className="bx-dock">
          <Collapse open={strip} reveal="drop" from="below">
            <div className="bx-strip">
              <Glyphs s={s} />
              {/* The strip's two faces (workers/strip.tsx): one worker, or a count; they cross-fade in place. */}
              <span className="faces">
                <span className="face fx" data-off={!one || undefined}>
                  <span className="who">Clear filters</span>
                  <span>·</span>
                  <span className="live">Working</span>
                  <span className="grow" />
                  <span>{Math.max(1, Math.floor(s.cfSecs))}s</span>
                  <I.PauseCircle className="small" />
                </span>
                <span className="face fx" data-off={one || undefined}>
                  <span>{`${Math.max(act, 2)} workers working`}</span>
                  <I.ChevronRight className="small" />
                  <span className="grow" />
                  <I.PauseCircle className="small" />
                  <span>Pause all</span>
                </span>
              </span>
              <I.X className="small" style={{ marginLeft: 8 }} />
            </div>
          </Collapse>
          <Composer working={working} />
        </div>
      </div>
    </div>
  )
}

export default function Hero() {
  return (
    <Stage
      width={1440}
      height={900}
      compact={{ below: 820, width: 390, height: 760 }}
      initial={initial}
      script={script}
      play="loop"
      theme="dark"
      fill
      cursor={{ at: { wide: { x: 1500, y: 980 }, compact: { x: 420, y: 800 } }, style: 'real', idle: 1200 }}
      className="demo-01"
    >
      {/* The first screen shows about the stage's top 45% (under the hero's words): each push lands there. */}
      {(s, _rect, layout) => (
        <Camera focus={s.focus} pad={40} max={1.9} view={0.45}>
          <Scene s={s} layout={layout} />
        </Camera>
      )}
    </Stage>
  )
}
