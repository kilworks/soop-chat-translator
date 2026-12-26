import { beforeEach, describe, expect, it, vi } from 'vitest';

// The filters on the rows SOOP draws: pipeline.filters.test.ts, shared, only knows the sister sites' row.
const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock('~/shared/messages', () => ({ send: sendMock }));

import { TranslationPipeline } from './pipeline';
import { extractMessageText, extractUsername, findAllRows, pickInjectionTarget } from './selectors';
import { arrivalRow, messageRow, soopChat, stickerRow } from './soopFixtures';
import { defaultSettings, type Settings } from '~/shared/settings';

const settings = (over: Partial<Settings>): Settings => ({
  ...defaultSettings(), enabled: true, targetLang: 'fr', pauseWhenHidden: false, ...over,
});
const shown = (row: Element) => (row as HTMLElement).style.display !== 'none';
const rows = () => findAllRows(document);
const asked = () => sendMock.mock.calls.filter((c) => c[0]?.type === 'translate').length;

/** Hands a row to the pipeline as the observer does. */
async function read(p: TranslationPipeline, row: Element): Promise<void> {
  const text = extractMessageText(row);
  if (!text) return void p.onWordlessRow(row, false);
  await p.onDomMessage({
    rowElement: row, injectionTarget: pickInjectionTarget(row), id: 'm', text, channel: 'chan', username: extractUsername(row) ?? '', isBot: false,
  });
}

describe('hiding the messages of blocked users on SOOP', () => {
  const on = settings({ blacklistUsers: ['시청자1', 'viewer_one'], hideBlockedUsers: true });

  beforeEach(() => {
    sendMock.mockReset();
    document.body.innerHTML = soopChat(
      messageRow('오늘 방송 재미있어요', '시청자1') + stickerRow('시청자1') + messageRow('안녕하세요', 'Viewer_One') + messageRow('안녕하세요', '시청자2') + arrivalRow('시청자1'),
    );
  });

  it('hides their messages and their stickers as they come, and nobody else', async () => {
    const p = new TranslationPipeline({ ...on, blacklistUsers: ['시청자1', 'viewer_one', '시청자2'], hideBlockedUsers: false });
    for (const row of rows()) await read(p, row);
    expect(rows().map(shown)).toEqual([true, true, true, true, true]);
    p.dispose();

    const q = new TranslationPipeline(on);
    for (const row of rows().slice(0, 3)) await read(q, row);
    expect(rows().map(shown)).toEqual([false, false, false, true, true]);
    expect(asked()).toBe(0);
    q.dispose();
  });

  it('hides those already on screen when it is turned on, and gives them back when it is turned off', () => {
    const p = new TranslationPipeline({ ...on, hideBlockedUsers: false });
    p.updateSettings(on);
    expect(rows().map(shown)).toEqual([false, false, false, true, true]);
    p.updateSettings({ ...on, hideBlockedUsers: false });
    expect(rows().every(shown)).toBe(true);
    p.dispose();
  });
});

// The Korean keyboard types a full-width at sign: the shared rule that leaves a name alone only knows "@".
describe('a blocked word inside the name a message is for', () => {
  it('leaves the message on screen, whichever at sign was typed', async () => {
    document.body.innerHTML = soopChat(messageRow('@king99 안녕', '시청자1') + messageRow('\uFF20king99 안녕', '시청자2') + messageRow('\uFF20king 안녕', '시청자3'));
    const p = new TranslationPipeline(settings({ blockedKeywords: ['king'] }));
    for (const row of rows()) await read(p, row);
    expect(rows().map(shown)).toEqual([true, true, false]);
    p.dispose();
  });
});
