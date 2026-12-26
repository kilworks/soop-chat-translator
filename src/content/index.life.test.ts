import { afterEach, describe, expect, it, vi } from 'vitest';
import { defaultSettings, type Settings } from '~/shared/settings';
import { pickInjectionTarget } from './selectors';
import { soopChat, messageRow } from './soopFixtures';

/**
 * What the content script does with a tab nobody is looking at, a copy that was
 * replaced, and a page with no chat on it. Same harness as index.relais.test.ts.
 */

const recues: string[] = [];
let nom = '';
let annoncer: (s: Settings) => void = () => undefined;
const reglages = (): Settings => ({ ...defaultSettings(), enabled: true });

vi.mock('~/shared/settingsClient', () => ({
  fetchSettings: () => Promise.resolve(reglages()),
  patchSettings: () => Promise.resolve(defaultSettings()),
  watchSettings: (cb: (s: Settings) => void) => {
    annoncer = cb;
    return () => undefined;
  },
}));
vi.mock('./pipeline', () => ({
  TranslationPipeline: class {
    private readonly copie = nom;
    setChannelLang(): void {}
    updateSettings(): void {}
    resetLangBlocked(): void {}
    reapplyBlocked(): void {}
    onWordlessRow(): void {}
    dispose(): void {}
    recentDecisions(): unknown[] {
      return [];
    }
    onDomMessage(m: { text: string }): Promise<void> {
      recues.push(`${this.copie}:${m.text}`);
      return Promise.resolve();
    }
  },
}));

const rangee = (texte: string, i: number): string => messageRow(texte, `pseudo${i}`);
const liste = (): Element => document.querySelector('#chat_area')!;
const attendre = (ms: number) => new Promise((ok) => setTimeout(ok, ms));

async function injecter(copie: string): Promise<void> {
  nom = copie;
  vi.resetModules();
  await import('./index');
  await attendre(50);
}

function page(chemin: string): void {
  vi.stubGlobal('chrome', { runtime: { id: 'kt', onMessage: { addListener: () => undefined }, getURL: (p: string) => p } });
  history.replaceState(null, '', chemin);
  document.body.innerHTML = soopChat(rangee('hola amigo que tal', 0));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  recues.length = 0;
  history.replaceState(null, '', '/');
});

describe('a tab that is hidden and paused', () => {
  it('stops reading the chat, and takes in what came meanwhile when it is shown again', async () => {
    page('/kt_cache');
    await injecter('a');
    recues.length = 0;
    const masque = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    liste().insertAdjacentHTML('beforeend', rangee('une ligne pendant que l onglet dort', 1));
    await attendre(60);
    expect(recues, 'the observer is disconnected while hidden').toEqual([]);

    masque.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(60);
    expect(recues.filter((r) => r.includes('une ligne pendant que l onglet dort')), 'read once, not by the reset then by the retry').toHaveLength(1);
  });

  it('comes back on the newest line when a translation landed under it meanwhile', async () => {
    let resized: () => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resized = cb;
        }
        observe(): void {}
        disconnect(): void {
          resized = () => {};
        }
      },
    );
    page('/kt_bas');
    let height = 1000;
    let top = 500;
    Object.defineProperties(liste(), {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => 500 },
      scrollTop: { get: () => top, set: (v: number) => (top = Math.min(v, height - 500)) },
    });
    await injecter('bas');
    const masque = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    height = 1100; // asked before the tab was hidden, drawn after
    masque.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    resized();
    expect(top).toBe(600);
  });
});

describe('a copy that was replaced', () => {
  it('takes its document listeners with it', async () => {
    page('/kt_vie');
    const signaux: AbortSignal[] = [];
    const add = document.addEventListener.bind(document);
    vi.spyOn(document, 'addEventListener').mockImplementation(((type: string, fn: EventListener, opt?: AddEventListenerOptions) => {
      if (type === 'visibilitychange' && opt?.signal) signaux.push(opt.signal);
      return add(type, fn, opt);
    }) as typeof document.addEventListener);
    await injecter('premiere');
    await injecter('seconde');
    // The first copy notices it was replaced on its next mutation.
    liste().insertAdjacentHTML('beforeend', rangee('encore une ligne', 2));
    await attendre(80);
    expect(signaux).toHaveLength(2);
    expect(signaux[0]!.aborted).toBe(true);
    expect(signaux[1]!.aborted).toBe(false);
  });
});

describe('a page with no chat', () => {
  it('does not start the bar search loop on the home page', async () => {
    page('/');
    document.body.innerHTML = '<main>home</main>';
    const attentes = vi.spyOn(globalThis, 'setTimeout');
    await injecter('accueil');
    expect(attentes.mock.calls.filter((c) => c[1] === 400)).toEqual([]);
  });

  it('does not put the 58 KB stylesheet in a page with no chat, and does on a channel', async () => {
    document.getElementById('kt-inject-style')?.remove();
    page('/');
    document.body.innerHTML = '<main>home</main>';
    await injecter('accueil');
    expect(document.querySelector('style#kt-inject-style')).toBeNull();
    page('/kt_style');
    await injecter('chaine');
    expect(document.querySelector('style#kt-inject-style')).not.toBeNull();
  });
});

describe('a word taken off the blocked list', () => {
  it('gives the lines it hid to be translated, not only to be seen', async () => {
    const mots = (blockedKeywords: string[]): void => annoncer({ ...reglages(), pauseWhenHidden: false, blockedKeywords });
    page('/chaine');
    await injecter('a');
    mots(['hola']);
    await attendre(20);
    recues.length = 0;
    mots(['autre']);
    mots([]);
    await attendre(20);
    expect(recues).toEqual(['a:hola amigo que tal', 'a:hola amigo que tal']);
    // A line that has its answer is not asked again.
    recues.length = 0;
    pickInjectionTarget(document.querySelector('[data-kt-id]')!).setAttribute('title', 'why');
    mots(['autre']);
    await attendre(20);
    expect(recues).toEqual([]);
  });
});
