import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));

import { ChatObserver } from './observer';
import { TranslationPipeline } from './pipeline';
import { defaultSettings, type Settings } from '~/shared/settings';
import { arrivalRow, emoji, giftRow, messageRow, roomMessage, soopChat, stickerRow, whisperRow } from './soopFixtures';

/**
 * The chat as the content script runs it on SOOP: the real observer hands rows to the real
 * pipeline, which writes into the real row; only the service worker is a stand-in, answering
 * `EN:<text>` for every line.
 */
const flush = () => new Promise((ok) => setTimeout(ok, 30));
const translateCalls = () => sendMock.mock.calls.filter((c) => c[0]?.type === 'translate');
// The block also holds the re-translate button and the provider tag: read the translation alone.
const translations = () =>
  [...document.querySelectorAll('.kt-translation')].map((e) => {
    const copy = e.cloneNode(true) as Element;
    copy.querySelectorAll('.kt-retry, .kt-provider, .kt-src-flag').forEach((x) => x.remove());
    return copy.textContent?.trim();
  });

let observer: ChatObserver | undefined;

function run(over: Partial<Settings> = {}): void {
  const pipeline = new TranslationPipeline({ ...defaultSettings(), enabled: true, targetLang: 'en', pauseWhenHidden: false, ...over });
  observer = new ChatObserver((m) => {
    void pipeline.onDomMessage({ ...m, channel: 'streamer01', username: m.usernameGuess ?? '', isBot: false });
  });
  observer.start();
}

const rowsHolder = (): Element => document.querySelector('#chat_area')!;

beforeEach(() => {
  sendMock.mockReset();
  sendMock.mockImplementation((msg: { type: string; payload?: { text?: string } }) =>
    Promise.resolve({
      type: 'translate.result',
      payload: { ok: true, result: { translatedText: `EN:${msg.payload?.text ?? ''}`, detectedLang: 'ko', provider: 'google' } },
    }),
  );
});

afterEach(() => {
  observer?.stop();
  observer = undefined;
  document.body.innerHTML = '';
});

// SOOP was not seen rewriting a row; the engine is held to it all the same.
describe('a translated row whose text is replaced where it stands', () => {
  it('carries exactly one translation, the one of its new text', async () => {
    document.body.innerHTML = soopChat(messageRow('오늘 방송 정말 재미있네요', '시청자1'));
    run();
    await flush();
    expect(translations()).toEqual(['EN:오늘 방송 정말 재미있네요']);
    document.querySelector('.text-original')!.textContent = '노래하는 목소리가 너무 좋아요';
    await flush();
    expect(translations()).toEqual(['EN:노래하는 목소리가 너무 좋아요']);
  });

  const A = '오늘 방송 정말 재미있네요';
  const B = '노래하는 목소리가 너무 좋아요';
  const body = (): Element => document.querySelector('.text-original')!;
  const start = async (): Promise<void> => {
    document.body.innerHTML = soopChat(messageRow(A, '시청자1'));
    run();
    await flush();
    expect(translations()).toEqual([`EN:${A}`]);
  };

  it.each(['666', 'ㅋㅋㅋㅋ'])('loses the old translation when the new text is left alone: %s', async (next) => {
    await start();
    body().textContent = next;
    await flush();
    expect(translations()).toEqual([]);
  });

  it('loses the old translation when only an emoji is left', async () => {
    await start();
    body().innerHTML = emoji();
    await flush();
    expect(translations()).toEqual([]);
  });

  it('loses the reason the previous line was left alone', async () => {
    await start();
    body().textContent = '666';
    await flush();
    const block = document.querySelector('.message-text')!;
    expect(block.hasAttribute('title')).toBe(true);
    body().innerHTML = emoji();
    await flush();
    expect(block.hasAttribute('title')).toBe(false);
  });

  it('shows again when the blocked line it held gives way to an emoticon', async () => {
    document.body.innerHTML = soopChat(messageRow(A, '시청자1'));
    run({ blockedKeywords: ['방송'] });
    await flush();
    const row = document.querySelector<HTMLElement>('div.chatting-list-item')!;
    expect(row.style.display).toBe('none');
    body().innerHTML = emoji();
    await flush();
    expect(row.style.display).toBe('');
  });

  it('is translated again when it comes back to a text it already held', async () => {
    await start();
    body().textContent = B;
    await flush();
    body().textContent = A;
    await flush();
    expect(translations()).toEqual([`EN:${A}`]);
  });

  // React writes a lone text child through nodeValue: no node is added or removed.
  it('follows a text node rewritten in place', async () => {
    await start();
    body().firstChild!.nodeValue = B;
    await flush();
    expect(translations()).toEqual([`EN:${B}`]);
  });

  it('does not read the row again when the text of our own translation changes', async () => {
    await start();
    const read = vi.spyOn(document.querySelector('div.chatting-list-item')!, 'querySelectorAll');
    document.querySelector('.kt-translation [dir]')!.firstChild!.nodeValue = 'x';
    await flush();
    expect(read).not.toHaveBeenCalled();
  });
});

describe('lines that are not a viewer speaking in the chat', () => {
  it('never reach the translator: gifts, arrivals, stickers, notices and private messages', async () => {
    document.body.innerHTML = soopChat(messageRow('여러분 좋은 저녁이에요 반가워요', '시청자1'));
    run();
    await flush();
    const before = translateCalls().length;
    for (let i = 0; i < 25; i++) {
      for (const line of [giftRow(), arrivalRow(), stickerRow(), roomMessage('방송 규칙을 지켜 주세요'), whisperRow('이건 우리끼리 비밀이에요')])
        rowsHolder().insertAdjacentHTML('beforeend', line);
    }
    await flush();
    expect(translateCalls().length - before).toBe(0);
  });
});

describe('the same line from five viewers', () => {
  it('is asked once and shown under all five', async () => {
    document.body.innerHTML = soopChat(messageRow('여러분 좋은 저녁이에요 반가워요', '시청자1'));
    run();
    await flush();
    const before = translateCalls().length;
    for (let i = 0; i < 5; i++) {
      rowsHolder().insertAdjacentHTML('beforeend', messageRow('이 게임 저도 해본 적 있어요', `팬${i}`));
      await flush();
    }
    expect(translateCalls().length - before).toBe(1);
    expect(translations().filter((t) => t === 'EN:이 게임 저도 해본 적 있어요')).toHaveLength(5);
  });
});
