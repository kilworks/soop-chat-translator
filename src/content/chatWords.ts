import { linksIn } from '~/shared/links';
import { HANDLE_SOURCE } from './handle';

/** A nickname as handle.ts reads it, or a single letter. Not the "@" of an address. */
const MENTION = new RegExp(`(?<![\\p{L}\\p{M}\\p{N}_.])[@\uFF20](?:${HANDLE_SOURCE}|[\\p{L}\\p{M}\\p{N}_]+)`, 'gu');

/** "@bob-مرحبا": behind a Latin name, a sign then a letter of these scripts starts the sentence. */
const SENTENCE_AFTER = /(?<=^.[\p{sc=Latin}\p{N}_].*)[.·-](?=[\p{sc=Arabic}\p{sc=Hebrew}]).*$/u;

/** A letter of Hebrew, Arabic or Persian. */
const RTL_LETTER = /[\p{Script=Arabic}\p{Script=Hebrew}]/u;

/** As in bidi.ts: a right to left sentence that opens on a Latin name or an address, which `dir="auto"` follows. `words` holds no mention. */
function opensAgainstItsWords(words: string): boolean {
  const first = /\p{L}/u.exec(words)?.[0] ?? '';
  for (const link of linksIn(words).reverse()) words = words.slice(0, link.index) + ' ' + words.slice(link.index + link[0].length);
  const letters = words.match(/\p{L}[\p{L}\p{M}]*/gu) ?? [];
  const rtl = letters.filter((w) => RTL_LETTER.test(w)).length;
  return rtl > 0 && rtl * 2 >= letters.length && !RTL_LETTER.test(first);
}

/**
 * `setChatWords` of bidi.ts for SOOP, whose nicknames may hold a "-", a "." or a "·". The shared one
 * reads a name of Kick or Twitch: of "@moon-light" it set "@moon" apart, and the "l" of "-light" turned
 * the whole Arabic sentence left to right. As there, each name goes in a `<bdi>`, which `dir="auto"`
 * skips, and the text itself does not change. `lang` is the language of the words, as there.
 */
export function setChatWords(el: HTMLElement, text: string, lang?: string): void {
  el.dir = 'auto';
  if (lang) el.lang = lang;
  else el.removeAttribute('lang');
  el.textContent = '';
  const links = linksIn(text).map((l) => [l.index, l.index + l[0].length] as const);
  let from = 0;
  let words = '';
  for (const m of text.matchAll(MENTION)) {
    const typed = m[0].replace(SENTENCE_AFTER, '');
    const end = m.index + typed.length;
    // An address stays in one piece. "@moon.com" alone is read as one too, its at sign included: that is a name.
    if (links.some(([a, b]) => a !== m.index && m.index < b && end > a)) continue;
    if (m.index > from) el.append(text.slice(from, m.index));
    words += text.slice(from, m.index) + ' ';
    const name = document.createElement('bdi');
    name.textContent = typed;
    el.append(name);
    from = end;
  }
  if (from < text.length) el.append(text.slice(from));
  if (opensAgainstItsWords(words + text.slice(from))) el.dir = 'rtl';
}
