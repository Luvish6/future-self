export interface VizInput {
  goal: string
  identity: string
  behavior: string
  obstacle: string
  response: string
  place: string
  duration_min: number
}

export type RehearsalMode = 'process' | 'outcome' | 'night'

export function buildIdentityRehearsal(input: VizInput, mode: RehearsalMode, sensation: string): string {
  const sensory = sensation.trim() || 'the temperature of the air, nearby sounds, and the feel of my feet on the floor'
  const goal = input.goal.trim() || 'a goal that matters to me'
  const action = input.behavior.trim() || 'take one manageable step'
  const obstacle = input.obstacle.trim() || 'my plan gets interrupted'
  const response = input.response.trim() || 'pause and choose the smaller version'
  const pace = (parts: string[]) => parts.join('\n\n').replace(/\[pause (\d+)\]/g, (_, seconds: string) =>
    `[pause ${Math.round(Number(seconds) * Math.max(3, Math.min(15, input.duration_min)) / 5)}]`)
  if (mode === 'outcome') return pace([
    'I imagine an ordinary day after meaningful progress, as a writing prompt rather than a prediction. [pause 8]',
    `I’m working toward ${goal}. I notice ${sensory}. What is different about choices I can actually control? [pause 12]`,
    `I picture one realistic sign of progress. Then I write down what helped me get there. [pause 10]`,
    `I bring the scene back to today: I’ll ${action} when I have a suitable moment.`,
  ])
  const lead = mode === 'night' ? 'I settle into a comfortable position. Tonight is for rest. I can leave the rest of the plan for tomorrow.' :
    'I settle in for a short practice. I am rehearsing a choice I can make.'
  return pace([
    lead + ' [pause 8]',
    `I picture being at ${input.place.trim() || 'a familiar place'}. I notice ${sensory}. [pause 10]`,
    `My focus is ${goal}. ${input.identity.trim()} [pause 7]`,
    `In my own view, I see my hands begin. I ${action}. [pause 12]`,
    `I imagine this obstacle: ${obstacle}. I ${response}. I can work within my limits. [pause 10]`,
    mode === 'night' ? 'I’ll remember one small next step tomorrow. Now I can let the exercise end.' :
      'I choose one time and place to try this outside the rehearsal.',
  ])
}

/** Pause marker understood by the player: [pause 5] = 5 seconds. */
export const PAUSE_RE = /\[pause (\d+)\]/g

/**
 * Process-focused mental rehearsal (not outcome-only fantasy): settle, rehearse the actual
 * behavior in a concrete place, meet a realistic obstacle, rehearse the response, commit to a step.
 */
export function buildVisualization(i: VizInput): string {
  const d = Math.max(3, Math.min(20, i.duration_min))
  const p = (base: number) => `[pause ${Math.round(base * (d / 5))}]`
  const goal = i.goal || 'your goal'
  const beh = i.behavior || 'take one meaningful step toward your goal'
  const place = i.place || 'a place where you usually spend your day'
  const ob = i.obstacle || 'a moment where you feel like giving up'
  const resp = i.response || 'pause, take a breath, and do the smallest version of the task'

  const parts: string[] = [
    `Find a comfortable position. Let your eyes close or rest your gaze softly. ${p(3)}`,
    `Breathe in slowly through your nose… and out through your mouth. ${p(4)} Again — in… and out. ${p(4)}`,
    `This is a rehearsal. You’re not predicting the future; you’re practicing how you want to act.`,
    `Picture yourself in ${place}. Notice what you can see, the light, the sounds around you, the temperature of the air. ${p(6)}`,
    `You’re working toward ${goal}. ${i.identity ? `Remember: ${i.identity}` : ''} ${p(3)}`,
    `Now see yourself beginning to ${beh}. Notice your posture, your hands, the first small action. ${p(8)}`,
  ]
  if (d >= 5)
    parts.push(
      `Stay with it. Notice what it feels like to be focused and engaged — not perfect, just present. ${p(8)}`,
    )
  parts.push(
    `Now imagine a realistic challenge: ${ob}. Let yourself feel it for a moment. ${p(5)}`,
    `Watch yourself respond: you ${resp}. See it happening, step by step. ${p(8)}`,
    `Notice the quiet satisfaction of handling it — of keeping a promise to yourself. ${p(5)}`,
  )
  if (d >= 10)
    parts.push(
      `Run through it once more, a little faster: the place, the start, the obstacle, your response. ${p(12)}`,
      `Think of one person who benefits when you follow through. Picture their reaction. ${p(8)}`,
    )
  parts.push(
    `Before you finish, choose one specific step for today — when and where you will do it. ${p(6)}`,
    `Take a deep breath in… and out. When you’re ready, gently open your eyes.`,
  )
  return parts.map((s) => s.replace(/\s+/g, ' ').trim()).join('\n\n')
}

/** Split a script into speakable chunks with pauses (seconds). */
export function toSegments(script: string): { text: string; pause: number }[] {
  const segs: { text: string; pause: number }[] = []
  let last = 0
  for (const m of script.matchAll(PAUSE_RE)) {
    const text = script.slice(last, m.index).trim()
    segs.push({ text, pause: Number(m[1]) })
    last = (m.index ?? 0) + m[0].length
  }
  const tail = script.slice(last).trim()
  if (tail) segs.push({ text: tail, pause: 1 })
  return segs.filter((s) => s.text || s.pause)
}

export const stripPauses = (s: string) => s.replace(PAUSE_RE, '').replace(/ {2,}/g, ' ')
