export const order = [
  1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 5, 16, 19, 17, 18,
] as const;
/** Stable scene IDs, independent of skipped scenes. */
export function chapter(id: number): number {
  if (id === 18) return 6;
  if (id >= 16) return 5;
  if (id >= 11 || id === 5) return 4;
  if (id >= 7) return 3;
  return id === 1 ? 1 : 2;
}
export const arrangement = (id: number) => (id === 8 ? 0 : chapter(id));
