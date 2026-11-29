import { Link } from 'react-router-dom'
import { Card, Page } from '../../components/ui'

type Topic = { title: string; works: string; limits: string; tryIt: { label: string; to: string }; sources: string }

/** Plain-language research summaries. Keep claims modest and sourced (see AGENTS.md content rules). */
const TOPICS: Topic[] = [
  {
    title: 'Neuroplasticity',
    works: 'Your brain physically adapts to what you repeatedly do. Learning to juggle increased grey matter in motion-processing areas within months, and London taxi drivers who memorised the city showed differences in the hippocampus. Repetition, attention and effort drive the change.',
    limits: 'Change comes from practice, not from passively hearing words. Sleep matters because it consolidates what you practised while awake.',
    tryIt: { label: 'Build a small daily habit', to: '/habits' },
    sources: 'Draganski et al., 2004 (Nature); Maguire et al., 2000 (PNAS); Walker & Stickgold, 2006 (Annual Review of Psychology).',
  },
  {
    title: 'Meditation & mindfulness',
    works: 'A large review of randomised trials found mindfulness meditation programmes give moderate improvements in anxiety, depression and pain. Slow breathing with longer exhales can help the body settle.',
    limits: 'Effects are similar in size to other active approaches (like exercise), and it isn’t a replacement for professional care.',
    tryIt: { label: 'Try a guided meditation', to: '/audio' },
    sources: 'Goyal et al., 2014 (JAMA Internal Medicine); Zaccaro et al., 2018 (Frontiers in Human Neuroscience).',
  },
  {
    title: 'Visualization & mental rehearsal',
    works: 'Mentally practising a skill improves real performance, especially for tasks with a thinking or planning component. Picturing the steps — including obstacles and how you’ll respond — works better than picturing only the happy ending.',
    limits: 'Fantasising only about the outcome can lower energy and effort. Rehearse the process, then act.',
    tryIt: { label: 'Rehearse in the Simulator', to: '/simulate' },
    sources: 'Driskell, Copper & Moran, 1994 (Journal of Applied Psychology); Oettingen, 2012 (European Review of Social Psychology); Taylor et al., 1998.',
  },
  {
    title: 'If-then plans & WOOP',
    works: '“If X happens, then I will do Y” plans roughly double follow-through on goals in many studies (a medium-to-large average effect). Mental contrasting — imagining the goal, then the real obstacle — strengthens commitment to goals that are achievable.',
    limits: 'Plans need to be specific and realistic; vague intentions don’t get the same benefit.',
    tryIt: { label: 'Add a cue to a habit', to: '/habits' },
    sources: 'Gollwitzer & Sheeran, 2006 (Advances in Experimental Social Psychology); Oettingen & Gollwitzer, 2010.',
  },
  {
    title: 'Affirmations',
    works: 'Self-affirmation — reflecting on your core values — can reduce defensiveness and stress and help people engage with difficult goals.',
    limits: 'Extreme positive statements (“I am perfect”) can make people with low self-esteem feel worse. Believable, growth-focused wording (“I’m learning to…”) works better — that’s why this app nudges you that way.',
    tryIt: { label: 'Write a believable affirmation', to: '/affirmations' },
    sources: 'Cohen & Sherman, 2014 (Annual Review of Psychology); Wood, Perunovic & Lee, 2009 (Psychological Science).',
  },
  {
    title: 'Sleep & listening at night',
    works: 'Sleep strengthens memories formed during the day, and cues replayed during sleep can modestly boost memories you already learned while awake (“targeted memory reactivation”). Calm audio at bedtime can make winding down easier.',
    limits: 'There’s no good evidence that hearing new affirmations while asleep changes your beliefs or rewires your brain. Use night audio to relax and reinforce what you practise by day.',
    tryIt: { label: 'Open night audio', to: '/audio' },
    sources: 'Hu et al., 2020 (Psychological Bulletin); Rasch & Born, 2013 (Physiological Reviews).',
  },
  {
    title: 'Acting as your future self',
    works: 'We partly learn who we are by watching what we do (self-perception). Acting in line with the person you want to become — one small confident, generous or disciplined action — gives you real evidence for that identity, and identity makes the next action easier.',
    limits: 'Acting as if you already have the outcome (spending like you’re rich, waiting for the result) doesn’t work and can backfire. The famous “power pose” hormone effects also failed to replicate. Act like your future self behaves, not like you already have what they have.',
    tryIt: { label: 'Log evidence of a small action', to: '/journal?new=evidence' },
    sources: 'Bem, 1972 (Advances in Experimental Social Psychology); Carney, Cuddy & Yap, 2010 and Ranehill et al., 2015 (Psychological Science).',
  },
  {
    title: 'Connecting with your future self',
    works: 'People who feel more connected to their future self make more future-friendly choices. Seeing an age-progressed image of themselves led people to save more, and writing a letter from your future self to your present self has been linked to more planning and goal-directed thinking.',
    limits: 'These are nudges toward better decisions, not guarantees. The future self is a reflection tool — no one can actually know your future.',
    tryIt: { label: 'Write a letter from your future self', to: '/journal?new=fromfuture' },
    sources: 'Hershfield et al., 2011 (Journal of Marketing Research); Chishima & Wilson, 2021 (Self and Identity).',
  },
  {
    title: 'Best Possible Self writing',
    works: 'Spending about 15 minutes writing about your life going as well as it realistically could, after working hard toward your goals, reliably increases optimism and positive mood, and helps clarify what you actually want.',
    limits: 'Effects are small-to-moderate and short-term unless repeated. Follow it with a concrete next step so it doesn’t become fantasising.',
    tryIt: { label: 'Try the exercise', to: '/journal?new=bestself' },
    sources: 'King, 2001 (Personality and Social Psychology Bulletin); Carrillo et al., 2019 (PLOS ONE).',
  },
  {
    title: 'Making habits stick',
    works: 'In one study habits took a median of about 66 days to feel automatic (range 18–254 days), and missing a single day didn’t derail the process. “Fresh starts” — a Monday, a new month, a birthday — boost motivation to begin, and pairing a habit with something you enjoy (temptation bundling) increases follow-through.',
    limits: 'There’s no magic 21-day rule; timelines vary a lot by person and habit. Start small and expect it to take weeks to months.',
    tryIt: { label: 'Set up a habit', to: '/habits' },
    sources: 'Lally et al., 2010 (European Journal of Social Psychology); Dai, Milkman & Riis, 2014 and Milkman, Minson & Volpp, 2014 (Management Science).',
  },
  {
    title: 'Gratitude & self-compassion',
    works: 'Gratitude practices and self-compassion exercises produce small but real improvements in well-being and reduce self-criticism, anxiety and stress. Treating yourself kindly after setbacks makes people more likely to try again, not less.',
    limits: 'Benefits are modest; forced gratitude when you’re struggling can feel invalidating. It complements, not replaces, support from others or professionals.',
    tryIt: { label: 'Write a gratitude entry', to: '/journal' },
    sources: 'Davis et al., 2016 (Journal of Counseling Psychology); Ferrari et al., 2019 (Mindfulness); Breines & Chen, 2012 (Personality and Social Psychology Bulletin).',
  },
  {
    title: 'Manifestation',
    works: 'The useful parts of “manifesting” — getting clear on what you want, believing you can improve, and noticing opportunities — overlap with goal setting and self-efficacy, which are well supported.',
    limits: 'Thoughts don’t attract outcomes on their own. One study found people who strongly believed in manifesting expected more success but were also more drawn to risky financial choices. Pair intentions with action.',
    tryIt: { label: 'Turn a wish into a plan', to: '/goals/new' },
    sources: 'Dixon et al., 2023 (Personality and Social Psychology Bulletin); Bandura, 1997 (Self-efficacy).',
  },
]

