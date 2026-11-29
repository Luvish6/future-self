import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Button, Card, Field, Notice, Progress, Segmented } from '../../components/ui'
import { db, useCollection } from '../../lib/store'
import { useHabitLogs, useProfile } from '../../lib/hooks'
import { addDays, cleanText, dayKey } from '../../lib/util'
import type { Goal } from '../../lib/types'
import { emptyIdentity, habitEvidence, makeBlueprint, recommendPractice, replacementBelief, suggestRoutine, woopAction,
  type Blueprint, type CheckIn, type IdentityContext, type IdentityState, type Practice } from '../../lib/engine/identity'

const TABS = [
  { value: 'blueprint', label: 'Blueprint' }, { value: 'habits', label: 'Habit architect' },
  { value: 'act', label: 'Act as if' }, { value: 'belief', label: 'Belief studio' },
  { value: 'review', label: 'Evolution' },
] as const
type Tab = (typeof TABS)[number]['value']
const PROFILE_FIELDS = [['lifestyle', 'What does an ordinary day look like?'], ['values', 'Values that guide you'],
  ['constraints', 'Time, budget and responsibilities to protect'], ['emotions', 'How do you want to feel?']] as const
const BLUEPRINT_FIELDS: { field: keyof Blueprint; label: string }[] = [
  { field: 'traits', label: 'Identity traits' }, { field: 'mindset', label: 'Mindset' },
  { field: 'habits', label: 'Habits to practice' }, { field: 'decisions', label: 'How I make decisions' },
  { field: 'develop', label: 'Behavior to develop' }, { field: 'replace', label: 'Behavior to replace' },
]
const PRACTICE_FIELDS = [
  ['title', 'Action'], ['why', 'Why'], ['how', 'How'], ['trigger', 'Trigger or habit stack'],
  ['minimum', 'Minimum-effort version'], ['identity', 'Identity connection'],
  ['environment', 'Environmental cue'], ['obstacle', 'If-then fallback'],
] as const

function TextBox({ label, value, onChange, max = 400 }: { label: string; value: string; onChange: (value: string) => void; max?: number }) {
  return <Field label={label}>{(id) => <textarea id={id} className="field min-h-16 resize-y" maxLength={max} value={value}
    onChange={(event) => onChange(event.target.value)} />}</Field>
}

function Rating({ label, value, update }: { label: string; value: string; update: (value: string) => void }) {
  return <Field label={label}>{(id) => <select className="field" id={id} value={value} onChange={(e) => update(e.target.value)}>
    <option value="">Skip rating</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}{n === 1 ? ' · low' : n === 5 ? ' · high' : ''}</option>)}
  </select>}</Field>
}

