import { describe, expect, it } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import type { TranslationResult } from '~/shared/types';
import { setChatWords } from './chatWords';
import { inject } from './injector';

/** The names set apart in the translation drawn under a message. */
function drawn(text: string): { names: string[]; text: string } {
  const target = document.createElement('div');
  const result: TranslationResult = { messageId: 'm', translatedText: text, detectedLang: 'ko', provider: 'google', cached: false };
  inject(target, result, { ...defaultSettings(), targetLang: 'ar' });
  const words = target.querySelector('[dir=auto]')!;
  return { names: Array.from(words.querySelectorAll('bdi'), (b) => b.textContent ?? ''), text: words.textContent ?? '' };
}

// Cut at its first sign, the rest of the nickname was the first Latin letter of the sentence, and turned it left to right.
describe('a SOOP nickname in an Arabic, Hebrew or Persian translation', () => {
  it.each([
    ['@moon-light مرحبا بك', ['@moon-light']],
    ['@moon.light مرحبا بك', ['@moon.light']],
    ['@moon·light שלום', ['@moon·light']],
    ['@별빛-moon שלום', ['@별빛-moon']],
    ['\uFF20moon-light مرحبا', ['\uFF20moon-light']],
    ['@moon.com مرحبا بك', ['@moon.com']],
    ['مرحبا @moon-light، كيف حالك (@a.b-c)', ['@moon-light', '@a.b-c']],
  ])('is set apart whole: %s', (text, names) => {
    expect(drawn(text)).toEqual({ names, text });
  });

  it('still ends where the sentence goes on', () => {
    expect(drawn('@moon-light. مرحبا').names).toEqual(['@moon-light']);
    expect(drawn('@moon... مرحبا').names).toEqual(['@moon']);
    expect(drawn('ראה ו-@viewer_23 @a').names).toEqual(['@viewer_23', '@a']);
  });

  it('leaves the word typed against it to the sentence', () => {
    expect(drawn('@bob-مرحبا كيف حالك').names).toEqual(['@bob']);
    expect(drawn('@moon-light.שלום לכולם').names).toEqual(['@moon-light']);
    expect(drawn('@علی-رضا سلام').names).toEqual(['@علی-رضا']);
  });

  it('leaves an address in one piece', () => {
    for (const text of ['mail me: some-one@my-site.com', 'شاهد https://example.com/@moon-light/live الآن', 'مرحبا @my-site.com/drop']) {
      expect(drawn(text)).toEqual({ names: [], text });
    }
  });
});

// The cases of bidi.test.ts, for the module SOOP draws its translations with.
describe('a right to left sentence that opens on a Latin name or an address', () => {
  const dir = (text: string): string => {
    const el = document.createElement('span');
    setChatWords(el, text);
    expect(el.textContent).toBe(text);
    return el.dir;
  };

  it.each([
    'Valorant لعبة رائعة!',
    'GG يا شباب',
    'Kappa این خیلی خوب بود.',
    'Fortnite משחק ממש טוב!',
    '@moon-light GTA ممتعة',
    'https://example.com/a شاهد هذا الآن!',
    '@moon.light x.com/abc שלום לכולם',
  ])('reads right to left: "%s"', (text) => expect(dir(text)).toBe('rtl'));

  it.each(['the word سلام means peace', '@مرحبا hello there', '@moon-light مرحبا بك', 'Valorant is great', 'Valorant plays very good عربي لعبة', ''])(
    'leaves the direction to the words: "%s"',
    (text) => expect(dir(text)).toBe('auto'),
  );

  it('says the language of the words, and takes it back without one', () => {
    const el = document.createElement('span');
    setChatWords(el, 'bonjour', 'fr');
    expect(el.lang).toBe('fr');
    setChatWords(el, 'bonjour');
    expect(el.hasAttribute('lang')).toBe(false);
  });
});
