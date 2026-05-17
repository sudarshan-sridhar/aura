// Capability feature data — mirrors design/aura-screen-features.jsx FEATURES.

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
    desc: 'Open conversation. Frankie reasons, then acts.',
    icon: 'sparkle',
    starter: 'Hey Frankie, what is on the bench right now?',
    body1: 'Frankie sees the bench, names what is there, and waits for your call. No menu, no script, no setup time.',
    body2: 'Designed for the 80 percent of shop work that does not fit a fixed program. You talk like you would to a third-year apprentice.',
    metric: '8 sec',
    metricUnit: 'avg. response',
    metricLabel: 'Time from spoken request to first movement on the Sage Manufacturing pilot bench.',
    metricSource: 'Sage Manufacturing · Saginaw MI · Mar 2026 pilot · 142 sessions',
  },
  {
    id: 'toolship',
    title: 'Toolship',
    desc: 'Hand the operator the right tool, on call.',
    icon: 'tool',
    starter: 'Hand me the M6 hex key.',
    body1: 'Frankie keeps a map of the tool board and hands the right tool over the bench so the operator never breaks gaze with the work.',
    body2: 'Calibrated handoff height of 1.05 m. Releases on a 200-gram pull, so the operator decides when to take it.',
    metric: '34 min',
    metricUnit: 'saved per shift',
    metricLabel: 'Operators stopped walking to the tool board for the top 12 hand tools.',
    metricSource: 'Sage Manufacturing pilot · week 1 · 3 operators',
  },
  {
    id: 'defect',
    title: 'Defect',
    desc: 'Inspect parts, flag what does not pass.',
    icon: 'cube',
    starter: 'Inspect this batch and flag defective castings.',
    body1: 'Frankie watches the bench, segments the parts, and reasons about which casting fails spec. You confirm by voice or by tapping the result.',
    body2: 'Designed for short Tier 3 runs: 12 to 200 parts. No cloud round-trip required after the initial sync.',
    metric: '18%',
    metricUnit: 'fewer escapes',
    metricLabel: 'Sage Manufacturing pilot: 18 percent fewer escapes in week one of first-article inspection.',
    metricSource: 'Sage Manufacturing · Saginaw MI · Mar 2026 · 1,840 parts inspected',
  },
];

export function getFeature(id: FeatureId): FeatureMeta {
  const f = FEATURES.find((x) => x.id === id);
  if (!f) throw new Error(`unknown feature id ${id}`);
  return f;
}