export function IdentityStudio({ goal }: { goal: Goal }) {
  const identity = useCollection('identity_profiles')
  const row = identity.rows.find((r) => r.id === goal.id)
  const { profile } = useProfile()
  const habitRows = useCollection('habits').rows.filter((h) => h.goal_id === goal.id)
  const { byHabit } = useHabitLogs()
  const routines = useCollection('routine_blocks').rows
  const journal = useCollection('journal_entries').rows.filter((j) => j.goal_id === goal.id)
  const today = new Date()
  const day = dayKey(today)
  const since = dayKey(addDays(today, -6))
  const history = habitEvidence(habitRows.filter((h) => h.active), byHabit, today)
  const [params] = useSearchParams()
  const [tab, setTab] = useState<Tab>(params.get('identity') === 'review' ? 'review' : 'blueprint')
  const [state, setState] = useState(() => row?.state ?? emptyIdentity({
    lifestyle: profile?.onboarding?.ideal_life ?? '', values: profile?.core_values.join(', ') ?? '',
    constraints: profile?.onboarding?.constraints ?? '', emotions: '',
    minutes: profile?.onboarding?.minutes_per_day ?? 10,
  }))
  useEffect(() => { if (row) setState(row.state) }, [row])
  const [custom, setCustom] = useState('')
  const [stack, setStack] = useState('')
  const [note, setNote] = useState('')
  const [rating, setRating] = useState('')
  const [confidence, setConfidence] = useState('')
  const [aligned, setAligned] = useState('')
  const [checkKind, setCheckKind] = useState<CheckIn['kind']>('morning')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState(false)
  const pending = useRef(false)
  const [editing, setEditing] = useState<number | null>(null)

  const persist = async (next: IdentityState) => {
    await identity.save({ id: goal.id, state: next })
    setState(next)
  }
  const run = async (action: () => Promise<void>, confirmation: string) => {
    if (pending.current) return
    pending.current = true
    setBusy(true)
    setMessage('')
    setError(false)
    try {
      await action()
      setMessage(confirmation)
    } catch {
      setError(true)
      setMessage('Could not save. Check your storage or sync settings and try again.')
    } finally {
      pending.current = false
      setBusy(false)
    }
  }
  const context = <K extends keyof IdentityContext>(key: K, value: IdentityContext[K]) =>
    setState((s) => ({ ...s, context: { ...s.context, [key]: value } }))
  const updatePractice = (index: number, practice: Practice) =>
    ({ ...state, practices: state.practices.map((item, i) => i === index ? practice : item) })
  const createHabit = async (title: string, trigger: string, minutes: number, frequency: number) => {
    const trimmed = cleanText(title, 200)
    if (!trimmed) return
    const existing = habitRows.find((item) => item.title.toLowerCase() === trimmed.toLowerCase())
    if (existing) return
    await db.save('habits', { days: [], goal_id: goal.id, title: trimmed,
      cue: cleanText(trigger, 300), minutes, weekly_target: frequency === 7 ? null : frequency, active: true })
  }
  const routinePractice = state.practices.find((item) => item.status === 'accepted') ??
    state.practices.find((item) => item.status === 'proposed') ?? recommendPractice(goal, state, 0, history)
  const routine = suggestRoutine(routines, { ...routinePractice, minutes: Math.min(routinePractice.minutes, state.context.minutes) }, today)
  const challenge = state.challenge?.day === day ? state.challenge : null
  const reviews = state.checkins.filter((item) => item.day >= since && item.day <= day)
  const alignment = reviews.filter((item) => item.aligned !== null)
  const latest = [...state.checkins].reverse().find((item) => item.confidence !== null && item.kind !== 'belief')
  const sinceEntries = journal.filter((entry) => {
    const date = dayKey(new Date(entry.created_at))
    return date >= since && date <= day
  })
  const challengesDone = sinceEntries.filter((entry) => entry.kind === 'win' && ['Goal challenge', 'Identity challenge'].includes(entry.title)).length
  const beliefHistory = state.checkins.filter((item) => item.kind === 'belief' && item.belief === state.belief.thought.trim())

  async function saveCheckIn(kind: CheckIn['kind']) {
    const value = cleanText(note, 500)
    const score = kind === 'belief' ? rating : confidence
    const entry: CheckIn = {
      day, kind, note: value, confidence: score ? Number(score) : null,
      aligned: kind === 'evening' && aligned ? aligned === 'yes' : null,
      belief: kind === 'belief' ? cleanText(state.belief.thought, 300) : null,
    }
    const titles = { morning: 'Morning intention', evening: 'Evening reflection', belief: 'Belief experiment', weekly: 'Identity weekly review' }
    // The associated journal entry keeps the full history even when the dashboard trims its display window.
    await db.save('journal_entries', {
      goal_id: goal.id, kind: kind === 'belief' ? 'evidence' : kind === 'weekly' ? 'weekly' : 'reflection',
      title: titles[kind], body: [value, kind !== 'belief' && score ? `Confidence: ${score}/5` : '',
        entry.aligned !== null ? `Routine supported my identity: ${entry.aligned ? 'yes' : 'not today'}` : ''].filter(Boolean).join('\n'),
      mood: null, open_on: null,
      evidence: kind === 'belief' ? { happened: state.belief.context, action: state.belief.experiment, learned: value, felt: score ? `Belief strength: ${score}/5` : '', next: state.belief.replacement } : null,
    })
    await persist({ ...state, checkins: [...state.checkins.slice(-179), entry] })
    setNote(''); setConfidence(''); setRating(''); setAligned('')
  }

  const checkIn = (kind: CheckIn['kind'], label: string, ratingLabel: string) => (
    <div className="space-y-3">
      <TextBox label={label} value={note} onChange={setNote} max={500} />
      <Rating label={ratingLabel} value={kind === 'belief' ? rating : confidence} update={kind === 'belief' ? setRating : setConfidence} />
      {kind === 'evening' && <Field label="Did your routine support this identity today?">{(id) =>
        <select id={id} className="field" value={aligned} onChange={(e) => setAligned(e.target.value)}>
          <option value="">Skip</option><option value="yes">Yes</option><option value="no">Not today</option>
        </select>}</Field>}
      <Button disabled={!note.trim() || (kind === 'belief' && (!state.belief.thought.trim() || !state.belief.experiment.trim()))}
        onClick={() => run(() => saveCheckIn(kind), 'Saved to your journal.')}>Save {kind === 'belief' ? 'experiment evidence' : kind === 'weekly' ? 'weekly review' : 'check-in'}</Button>
    </div>
  )

  if (identity.loading && !row) return <p role="status" className="text-sm text-muted">Loading identity tools…</p>
  if (identity.error) return <Notice tone="warn">Identity storage is unavailable. Other goal features are still available.</Notice>

  return (
    <section id="identity-studio" className="identity-studio">
    <Card className="space-y-4">
      <header className="identity-header">
        <p className="land-kicker"><span /> Identity practice</p>
        <h2>Become more like yourself.</h2>
        <p>Choose a small action you can try in the life you already have.</p>
      </header>
      <Segmented<Tab> label="Identity tools" value={tab} onChange={(value) => { setTab(value); setNote(''); setRating(''); setConfidence(''); setAligned(''); setMessage('') }} options={[...TABS]} />
      {message && <p role={error ? 'alert' : 'status'} className={error ? 'text-sm text-danger' : 'text-sm text-accent'}>{message}</p>}
      <fieldset disabled={busy} className="min-w-0 space-y-4">
        {tab === 'blueprint' && <>
          <div className="identity-grid">
            {PROFILE_FIELDS.map(([field, label]) => <TextBox key={field} label={label} value={state.context[field]} onChange={(value) => context(field, value)} />)}
            <Field label="Minutes available for one practice">{(id) => <input id={id} type="number" min={1} max={120} className="field"
              value={state.context.minutes} onChange={(e) => context('minutes', Math.max(1, Math.min(120, Math.round(Number(e.target.value)) || 1)))} />}</Field>
          </div>
          <Button variant="soft" icon="sparkle" onClick={() => run(() => persist({ ...state, blueprint: makeBlueprint(goal, state.context) }), 'Blueprint generated and saved.')}>{state.blueprint ? 'Regenerate blueprint' : 'Generate blueprint'}</Button>
          {state.blueprint && <div className="identity-grid">
            {BLUEPRINT_FIELDS.map(({ field, label }) => <TextBox key={field} label={label} value={state.blueprint![field]}
              onChange={(value) => setState((s) => s.blueprint ? { ...s, blueprint: { ...s.blueprint, [field]: value } } : s)} />)}
          </div>}
          <Button onClick={() => run(() => persist(state), 'Blueprint saved.')}>Save blueprint</Button>
        </>}
        {tab === 'habits' && <>
          <div className="identity-grid">
            <TextBox label="Your habit idea (optional)" value={custom} onChange={setCustom} max={130} />
            <TextBox label="Stack it after an existing habit (optional)" value={stack} onChange={setStack} max={130} />
          </div>
          <Segmented<IdentityState['feedback']> label="Habit feedback" value={state.feedback} options={[
            { value: 'balanced', label: 'Current pace' }, { value: 'lighter', label: 'Make it easier' }, { value: 'new-cue', label: 'Try a new cue' },
          ]} onChange={(feedback) => run(() => persist({ ...state, feedback }), 'Feedback saved for future recommendations.')} />
          <div className="flex flex-wrap gap-2">
            <Button icon="sparkle" onClick={() => run(() => persist({ ...state, practices: [
              ...state.practices.filter((item) => item.status === 'accepted').slice(-12),
              ...[0, 1, 2].slice(0, custom.trim() ? 1 : 3).map((index) => recommendPractice(goal, state, index, history, custom, stack)),
            ] }), 'Recommendations ready.')}>Generate recommendations</Button>
            <Link className="identity-link" to={`/habits?goal=${goal.id}`}>Open Habits →</Link>
          </div>
          {state.practices.map((item, index) => <article key={index} className="identity-practice">
            <header className="flex flex-wrap items-baseline justify-between gap-2">
              <h3>{item.title}</h3><span className="text-sm text-muted">{item.status === 'accepted' ? 'Added to habits' : item.status === 'rejected' ? 'Declined' : item.difficulty}</span>
            </header>
            {editing === index ? <div className="identity-grid">
              {PRACTICE_FIELDS.map(([field, label]) => <TextBox key={field} label={label} value={item[field]} onChange={(value) => setState(updatePractice(index, { ...item, [field]: value }))} />)}
              {([['minutes', 'Minutes', state.context.minutes], ['frequency', 'Times per week', 7]] as const).map(([field, label, max]) =>
                <Field key={field} label={label}>{(id) => <input id={id} type="number" className="field" min={1} max={max} value={item[field]}
                  onChange={(e) => setState(updatePractice(index, { ...item, [field]: Math.max(1, Math.min(max, Math.round(Number(e.target.value)) || 1)) }))} />}</Field>)}
              <Button disabled={!item.title.trim()} onClick={() => run(async () => { await persist(state); setEditing(null) }, 'Recommendation saved.')}>Save recommendation</Button>
            </div> : <details>
              <summary>{item.minutes} min · {item.frequency}× weekly · {item.trigger}</summary>
              <dl className="identity-grid mt-3">{PRACTICE_FIELDS.filter(([field]) => field !== 'title' && field !== 'trigger').map(([field, label]) =>
                <div key={field}><dt className="font-medium">{label}</dt><dd className="text-muted">{item[field]}</dd></div>)}</dl>
            </details>}
            {item.status !== 'accepted' && editing !== index && <div className="mt-3 flex flex-wrap gap-2">
              {item.status === 'proposed' && <>
                <Button size="sm" onClick={() => run(async () => {
                  await createHabit(item.title, item.trigger + ' · ' + item.obstacle, item.minutes, item.frequency)
                  await persist(updatePractice(index, { ...item, status: 'accepted' }))
                }, 'Added to your goal’s habits.')}>Accept habit</Button>
                <Button size="sm" variant="soft" onClick={() => setEditing(index)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => run(() => persist(updatePractice(index, { ...item, status: 'rejected' })), 'Recommendation declined.')}>Reject</Button>
              </>}
              <Button size="sm" variant="ghost" onClick={() => run(() => persist(updatePractice(index,
                recommendPractice(goal, state, item.revision + 1, history, custom, stack))), 'Recommendation refreshed.')}>Regenerate</Button>
            </div>}
          </article>)}
        </>}
        {tab === 'act' && <>
          <div className="identity-grid">
            <div><h3>Current routine</h3><p className="text-sm text-muted">{state.context.lifestyle || 'Describe your usual day in Blueprint.'}</p>
              <ul className="mt-2 text-sm">{routine.current.slice(0, 5).map((block) => <li key={block.id}>{block.start}–{block.end} · {block.label}</li>)}</ul></div>
            <div><h3>One realistic alternative</h3><p>{routinePractice.title} · {routinePractice.minutes} min</p>
              <p className="text-sm text-muted">{state.context.constraints && `Protect: ${state.context.constraints}. `}
                {routine.placement ? `Possible time: ${routine.placement.start}–${routine.placement.end}.` : 'Pick a realistic gap without replacing existing commitments.'}</p>
              {routine.placement && <Button size="sm" variant="soft" className="mt-2" onClick={() => run(async () => {
                const slot = routine.placement!
                if (!routines.some((block) => block.weekday === today.getDay() && block.start === slot.start && block.end === slot.end && block.label === routinePractice.title)) {
                  await db.save('routine_blocks', { goal_id: goal.id, weekday: today.getDay(), start: slot.start, end: slot.end, label: routinePractice.title, kind: 'other' })
                }
              }, 'Added to your existing routine.')}>Add to routine</Button>}
              <Link className="identity-link" to={`/routine?goal=${goal.id}`}>Open Routine →</Link>
            </div>
          </div>
          <div className="identity-practice">
            <h3>Today’s identity challenge</h3>
            <p>{challenge?.action ?? 'Choose one small action and record it when you do it.'}</p>
            {challenge ? <Button className="mt-2" size="sm" disabled={challenge.done} onClick={() => run(async () => {
              if (!journal.some((entry) => entry.kind === 'win' && entry.title === 'Identity challenge' && entry.body === challenge.action && dayKey(new Date(entry.created_at)) === day)) {
                await db.save('journal_entries', { goal_id: goal.id, kind: 'win', title: 'Identity challenge', body: challenge.action, mood: null, open_on: null })
              }
              await persist({ ...state, challenge: { ...challenge, done: true } })
            }, 'Challenge recorded as a win.')}>{challenge.done ? 'Completed' : 'Mark complete'}</Button> :
              <Button className="mt-2" size="sm" variant="soft" onClick={() => run(() => persist({
                ...state, challenge: { day, action: routinePractice.title, done: false },
              }), 'Today’s challenge is set.')}>Set today’s challenge</Button>}
          </div>
          <div className="identity-practice space-y-3">
            <h3>WOOP planner</h3>
            <div className="identity-grid">{([['wish', 'Wish'], ['outcome', 'Best realistic outcome'], ['obstacle', 'Obstacle within my control'], ['plan', 'Small action I will take']] as const).map(([field, label]) =>
              <TextBox key={field} label={label} value={state.woop[field]} onChange={(value) => setState({ ...state, woop: { ...state.woop, [field]: value } })} />)}</div>
            {state.woop.obstacle && state.woop.plan && <p className="text-accent">{woopAction(state.woop)}</p>}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="soft" onClick={() => setState({ ...state, woop: {
                ...state.woop, wish: state.woop.wish || goal.title,
                plan: `spend one minute getting ready to ${routinePractice.title.charAt(0).toLowerCase() + routinePractice.title.slice(1)}`,
              } })}>Suggest a one-minute plan</Button>
              <Button size="sm" onClick={() => run(() => persist(state), 'WOOP plan saved.')}>Save WOOP</Button>
              <Button size="sm" variant="soft" disabled={!state.woop.obstacle.trim() || !state.woop.plan.trim()} onClick={() => run(async () => {
                await createHabit(state.woop.plan, woopAction(state.woop), Math.min(2, state.context.minutes), 3)
                await persist(state)
              }, 'WOOP action added to Habits.')}>Make it a habit</Button>
              <Button size="sm" variant="soft" disabled={!!challenge || !state.woop.obstacle.trim() || !state.woop.plan.trim()}
                onClick={() => run(() => persist({ ...state, challenge: { day, action: woopAction(state.woop), done: false } }), 'WOOP action set as today’s challenge.')}>Make it a challenge</Button>
            </div>
          </div>
          <div className="identity-practice space-y-3">
            <h3>Identity check-in</h3>
            <Segmented label="Daily ritual" value={checkKind === 'evening' ? 'evening' : 'morning'} options={[
              { value: 'morning', label: 'Morning intention' }, { value: 'evening', label: 'Evening reflection' },
            ]} onChange={(value) => { setCheckKind(value); setNote(''); setConfidence(''); setAligned('') }} />
            {checkIn(checkKind, checkKind === 'morning' ? 'What small action will I take today?' : 'What did I notice today?', 'Confidence in taking the next step (1–5)')}
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="identity-link" to={`/visualize?goal=${goal.id}`}>Rehearse this goal →</Link>
            <Link className="identity-link" to={`/journal?goal=${goal.id}&new=letter`}>Write to your future self →</Link>
          </div>
        </>}
        {tab === 'belief' && <>
          <Notice>Use this as a reflection exercise. A balanced belief can make room for uncertainty and support without asking you to ignore evidence or unsafe situations.</Notice>
          <div className="identity-grid">
            {([['thought', 'What thought keeps showing up?'], ['context', 'When does it show up?'], ['counterexample', 'What evidence or exception is worth considering?'], ['replacement', 'A more balanced belief'], ['experiment', 'A small, safe test you can run']] as const).map(([field, label]) =>
              <TextBox key={field} label={label} value={state.belief[field]} onChange={(value) => setState({ ...state, belief: { ...state.belief, [field]: value } })} max={300} />)}
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="soft" disabled={!state.belief.thought.trim()} onClick={() => setState({ ...state, belief: {
              ...state.belief, replacement: replacementBelief(state.belief), experiment: state.belief.experiment || 'Try one safe, reversible step; write down what you expected and what actually happened.',
            } })}>Draft balanced belief</Button>
            <Button disabled={!state.belief.thought.trim()} onClick={() => run(() => persist(state), 'Belief experiment saved.')}>Save belief</Button>
          </div>
          {checkIn('belief', 'What did you predict, and what actually happened?', 'How convincing does the original thought feel now? (1–5)')}
          {beliefHistory.length > 0 && <ul className="space-y-2">{beliefHistory.slice(-7).reverse().map((item, i) =>
            <li className="border-t border-line pt-2 text-sm" key={i}>{item.day}{item.confidence ? ` · strength ${item.confidence}/5` : ''} · {item.note}</li>)}</ul>}
          <Link className="identity-link" to={`/journal?goal=${goal.id}`}>Open evidence journal →</Link>
        </>}
        {tab === 'review' && <>
          <h3>Last seven days</h3>
          <dl className="identity-grid identity-stats">
            <div><dt>Habit check-ins</dt><dd>{history.done}/{history.opportunities}</dd>{history.opportunities > 0 && <Progress label="Scheduled habits completed" value={history.done / history.opportunities} />}</div>
            <div><dt>Routine alignment</dt><dd>{alignment.length ? `${alignment.filter((item) => item.aligned).length}/${alignment.length} reported` : 'No ratings'}</dd></div>
            <div><dt>Challenges completed</dt><dd>{challengesDone}</dd></div>
            <div><dt>Journal entries</dt><dd>{sinceEntries.length}</dd></div>
            <div><dt>Latest self-reported confidence</dt><dd>{latest ? `${latest.confidence}/5 · ${latest.day}` : 'No ratings'}</dd></div>
          </dl>
          <p className="text-sm text-muted">{history.opportunities >= 3 && history.done / history.opportunities < .5
            ? 'Try fewer repetitions or a one-minute version next week. The Habit Architect will suggest lighter actions.'
            : alignment.some((item) => item.aligned === false) ? 'Look at a day that felt out of alignment and change one cue or time slot.'
              : 'Keep the practice that fits your routine. Adjust one variable at a time.'}</p>
          {reviews.filter((item) => item.kind !== 'belief').length > 0 && <ul className="space-y-2">{reviews.filter((item) => item.kind !== 'belief').slice(-6).reverse().map((item, i) =>
            <li className="border-t border-line pt-2 text-sm" key={i}>{item.day} · {item.kind} · {item.note}</li>)}</ul>}
          {checkIn('weekly', 'What helped this week? What will you adjust?', 'Confidence for next week (1–5)')}
        </>}
      </fieldset>
      <Link to="/learn#identity-research" className="identity-link">Research and practice limits →</Link>
    </Card>
    </section>
  )
}
