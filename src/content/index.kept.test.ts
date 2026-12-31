import { afterEach, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { arrivalRow, giftRow, messageRow, roomMessage, soopChat, whisperRow } from './soopFixtures';

/** Translation turned off: nobody watches the rows any more, so a recycled one would show another author's deleted line. */
let apply: (next: Settings) => void = () => undefined;
const on = { ...defaultSettings(), enabled: true, keepDeleted: true };
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(on),
  patchSettings: () => Promise.resolve(on),
  watchSettings: (cb: (next: Settings) => void) => {
    apply = cb;
    return () => undefined;
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

afterEach(() => {
  vi.unstubAllGlobals();
});

it('takes the kept lines away when translation is turned off', async () => {
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', '/viewer01/290000001');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept">hola</div></div>';
  await import('./index');
  await wait(50);
  apply({ ...on, targetLang: 'de' });
  expect(document.querySelector('.kt-kept')).not.toBeNull();
  apply({ ...on, enabled: false });
  expect(document.querySelector('.kt-kept')).toBeNull();
  // Let the route poll see the copy is gone before the environment is torn down.
  vi.unstubAllGlobals();
  await wait(600);
});

it('writes the label of a kept line and the preview of a message again in the interface language just chosen', async () => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
        reply?.(m.type === 'i18n.chat' ? { type: 'i18n.chat', payload: { keptDeleted: 'Supprimé' } } : undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/viewer01/290000001');
  document.body.innerHTML =
    '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span><span class="kt-kept-text">hola</span></div></div>';
  await import('./index');
  await wait(50);
  const { mountComposePreview } = await import('./composeUi');
  mountComposePreview(document.body.appendChild(document.createElement('textarea')), 'de', { onInsert: () => undefined });
  apply({ ...on, uiLang: 'fr' });
  await wait(20);
  expect(document.querySelector('.kt-compose')?.getAttribute('lang')).toBe('fr');
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Supprimé');
  expect(document.querySelector('.kt-kept-text')?.textContent).toBe('hola');
  apply({ ...on, uiLang: 'en' });
  await wait(20);
  expect(document.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
  vi.unstubAllGlobals();
  await wait(600);
});

it('drops the words of a language left before they came', async () => {
  vi.resetModules();
  const replies = new Map<string, (words: string) => void>();
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string; locale?: string }, reply?: (r: unknown) => void) => {
        if (m.type === 'i18n.chat') replies.set(m.locale!, (keptDeleted) => reply?.({ type: 'i18n.chat', payload: { keptDeleted } }));
        else reply?.(undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  history.replaceState(null, '', '/viewer01/290000001');
  document.body.innerHTML = '<div id="chat"><div class="kt-kept"><span class="kt-kept-mark">Deleted</span></div></div>';
  await import('./index');
  await wait(50);
  const mark = () => {
    const el = document.querySelector<HTMLElement>('.kt-kept-mark')!;
    return [el.lang, el.textContent];
  };
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'en' });
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['en', 'Deleted']);
  apply({ ...on, uiLang: 'fr' });
  apply({ ...on, uiLang: 'de' });
  replies.get('de')!('Gelöscht');
  replies.get('fr')!('Supprimé');
  await wait(20);
  expect(mark()).toEqual(['de', 'Gelöscht']);
  vi.unstubAllGlobals();
  await wait(600);
});

const row = (user: string, text: string): string => messageRow(text, user);
const chat = (...rows: string[]): string => soopChat(rows.join(''));
const rowsOf = (): HTMLElement[] => [...document.querySelectorAll<HTMLElement>('div.chatting-list-item[user-type]')];
const open = async (html: string, path = '/viewer01/290000001'): Promise<void> => {
  vi.resetModules();
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p, sendMessage: () => Promise.resolve(undefined) },
  });
  history.replaceState(null, '', path);
  document.body.innerHTML = html;
  await import('./index');
  await wait(50);
};
const words = (): (string | null)[] =>
  [...document.querySelectorAll<HTMLElement>('.kt-kept')].filter((b) => !b.closest('[style*="none"]')).map((b) => b.querySelector('.kt-kept-text')!.textContent);

