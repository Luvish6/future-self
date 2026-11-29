import type { Category, Goal, Habit, RoutineBlock } from '../types'
import { cleanText, dayKey, addDays, fmtTime, toMinutes } from '../util'
import { HABIT_LIBRARY } from './categorize'
import { isScheduled } from './streaks'
import { analyzeDay, placeHabits } from './routine'

export interface IdentityContext {
  lifestyle: string
  values: string
  constraints: string
  emotions: string
  minutes: number
}
export interface Blueprint {
  traits: string
  mindset: string
  habits: string
  decisions: string
  develop: string
  replace: string
}
export interface Practice {
  title: string
  why: string
  how: string
  minutes: number
  frequency: number
  trigger: string
  difficulty: 'Gentle' | 'Moderate'
  minimum: string
  identity: string
  environment: string
  obstacle: string
  status: 'proposed' | 'accepted' | 'rejected'
  revision: number
}
export interface Woop { wish: string; outcome: string; obstacle: string; plan: string }
export interface Belief {
  thought: string; context: string; counterexample: string; replacement: string; experiment: string
}
export interface CheckIn {
  day: string
  kind: 'morning' | 'evening' | 'belief' | 'weekly'
  note: string
  confidence: number | null
  aligned: boolean | null
  belief: string | null
}
export interface IdentityState {
  context: IdentityContext
  blueprint: Blueprint | null
  practices: Practice[]
  woop: Woop
  belief: Belief
  checkins: CheckIn[]
  challenge: { day: string; action: string; done: boolean } | null
  feedback: 'balanced' | 'lighter' | 'new-cue'
}

const TRAITS: Partial<Record<Category, string>> = {
  finance: 'intentional, steady, resourceful', career: 'curious, prepared, reliable',
  confidence: 'courageous, grounded, patient', relationships: 'attentive, respectful, clear',
  love: 'open, respectful, boundaried', self_love: 'kind, honest, forgiving',
  health: 'consistent, responsive, patient', peace: 'present, steady, flexible',
}

export const emptyIdentity = (context: IdentityContext): IdentityState => ({
  context, blueprint: null, practices: [],
  woop: { wish: '', outcome: '', obstacle: '', plan: '' },
  belief: { thought: '', context: '', counterexample: '', replacement: '', experiment: '' },
  checkins: [], challenge: null, feedback: 'balanced',
})

const tidy = (text: string, fallback: string) => cleanText(text, 180) || fallback

export function makeBlueprint(goal: Goal, context: IdentityContext): Blueprint {
  const values = tidy(context.values, 'what matters to me')
  return {
    traits: TRAITS[goal.category] ?? 'intentional, flexible, consistent',
    mindset: `When working toward ${tidy(goal.title, 'my goal')}, I make room for ${tidy(context.emotions, 'patience and curiosity')}. A difficult day is information I can use.`,
    habits: HABIT_LIBRARY[goal.category].slice(0, 2).map((item) => item.title).join(' · '),
    decisions: `I check my choices against ${values} and the limits I need to respect: ${tidy(context.constraints, 'my available time and resources')}.`,
    develop: `Find a small action I can attach to ${tidy(context.lifestyle, 'a reliable part of my day')}.`,
    replace: 'When an all-or-nothing plan feels unrealistic, choose a smaller version I can do with what I already have.',
  }
}

export function recommendPractice(goal: Goal, state: IdentityState, revision: number, history: { done: number; opportunities: number }, custom = '', stack = ''): Practice {
  const library = HABIT_LIBRARY[goal.category]
  const starter = library[((revision % library.length) + library.length) % library.length]
  const limited = state.feedback === 'lighter' || (history.opportunities >= 3 && history.done / history.opportunities < .5)
  const budget = Math.max(1, Math.min(120, Math.round(state.context.minutes) || 1))
  const minutes = Math.min(budget, limited ? 2 : starter.minutes)
  const seed = cleanText(custom, 130)
  const title = seed ? (revision % 2 ? `Plan a first step for: ${seed}` : `Practice one small part of: ${seed}`) : starter.title
  const trigger = stack ? `After ${tidy(stack, 'an existing habit')}` : state.feedback === 'new-cue'
    ? 'After putting away something I use every day' : 'After my first regular break'
  return {
    title, minutes, frequency: limited ? 2 : 3, trigger, difficulty: minutes <= 5 ? 'Gentle' : 'Moderate',
    why: limited ? 'Start smaller based on your feedback or recent recorded check-ins.' : `Build evidence of acting on ${tidy(state.context.values, goal.title)} in a repeatable way.`,
    how: seed ? 'Choose one visible, safe action, set a timer, then stop and note what worked.' : `Set aside ${minutes} minute(s) to ${starter.title.toLowerCase()}, then note one useful detail.`,
    minimum: 'Spend one minute preparing the next small step, then stop if needed.',
    identity: `A chance to practice ${tidy(state.blueprint?.traits ?? '', 'the qualities I’m building')}.`,
    environment: 'Keep one reminder where the cue happens. Use tools already available to you.',
    obstacle: 'If the planned time is unavailable, I will use the one-minute version at the next suitable cue.',
    status: 'proposed', revision,
  }
}

export function habitEvidence(habits: Habit[], logs: Map<string, Set<string>>, today: Date) {
  let done = 0, opportunities = 0
  for (const habit of habits) {
    const eligible = Array.from({ length: 7 }, (_, i) => addDays(today, -i))
      .filter((date) => dayKey(date) >= dayKey(new Date(habit.created_at)) && (habit.weekly_target || isScheduled(habit.days, date)))
    const recorded = eligible.filter((date) => logs.get(habit.id)?.has(dayKey(date))).length
    const expected = habit.weekly_target ? Math.min(habit.weekly_target, eligible.length) : eligible.length
    opportunities += expected
    done += Math.min(recorded, expected)
  }
  return { done, opportunities }
}

export function suggestRoutine(blocks: RoutineBlock[], practice: Practice, today: Date) {
  const weekday = today.getDay()
  const current = blocks.filter((block) => block.weekday === weekday)
  const carry = blocks.filter((block) => block.weekday === (weekday + 6) % 7 && block.end < block.start && block.end !== '00:00')
    .map((block) => ({ ...block, start: '00:00' }))
  const slot = current.length ? placeHabits(analyzeDay([...current, ...carry]).gaps, [{ title: practice.title, minutes: practice.minutes }])[0] : undefined
  const placement = slot ? { start: slot.at, end: fmtTime(toMinutes(slot.at) + slot.minutes) } : undefined
  return { placement, current }
}

export function replacementBelief(belief: Belief): string {
  return belief.counterexample.trim()
    ? `This thought may feel convincing in this situation. One detail worth considering is: ${tidy(belief.counterexample, 'the evidence I noticed')}. I can gather more information with one small test.`
    : 'This thought is one interpretation. I can take one safe, reversible step and notice what actually happens.'
}

export function woopAction(woop: Woop): string {
  return `If ${tidy(woop.obstacle, 'my usual obstacle shows up')}, then I will ${tidy(woop.plan, 'do one safe, manageable step')}.`
}
