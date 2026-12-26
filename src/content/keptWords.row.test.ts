import { afterEach, describe, expect, it } from 'vitest';
import { KeptWords } from './keptWords';
import { extractMessageText, extractUsername, findAllRows } from './selectors';
import { messageRow, soopChat } from './soopFixtures';

const mount = (text: string, nick: string): Element => {
  document.body.innerHTML = soopChat(messageRow(text, nick));
  return findAllRows(document)[0]!;
};

afterEach(() => {
  document.body.innerHTML = '';
});

describe('a name read from a real chat row', () => {
  it('is kept when typed with its capitals, though the row gives it in small letters', () => {
    const k = new KeptWords();
    for (const [name, body] of [['BobTheBuilder', '안녕하세요'], ['3rd', 'hi'], ['100k', 'yo']] as const) {
      k.noteAuthor('chat', extractUsername(mount(body, name))!);
    }
    const line = extractMessageText(mount('BobTheBuilder님 the 3rd time, 100k views', 'ana'));
    expect(k.keep('chat', line, []).links).toEqual(['BobTheBuilder']);
  });
});
