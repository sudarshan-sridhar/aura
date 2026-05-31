// Symbion capability feature data. Three headline demo capabilities the two
// robots and the dual-LLM brain show off.

export type FeatureId = 'free' | 'toolship' | 'defect';

export interface FeatureMeta {
  id: FeatureId;
  title: string;
  desc: string;
  icon: 'sparkle' | 'tool' | 'cube';
  starter: string;
  body1: string;
  body2: string;
  metric: string;
  metricUnit: string;
  metricLabel: string;
  metricSource: string;
}

export const FEATURES: FeatureMeta[] = [
  {
    id: 'free',
    title: 'Free Mode',
    desc: 'Open conversation. The brain reasons, then acts.',
    icon: 'sparkle',
    starter: 'What do you see right now?',
    body1: 'Symbion sees the scene through Noma, names what is there, and waits for your call. No menu, no script, no setup time.',
    body2: 'Talk to the fleet like you would to a teammate. The dual-LLM brain picks the right robot and turns intent into motion.',
    metric: '2',
    metricUnit: 'robots, one brain',
    metricLabel: 'Claude and Gemini share one orchestrator that routes each request to Noma or Nyxie.',
    metricSource: 'Symbion · QuackHacks demo build',
  },
  {
    id: 'toolship',
    title: 'Search and Rescue',
    desc: 'Find the target and bring it back.',
    icon: 'tool',
    starter: 'Find the duck and rescue it.',
    body1: 'Nyxie scouts tight spaces on its hexapod gait while Noma rolls in to grip and retrieve. The brain coordinates the handoff between them.',
    body2: 'Vision locates the target, the brain plans the approach, and the arm closes the loop with a calibrated pickup.',
    metric: '2',
    metricUnit: 'coordinated robots',
    metricLabel: 'Scout and retrieve run as one plan: Nyxie finds it, Noma fetches it.',
    metricSource: 'Symbion · QuackHacks demo build',
  },
  {
    id: 'defect',
    title: 'Sign Reading',
    desc: 'Read a sign, reason about it, respond.',
    icon: 'cube',
    starter: 'Read that sign and tell me what to do.',
    body1: 'Noma points its camera at a sign, the brain reads and interprets it, then speaks the result aloud through the orchestrator voice.',
    body2: 'Compete mode runs the same prompt through Claude and Gemini side by side so you can watch two models reason at once.',
    metric: '2',
    metricUnit: 'LLMs compared live',
    metricLabel: 'Compete mode shows Claude and Gemini answering the same scene in parallel.',
    metricSource: 'Symbion · QuackHacks demo build',
  },
];

export function getFeature(id: FeatureId): FeatureMeta {
  const f = FEATURES.find((x) => x.id === id);
  if (!f) throw new Error(`unknown feature id ${id}`);
  return f;
}
