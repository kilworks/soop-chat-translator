import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings } from '~/shared/settings';
import { soopChat, messageRow } from './soopFixtures';

/**
 * Two channel changes in quick succession: the broadcast language of the channel
 * left behind must not land on the new one when its answer comes last.
 */
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve({ ...defaultSettings(), enabled: true }),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: () => () => undefined,
}));
const answers = new Map<string, (lang: string) => void>();
vi.mock('./soopRoom', () => ({
  channelLanguage: (slug: string) => new Promise<string>((ok) => answers.set(slug, ok)),
}));
const applied: [string, string | undefined][] = [];
const delivered: [string, string][] = [];
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    setChannelLang(slug: string, lang: string | undefined): void {
      applied.push([slug, lang]);
    }
    dispose(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(m: { channel: string; text: string }): Promise<void> {
      delivered.push([m.channel, m.text]);
      return Promise.resolve();
    }
  },
}));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('channel change before the previous channel language arrived', () => {
  it('drops the late answer', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/aaa');
    document.body.innerHTML = '<div id="channel-chatroom"><div class="no-scrollbar"></div></div>';
    vi.resetModules();
    await import('./index');
    await wait(50);
    history.replaceState(null, '', '/bbb');
    dispatchEvent(new PopStateEvent('popstate'));
    answers.get('bbb')!('de');
    answers.get('aaa')!('ja');
    await wait(0);
    expect(applied).toEqual([['bbb', 'de']]);
    // Let the route poll see the copy is gone before the environment is torn down.
    vi.unstubAllGlobals();
    await wait(600);
  });
});

// Review Focus 3: moving to another room without a page load, its chat replacing the first.
describe('a move to another SOOP room', () => {
  it('translates the first line of the new room, under the new room', async () => {
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/streamer01/100000001');
    document.body.innerHTML = soopChat(messageRow('첫 번째 방송의 채팅 내용입니다', '시청자1'));
    vi.resetModules();
    await import('./index');
    await wait(50);
    history.pushState(null, '', '/222222222222');
    document.body.innerHTML = soopChat(messageRow('두 번째 방송의 첫 채팅입니다', '시청자2'));
    await wait(1500);
    expect(delivered).toContainEqual(['222222222222', '두 번째 방송의 첫 채팅입니다']);
    vi.unstubAllGlobals();
    await wait(600);
  });

  // The new list already holds rows when the route is noticed: the first of them resets the
  // observer from inside its own attach, and the pair of that inner attach must not be orphaned.
  it('leaves one observer on the list after four moves', async () => {
    const live = new Map<MutationObserver, Node[]>();
    class Counting extends MutationObserver {
      override observe(node: Node, options?: MutationObserverInit): void {
        live.set(this, [...(live.get(this) ?? []), node]);
        super.observe(node, options);
      }
      override disconnect(): void {
        live.delete(this);
        super.disconnect();
      }
    }
    const watching = (match: (n: Node) => boolean) => [...live.values()].filter((nodes) => nodes.some(match)).length;
    const onList = () => watching((n) => n instanceof Element && n.matches('#chat_area'));
    const onBody = () => watching((n) => n === document.body);
    vi.stubGlobal('MutationObserver', Counting);
    vi.stubGlobal('chrome', {
      runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p },
    });
    history.replaceState(null, '', '/3000');
    document.body.innerHTML = soopChat(messageRow('첫 번째 방송의 채팅 내용입니다', '시청자1'));
    vi.resetModules();
    await import('./index');
    await wait(50);
    const bodyAtStart = onBody();
    expect(onList()).toBe(1);
    for (let i = 1; i <= 4; i++) {
      history.pushState(null, '', `/${3000 + i}`);
      document.body.innerHTML = soopChat(messageRow(`${i}번째 방송의 첫 채팅 내용입니다`, '시청자2'));
      await wait(600);
    }
    expect([onList(), onBody()]).toEqual([1, bodyAtStart]);
    vi.unstubAllGlobals();
    await wait(600);
  });
});
