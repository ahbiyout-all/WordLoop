/**
 * Case-insensitive, null-safe search matcher for vocab words, Korean meanings, and example sentences.
 * Ensures mixed-language meanings (e.g. "AI", "IT", "SNS") match lowercase user queries cleanly.
 */
export function matchesVocabSearchQuery(
  rawQuery: string | null | undefined,
  fields: Array<string | null | undefined>
): boolean {
  const q = (rawQuery || '').toLowerCase().trim();
  if (!q) return true;
  return fields.some((field) => (field || '').toLowerCase().includes(q));
}
