import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { messageRow, soopChat } from './soopFixtures';

/** The bar's play button with the general switch off (popup or options): playing has to translate. */
let current: Settings;
let apply: (next: Settings) => void = () => undefined;
vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(current),
  patchSettings: (patch: Partial<Settings>) => {
    current = { ...current, ...patch };
    apply(structuredClone(current));
    return Promise.resolve(current);
  },
  watchSettings: (cb: (next: Settings) => void) => {
    apply = cb;
    return () => undefined;
  },
}));
vi.mock('./usage', () => ({ countUsage: () => undefined, setUsageEnabled: () => undefined }));

const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function boot(startMode: Settings['startMode']): Promise<void> {
  current = { ...defaultSettings(), enabled: false, startMode, targetLang: 'fr', engineMode: 'cloud-first', minTextLength: 1 };
  history.replaceState(null, '', '/aaa');
  document.body.innerHTML = soopChat(messageRow('hola a todos mis amigos', 'ana'));
  await import('./index');
  await wait(80);
}

describe('the play button while the general switch is off', () => {
  beforeEach(() => {
    vi.resetModules();
    sessionStorage.clear();
    vi.stubGlobal('chrome', {
      runtime: {
        id: 'kt',
        onMessage: { addListener: () => undefined },
        getURL: (p: string) => p,
        sendMessage: (m: { type: string }, reply?: (r: unknown) => void) => {
          const r = m.type === 'translate'
            ? { type: 'translate.result', payload: { ok: true, result: { translatedText: 'bonjour les amis', detectedLang: 'es', provider: 'google' } } }
            : undefined;
          reply?.(r);
          return Promise.resolve(r);
        },
      },
    });
  });

  afterEach(async () => {
    vi.unstubAllGlobals();
    // Let the route poll see the copy is gone before the environment is torn down.
    await wait(600);
  });

  it.each(['auto', 'manual'] as const)('translates the chat (%s start)', async (mode) => {
    await boot(mode);
    document.querySelector<HTMLButtonElement>('#kt-floating-bar .kt-float-power')!.click();
    await wait(120);
    expect(current.enabled).toBe(true);
    expect(document.querySelector<HTMLElement>('#kt-floating-bar')!.dataset.enabled).toBe('true');
    expect(document.body.textContent).toContain('bonjour les amis');
  });
});
