export interface NeuralWordBoundary {
  text: string;
  offsetMs: number;
  durationMs: number;
}

export interface MappedWordBoundary {
  offsetMs: number;
  durationMs: number;
  charStart: number;
  charEnd: number;
  text: string;
}

const PRESERVED_ACRONYMS = new Set<string>([
  'AI', 'AM', 'API', 'ASAP', 'ATM', 'AU', 'BBQ', 'BMW', 'BYOK', 'CD', 'CEO', 'CFO',
  'CNN', 'CPU', 'CSS', 'CTO', 'CV', 'DIY', 'DNA', 'DVD', 'EU', 'FAQ', 'FBI', 'FPS',
  'GDP', 'GIF', 'GPS', 'GPU', 'HIV', 'HR', 'HTML', 'HTTP', 'HTTPS', 'ICU', 'ID',
  'IELTS', 'IMF', 'IPO', 'IQ', 'IRS', 'IT', 'JPG', 'JSON', 'KTX', 'LED', 'LTE',
  'MBA', 'MP3', 'MRI', 'NASA', 'NATO', 'NBA', 'NFL', 'NGO', 'OECD', 'OK', 'OS',
  'PC', 'PDF', 'PHD', 'PIN', 'PM', 'PNG', 'PR', 'QA', 'QR', 'RAM', 'RNA', 'ROI',
  'SEO', 'SIM', 'SMS', 'SNS', 'SQL', 'SUV', 'TOEFL', 'TOEIC', 'TV', 'UFO', 'UI',
  'UK', 'UN', 'UNESCO', 'UNICEF', 'URL', 'US', 'USA', 'USB', 'UX', 'VIP', 'VR',
  'WHO', 'WIFI', 'WWW', 'XML', 'ZIP',
]);

const ABBREVIATION_EXPANSIONS: Array<[RegExp, string]> = [
  [/\be\.g\.\s*/gi, 'for example, '],
  [/\bi\.e\.\s*/gi, 'that is, '],
  [/\betc\.(?=\s|$|[,;)\]])/gi, 'etcetera'],
  [/\bvs\.\s*/gi, 'versus '],
  [/\bvs\b/gi, 'versus'],
  [/\bapprox\.\s*/gi, 'approximately '],
  [/\bdept\.\s*/gi, 'department '],
  [/\bsb\b/g, 'somebody'],
  [/\bsth\b/g, 'something'],
];

const GRAMMAR_TAG_REGEX =
  /\s*[\(\[]\s*(?:n\.|v\.|vt\.|vi\.|adj\.|adv\.|prep\.|conj\.|pron\.|int\.|interj\.|pl\.|sing\.|abbr\.|formal|informal|slang|idiom|phrase|literary|archaic|fig\.|figurative|countable|uncountable|transitive|intransitive|uk|us|british|american|noun|verb|adjective|adverb|preposition|conjunction|pronoun|plural|singular)(?:\s*,\s*(?:n\.|v\.|adj\.|adv\.|prep\.|conj\.|pron\.|formal|informal|uk|us))*\s*[\)\]]\s*/gi;

/**
 * Normalizes English text for clearer, more natural Neural/OS TTS pronunciation.
 * Preserves normal contractions, punctuation pauses, and known acronyms while
 * stripping dictionary annotations, blanks, Markdown markup, and accidental ALL-CAPS spelling.
 */
