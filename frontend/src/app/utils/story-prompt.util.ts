export interface StorySeed {
  setting: string;
  protagonist: string;
  inciting_incident: string;
}

export function generateStoryPrompt(
  seeds: StorySeed[],
  randomSeed: boolean,
  carbonCount: number
): string {
  if (!seeds.length) {
    return '';
  }
  const index = randomSeed ? Math.floor(Math.random() * seeds.length) : carbonCount % seeds.length;
  const seed = seeds[index];
  return (
    `In ${seed.setting}, ${seed.protagonist} must confront ` +
    `${seed.inciting_incident} before the story can move forward.`
  );
}

export const TEMPLATE_MARKDOWN: Record<string, string> = {
  scene: `### Scene Structure
- Hook:
- Rising Action:
- Climax:
- Resolution:
`,
  dialogue: `### Dialogue Flow
- Opening beat:
- Tension shift:
- Subtext:
- Closing line:
`,
  chapter: `### Chapter Arc Structure
- Hook:
- Climax:
- Cliffhanger:
`,
};

export const LAYOUT_PRESETS: { id: string; label: string; icon: string }[] = [
  { id: 'classic', label: 'Classic', icon: '📝' },
  { id: 'focus', label: 'Focus', icon: '👤' },
  { id: 'map', label: 'Map', icon: '🗺️' },
  { id: 'dialogue', label: 'Dialogue', icon: '💬' },
  { id: 'outline', label: 'Outline', icon: '📋' },
  { id: 'spark', label: 'Spark', icon: '✨' },
];
