import { describe, expect, it } from 'vitest';
import { decideComposeAction, motsPourMoteur, remettreEmotes } from './composeLogic';

// SOOP types an emoticon as "/name/": a code the chat draws as a picture, broken once translated.
describe('a SOOP emoticon code in a draft', () => {
  it.each(['/샤방/', '/ㅋㅋ//샤방/', ' /nice/ '])('leaves "%s" alone: there is nothing to translate', (text) => {
    expect(decideComposeAction(text, undefined, undefined, 'ko')).toBe('skip-empty');
  });

  it.each([
    ['hello everyone /nice/', 'hello everyone', '/nice/'],
    ['/샤방/ hello everyone', 'hello everyone', '/샤방/'],
    ['안녕/하트/ 여러분', '안녕 여러분', '/하트/'],
  ])('keeps the code of "%s" from the engine and puts it back', (draft, sent, code) => {
    expect(motsPourMoteur(draft)).toBe(sent);
    expect(remettreEmotes('TRADUIT', draft)).toContain(code);
    expect(remettreEmotes('TRADUIT', draft)).toContain('TRADUIT');
  });

  it.each(['on 12/05/2026 we play', 'win/lose/draw today', 'see https://example.com/abc/def now'])('takes no code out of "%s"', (draft) => {
    expect(motsPourMoteur(draft)).toBe(draft);
  });
});