export function cleanEnglishForSpeech(rawText: string): string {
  if (!rawText) return '';
  let text = String(rawText);

  // Normalize smart/typographic punctuation
  text = text
    .replace(/[\u2018\u2019\u2032]/g, "'")
    .replace(/[\u201C\u201D\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, ', ')
    .replace(/\u2026/g, '...');

  // Strip Markdown formatting markers
  text = text
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s+/gm, '');

  // Remove grammar tags like (n.), (v.), [formal], [UK]
  text = text.replace(GRAMMAR_TAG_REGEX, ' ');

  // Remove parenthetical Korean annotations inside English prompts e.g. "apple (사과)"
  text = text.replace(/\s*[\(\[][^()\[\]]*[\u3131-\u318E\uAC00-\uD7A3][^()\[\]]*[\)\]]\s*/g, ' ');

  // Replace fill-in-the-blank tokens with a natural short pause
  text = text
    .replace(/\[\s*\?\s*\]/g, ', ')
    .replace(/_{2,}/g, ', ');

  // Clean placeholder tildes and stray leading/trailing symbols
  text = text.replace(/~+(?=[A-Za-z])/g, '').replace(/(?<=[A-Za-z])~+/g, '');

  // Handle common slash alternatives naturally
  text = text
    .replace(/\bhe\/she\b/gi, 'he or she')
    .replace(/\bshe\/he\b/gi, 'she or he')
    .replace(/\bhim\/her\b/gi, 'him or her')
    .replace(/\bhis\/her\b/gi, 'his or her')
    .replace(/\band\/or\b/gi, 'and or')
    .replace(/\ba\/an\b/gi, 'a, an')
    .replace(/\b([A-Za-z]{2,})\/([A-Za-z]{2,})\b/g, '$1, $2');

  // Expand written abbreviations for smoother reading
  for (const [pattern, replacement] of ABBREVIATION_EXPANSIONS) {
    text = text.replace(pattern, replacement);
  }

  // Convert standalone ALL-CAPS regular words (e.g. "APPLE", "BEAUTIFUL") to lowercase
  // so TTS pronounces them as words instead of spelling letters, while preserving acronyms.
  text = text.replace(/\b([A-Z]{2,})\b/g, (word) => {
    if (PRESERVED_ACRONYMS.has(word)) return word;
    if (word.length <= 3) return word;
    return word.toLowerCase();
  });

  // Remove stray surrounding quote/bracket noise while keeping apostrophes inside words
  text = text
    .replace(/["<>]/g, ' ')
    .replace(/(^|\s)'+|'+(\s|$)/g, '$1$2')
    .replace(/\s*,\s*(?:,\s*)+/g, ', ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  // Remove leading orphan punctuation
  text = text.replace(/^[,;:\-–—\s]+/, '').trim();

  return text;
}

/**
 * Splits long English text into natural TTS chunks under `maxChars`,
 * preferring sentence boundaries (. ! ?), then clause boundaries (; : ,), then spaces.
 * Prevents long paragraphs from falling back to lower-quality OS SpeechSynthesis.
 */
export function splitEnglishTextForNeuralTts(rawText: string, maxChars: number = 340): string[] {
  const cleaned = cleanEnglishForSpeech(rawText);
  if (!cleaned) return [];
  const safeMax = Math.max(40, Math.min(370, Math.floor(maxChars)));
  if (cleaned.length <= safeMax) return [cleaned];

  const chunks: string[] = [];
  let remaining = cleaned;

  while (remaining.length > safeMax) {
    const windowStr = remaining.slice(0, safeMax + 1);
    let splitAt = -1;

    // 1. Prefer end of sentence (. ! ?)
    for (let i = safeMax; i >= Math.floor(safeMax * 0.45); i--) {
      const ch = windowStr[i - 1];
      const next = windowStr[i];
      if ((ch === '.' || ch === '!' || ch === '?') && (!next || next === ' ')) {
        splitAt = i;
        break;
      }
    }

    // 2. Fallback to clause punctuation (; : ,)
    if (splitAt === -1) {
      for (let i = safeMax; i >= Math.floor(safeMax * 0.45); i--) {
        const ch = windowStr[i - 1];
        const next = windowStr[i];
        if ((ch === ';' || ch === ':' || ch === ',') && (!next || next === ' ')) {
          splitAt = i;
          break;
        }
      }
    }

    // 3. Fallback to last whitespace boundary
    if (splitAt === -1) {
      const spaceIdx = windowStr.lastIndexOf(' ', safeMax);
      if (spaceIdx > 0) {
        splitAt = spaceIdx;
      } else {
        splitAt = safeMax;
      }
    }

    const head = remaining.slice(0, splitAt).trim();
    if (head) chunks.push(head);
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

/**
 * Aligns exact millisecond WordBoundary timestamps from Neural TTS onto character offsets
 * inside the displayed English text (supporting contractions, punctuation, and chunk offsets).
 */
export function mapNeuralBoundariesToTokens(
  displayText: string,
  boundaries: readonly NeuralWordBoundary[],
  baseCharOffset: number = 0
): MappedWordBoundary[] {
  if (!displayText || !Array.isArray(boundaries) || boundaries.length === 0) {
    return [];
  }

  const normalizeToken = (s: string) =>
    s
      .toLowerCase()
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[^a-z0-9']/g, '');

  const displayWords: Array<{ start: number; end: number; norm: string }> = [];
  const wordRegex = /\S+/g;
  let match: RegExpExecArray | null;
  while ((match = wordRegex.exec(displayText)) !== null) {
    displayWords.push({
      start: match.index + baseCharOffset,
      end: match.index + match[0].length + baseCharOffset,
      norm: normalizeToken(match[0]),
    });
  }
  if (displayWords.length === 0) return [];

  const mapped: MappedWordBoundary[] = [];
  let cursor = 0;

  for (const b of boundaries) {
    if (!b || typeof b.text !== 'string' || !Number.isFinite(b.offsetMs)) continue;
    const bNorm = normalizeToken(b.text);
    if (!bNorm) continue;

    let matchedIdx = -1;
    // Search forward in a bounded window first so repeated words ("the ... the") stay monotonic
    const searchLimit = Math.min(displayWords.length, cursor + 8);
    for (let i = cursor; i < searchLimit; i++) {
      const wNorm = displayWords[i].norm;
      if (!wNorm) continue;
      if (wNorm === bNorm || wNorm.includes(bNorm) || bNorm.includes(wNorm)) {
        matchedIdx = i;
        break;
      }
    }

    if (matchedIdx !== -1) {
      const w = displayWords[matchedIdx];
      mapped.push({
        offsetMs: Math.max(0, b.offsetMs),
        durationMs: Math.max(0, Number.isFinite(b.durationMs) ? b.durationMs : 0),
        charStart: w.start,
        charEnd: w.end,
        text: b.text,
      });
      // Advance only when we're not matching a sub-token inside a hyphenated/compound display token
      if (displayWords[matchedIdx].norm === bNorm || bNorm.length >= displayWords[matchedIdx].norm.length) {
        cursor = matchedIdx + 1;
      } else {
        cursor = matchedIdx;
      }
    }
  }

  return mapped;
}

/**
 * Picks the currently spoken mapped word boundary for a given audio playback time (ms).
 */
export function findMappedBoundaryAtTimeMs(
  mapped: readonly MappedWordBoundary[],
  currentTimeMs: number
): MappedWordBoundary | null {
  if (!mapped.length || !Number.isFinite(currentTimeMs)) return null;
  let active: MappedWordBoundary | null = null;
  for (const entry of mapped) {
    if (entry.offsetMs <= currentTimeMs + 35) {
      active = entry;
    } else {
      break;
    }
  }
  return active || mapped[0];
}

/**
 * Checks whether an English utterance is a single short vocabulary word.
 */
export function isSingleEnglishWord(text: string): boolean {
  const trimmed = cleanEnglishForSpeech(text);
  if (!trimmed) return false;
  return !/\s/.test(trimmed) && trimmed.length <= 24;
}

/**
 * Keeps Neural TTS prosody pitch within a natural, artifact-free range for clear reading.
 * Extreme pitch shifts on neural voices can cause metallic distortion during English study.
 */
export function clampNaturalNeuralPitch(pitch: number): number {
  if (!Number.isFinite(pitch)) return 1.0;
  return Math.round(Math.max(0.85, Math.min(1.15, pitch)) * 20) / 20;
}
