import { LINK_RE } from '~/shared/links';
import { HANDLE_SOURCE } from './handle';

/**
 * The signs that 1190 public nicknames of streamers held before a letter (2026-12-26). None held a "!" or
 * a "?" there: those end the name, and the words typed right after them stay in the report.
 */
const SIGN = '[\\p{S}\\p{Cf}.・·\\-:#＃*()\\[\\]]';
const LETTER = '[\\p{L}\\p{M}\\p{N}_]';
// The chat's rule asks for two letters at least before a sign: "@별♥하늘" starts with one.
const NICKNAME = new RegExp(`(?<![\\w.+-])[@\uFF20]${SIGN}*(?:${HANDLE_SOURCE}|${LETTER}+)(?:${SIGN}+${LETTER}+)*`, 'gu');
const LETTERS_ONLY = new RegExp(`^.${LETTER}+$`, 'u');

/**
 * A line for a public post, its nicknames with a sign in them written "@user". The report form (report.ts) is
 * shared with Kick and Twitch and reads a name as theirs, letters, digits and `_`: of "@moon-light" it left
 * "-light". It takes out the other names itself, and knows them again in the words the reader types.
 */
export function withoutNicknames(text: string): string {
  const links = [...text.matchAll(LINK_RE)].map((l) => [l.index, l.index + l[0].length] as const);
  return text.replace(NICKNAME, (name: string, at: number) =>
    LETTERS_ONLY.test(name) || links.some(([start, end]) => at < end && at + name.length > start) ? name : '@user',
  );
}
