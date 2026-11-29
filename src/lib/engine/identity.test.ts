import { describe, expect, it } from 'vitest'
import { buildIdentityRehearsal, toSegments } from './visualization'
import { emptyIdentity, habitEvidence, makeBlueprint, recommendPractice, replacementBelief, suggestRoutine, woopAction } from './identity'
import type { Goal, Habit, RoutineBlock } from '../types'

const goal: Goal = { id: 'goal', created_at: '2026-05-01', title: 'Grow my career', category: 'career', why: '', identity_statement: '', target_date: null, status: 'active', milestones: [], theme: 'career' }
const config = { lifestyle: 'my lunch break', values: 'learning', constraints: 'no spending', emotions: 'calm', minutes: 2 }
const state = emptyIdentity(config)
const time = new Date(2026, 4, 10, 12)

describe('identity practice', () => {
  it('personalizes the blueprint and supports custom domains', () => {
    const blueprint = makeBlueprint(goal, config)
    expect(blueprint.traits).toContain('curious')
    expect(blueprint.decisions).toMatch(/learning.*no spending/)
    expect(blueprint.develop).toContain('lunch break')
    expect(blueprint.mindset).toContain('calm')
    expect(makeBlueprint({ ...goal, category: 'custom' }, config).habits).toBeTruthy()
  })
  it('caps duration, adapts to evidence and changes the custom suggestion on regeneration', () => {
    const base = recommendPractice(goal, state, 0, { done: 0, opportunities: 0 }, 'write', 'lunch')
    expect(base).toMatchObject({ trigger: 'After lunch', frequency: 3, status: 'proposed' })
    expect(base.minutes).toBeLessThanOrEqual(2)
    const lighter = recommendPractice(goal, state, 1, { done: 1, opportunities: 5 }, 'write', 'lunch')
    expect(lighter.frequency).toBe(2)
    expect(lighter.title).not.toBe(base.title)
    expect(recommendPractice(goal, { ...state, feedback: 'new-cue' }, 0, { done: 0, opportunities: 0 }).trigger).not.toBe(base.trigger)
  })
  it('counts only scheduled, recorded days after creation', () => {
    const habit: Habit = { id: 'h', created_at: '2026-05-08T12:00:00', goal_id: goal.id, title: 'Practice', cue: '', minutes: 1, days: [], active: true }
    expect(habitEvidence([habit], new Map([['h', new Set(['2026-05-04', '2026-05-10'])]]), time))
      .toEqual({ done: 1, opportunities: 3 })
  })
  it('does not place a practice inside existing commitments or the prior night’s sleep', () => {
    const blocks: RoutineBlock[] = [
      { id: 'night', created_at: '', goal_id: null, weekday: 6, start: '23:00', end: '08:00', label: 'Sleep', kind: 'sleep' },
      { id: 'work', created_at: '', goal_id: null, weekday: 0, start: '08:00', end: '17:00', label: 'Work', kind: 'work' },
    ]
    expect(suggestRoutine(blocks, recommendPractice(goal, state, 0, { done: 0, opportunities: 0 }), time).placement?.start).toBe('17:05')
  })
  it('uses counterevidence and generates a concrete if-then action', () => {
    expect(replacementBelief({ ...state.belief, counterexample: 'I finished a draft last month' })).toContain('I finished a draft last month')
    expect(woopAction({ ...state.woop, obstacle: 'I have no quiet time', plan: 'write one line' })).toBe('If I have no quiet time, then I will write one line.')
  })
  it('generates distinct first-person modes and keeps scripts playable', () => {
    const input = { goal: 'a steady routine', identity: 'I’m practicing steadiness', behavior: 'write one line', obstacle: 'a crowded day', response: 'use the shorter version', place: 'my desk', duration_min: 5 }
    const process = buildIdentityRehearsal(input, 'process', 'rain on the window')
    expect(process).toContain('I write one line')
    expect(process).toContain('rain on the window')
    expect(buildIdentityRehearsal(input, 'outcome', '')).toContain('writing prompt')
    expect(buildIdentityRehearsal(input, 'night', '')).toContain('Tonight is for rest')
    expect(toSegments(process).some((segment) => segment.pause > 0)).toBe(true)
  })
})
