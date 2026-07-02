export const DEFAULT_CHARACTER_PHOTO = 'assets/character-create-placeholder.png';

export function resolveCharacterPhoto(photoUrl: string | undefined, mediaBase: string): string {
  const raw = photoUrl?.trim();
  if (!raw) {
    return DEFAULT_CHARACTER_PHOTO;
  }
  if (raw.startsWith('http') || raw.startsWith('data:') || raw.startsWith('assets/')) {
    return raw;
  }
  if (raw.startsWith('/')) {
    return `${mediaBase}${raw}`;
  }
  return raw;
}