it('keeps a line under one that was on screen before the option was turned on, through a change of style', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'hola amigos'), row('eve', 'tres')));
  apply({ ...on, keepDeleted: false });
  apply(on);
  await wait(20);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  apply({ ...on, displayStyle: 'inline' });
  await wait(20);
  expect(words()).toEqual(['hola amigos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('still shows a line kept under one that a blocked word hides afterwards', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[2]!.remove();
  await wait(20);
  expect(words()).toEqual(['tres']);
  apply({ ...on, blockedKeywords: ['dos'] });
  expect(rowsOf()[1]!.style.display).toBe('none');
  expect(words()).toEqual(['tres']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing for a line the site draws again right after the old one', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  const old = rowsOf()[1]!;
  old.insertAdjacentHTML('afterend', row('bob', 'dos'));
  old.remove();
  await wait(20);
  expect(words()).toEqual([]);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps the newest line, deleted at the bottom', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  vi.unstubAllGlobals();
  await wait(600);
});

/** The next live, reached with no reload: the address changes first, the poll or a first line sees it. */
const goTo = (path: string): void => history.replaceState(null, '', path);
const list = (): Element => document.querySelector('#chat_area')!;

it('takes the kept lines away on another live, and keeps none of the live just left', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  goTo('/viewer02/290000002');
  await wait(700);
  expect(document.querySelector('.kt-kept')).toBeNull();
  // The site takes the old lines off after the address changed: they were not deleted by anyone.
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  // Read again for another reason, they stay the lines of the live before.
  apply({ ...on, displayStyle: 'inline' });
  await wait(20);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps a line of the next live, the first one included', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos')));
  goTo('/viewer02/290000002');
  list().insertAdjacentHTML('beforeend', row('eve', 'tres'));
  await wait(20);
  list().insertAdjacentHTML('beforeend', row('leo', 'cuatro'));
  await wait(20);
  rowsOf()[2]!.remove();
  await wait(20);
  expect(words()).toEqual(['tres']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing of a live left while it was paused', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  const paused = { ...on, pausedChannels: ['viewer01'] };
  apply(paused);
  goTo('/viewer02/290000002');
  await wait(700);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it('keeps nothing of the lines of a paused live, read once the next one is on', async () => {
  await open(chat(row('ana', 'uno')));
  apply({ ...on, pausedChannels: ['viewer01'] });
  list().insertAdjacentHTML('beforeend', row('bob', 'dos') + row('eve', 'tres'));
  await wait(20);
  goTo('/viewer02/290000002');
  await wait(700);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  // The next live's own lines are kept, even right under one of the live before.
  list().insertAdjacentHTML('beforeend', row('leo', 'cuatro') + row('mia', 'cinco'));
  await wait(20);
  rowsOf()[2]!.remove();
  await wait(20);
  expect(words()).toEqual(['cuatro']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('does not bring back a line hidden for its author or for a word', async () => {
  const strict = { ...on, blacklistUsers: ['bob'], hideBlockedUsers: true, blockedKeywords: ['tres'] };
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  apply(strict);
  await wait(20);
  rowsOf()[2]!.remove();
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it('hides a kept line whose author or word is blocked afterwards', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[2]!.remove();
  rowsOf()[1]!.remove();
  await wait(20);
  const shown = (): string[] =>
    [...document.querySelectorAll<HTMLElement>('.kt-kept')].filter((b) => b.style.display !== 'none').map((b) => b.querySelector('.kt-kept-text')!.textContent);
  expect(shown()).toEqual(['dos', 'tres']);
  apply({ ...on, blacklistUsers: ['bob'], hideBlockedUsers: true });
  expect(shown()).toEqual(['tres']);
  apply({ ...on, blockedKeywords: ['tres'] });
  expect(shown()).toEqual(['dos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('takes every kept line away when the option is turned off', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  apply({ ...on, keepDeleted: false });
  expect(document.querySelector('.kt-kept')).toBeNull();
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it.each([
  ['a gift', giftRow('zoe'), ['dos']],
  ['an arrival', arrivalRow('zoe'), ['dos']],
  ['a notice', roomMessage('notice'), []],
  ['a whisper', whisperRow('notice', 'zoe'), []],
])('says what the README says of a line right after %s', async (_what, before, kept) => {
  await open(chat(row('ana', 'uno'), before, row('bob', 'dos'), row('eve', 'tres')));
  rowsOf().find((r) => r.textContent.includes('dos'))!.remove();
  await wait(20);
  expect(words()).toEqual(kept);
  vi.unstubAllGlobals();
  await wait(600);
});

it('takes the kept lines away on the next broadcast of the same streamer', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(words()).toEqual(['dos']);
  goTo('/viewer01/290000002');
  await wait(700);
  expect(document.querySelector('.kt-kept')).toBeNull();
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it('stays as it was when the address only gains the broadcast number', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres')), '/viewer01');
  rowsOf()[1]!.remove();
  await wait(20);
  goTo('/viewer01/290000001');
  await wait(700);
  expect(words()).toEqual(['dos']);
  vi.unstubAllGlobals();
  await wait(600);
});

it('shows the name as the chat did, and still hides it once blocked', async () => {
  await open(chat(row('ana', 'uno'), row('Blue-Moon', 'dos'), row('eve', 'tres')));
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept-user')?.textContent).toBe('Blue-Moon');
  apply({ ...on, blacklistUsers: ['blue-moon'], hideBlockedUsers: true });
  expect(document.querySelector<HTMLElement>('.kt-kept')?.style.display).toBe('none');
  vi.unstubAllGlobals();
  await wait(600);
});

it('does not bring a blocked word back when its line lost its words first', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos'), row('eve', 'tres'), row('leo', 'cuatro')));
  apply({ ...on, blockedKeywords: ['dos'] });
  await wait(20);
  expect(rowsOf()[1]!.style.display).toBe('none');
  rowsOf()[1]!.querySelector('.text-original')!.remove();
  await wait(20);
  rowsOf()[1]!.remove();
  await wait(20);
  expect(document.querySelector('.kt-kept')).toBeNull();
  vi.unstubAllGlobals();
  await wait(600);
});

it('writes the lines again once the words of the new interface language are here', async () => {
  await open(chat(row('ana', 'uno'), row('bob', 'dos')));
  let answer: () => void = () => undefined;
  vi.stubGlobal('chrome', {
    runtime: {
      id: 'kt',
      onMessage: { addListener: () => undefined },
      getURL: (p: string) => p,
      sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
        if (m.type === 'i18n.chat') answer = () => reply?.({ type: 'i18n.chat', payload: {} });
        else reply?.(undefined);
        return Promise.resolve(undefined);
      },
    },
  });
  apply({ ...on, uiLang: 'fr' });
  await wait(20);
  for (const el of rowsOf()) el.setAttribute('data-kt-id', 'drawn in the old words');
  await wait(20);
  expect(rowsOf().map((el) => el.getAttribute('data-kt-id'))).toEqual(['drawn in the old words', 'drawn in the old words']);
  answer();
  await wait(20);
  expect(rowsOf().map((el) => el.getAttribute('data-kt-id'))).not.toContain('drawn in the old words');
  vi.unstubAllGlobals();
  await wait(600);
});