export default function Learn() {
  return (
    <Page title="The science" subtitle="What research actually says about the ideas behind this app — the useful parts and the limits.">
      <Card className="space-y-3">
        <h2 id="identity-research" className="text-2xl">Identity practice and research</h2>
        <p>Future-self scripting and outcome imagery are optional, manifestation-inspired reflection prompts. Thoughts alone cannot guarantee outcomes or control others. The research below concerns specific behavior and planning techniques, with results that vary by person and context.</p>
        <ul className="list-disc space-y-2 pl-5 text-sm">
          <li><a className="identity-link" href="https://doi.org/10.1016/j.jcps.2009.05.008">Oyserman · Identity-based motivation</a> · Identities can guide context-dependent choices.</li>
          <li><a className="identity-link" href="https://doi.org/10.1037/0003-066X.54.7.493">Gollwitzer · Implementation intentions</a> · An if-then plan links a cue with a feasible response.</li>
          <li><a className="identity-link" href="https://doi.org/10.3389/fpsyg.2021.565202">Wang et al. · Mental contrasting and if-then planning</a> · WOOP pairs a wish with a realistic obstacle and plan.</li>
          <li><a className="identity-link" href="https://doi.org/10.1002/ejsp.674">Lally et al. · Habit formation</a> · Repetition in a stable context can help, on timelines that differ widely.</li>
          <li><a className="identity-link" href="https://doi.org/10.1177/0146167299025002010">Pham and Taylor · Process versus outcome imagery</a> · Rehearsal can support planning and is context-dependent.</li>
        </ul>
      </Card>
      <ul className="space-y-4">
        {TOPICS.map((t) => (
          <Card as="li" key={t.title} className="space-y-3">
            <h2 className="text-xl">{t.title}</h2>
            <p><span className="font-semibold">What the evidence supports: </span>{t.works}</p>
            <p><span className="font-semibold">Limits: </span>{t.limits}</p>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link to={t.tryIt.to} className="text-sm font-medium text-accent">{t.tryIt.label} →</Link>
              <p className="text-xs text-muted">Sources: {t.sources}</p>
            </div>
          </Card>
        ))}
      </ul>
      <p className="text-sm text-muted">These are short summaries for general education, not medical or psychological advice.</p>
    </Page>
  )
}
