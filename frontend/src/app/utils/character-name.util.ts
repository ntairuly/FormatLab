export const CHARACTER_NAME_HINTS = [
  'Male Protagonist',
  'Female Protagonist',
  'The Wanderer',
  'The Scholar',
  'The Outcast',
  'The Guardian',
  'The Rebel',
  'The Heir',
  'The Mentor',
  'The Trickster',
  'Elena Voss',
  'Marcus Hale',
  'Aria North',
  'Jonah Reed',
  'Mira Solano',
  'Victor Ash',
  'Clara Finch',
  'Rook Sterling',
  'Isla Mercer',
  'The Silent Captain',
];

export function filterNameHints(query: string, hints: string[] = CHARACTER_NAME_HINTS): string[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return [];
  }
  return hints.filter((hint) => hint.toLowerCase().includes(normalized)).slice(0, 8);
}
