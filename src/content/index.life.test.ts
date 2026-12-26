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
let enPause: string[] = [];
let demarrage: Settings['startMode'] = defaultSettings().startMode;
let annoncer: (s: Settings) => void = () => undefined;
let ecoute: (m: { type: string }, from: unknown, reply: (r: unknown) => void) => unknown = () => undefined;
const reglages = (): Settings => ({ ...defaultSettings(), enabled: true, pausedChannels: enPause, startMode: demarrage });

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
  vi.stubGlobal('chrome', {
    runtime: { id: 'kt', onMessage: { addListener: (fn: typeof ecoute) => void (ecoute = fn) }, getURL: (p: string) => p },
  });
  history.replaceState(null, '', chemin);
  document.body.innerHTML = soopChat(rangee('hola amigo que tal', 0));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  recues.length = 0;
  enPause = [];
  demarrage = defaultSettings().startMode;
  sessionStorage.clear();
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

const chat = (v: string): string => `/${v}`;
const aller = (v: string): void => {
  history.replaceState(null, '', chat(v));
  dispatchEvent(new PopStateEvent('popstate'));
};

describe('a live opened while it is paused', () => {
  it('is not read, and gives the lines on screen when it is resumed', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('p');
    const lues = (): string[] => recues.filter((r) => r.startsWith('p:'));
    expect(lues(), 'nothing reads a paused chat').toEqual([]);

    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['p:hola amigo que tal']);
  });
});

describe('a live waiting for a manual start', () => {
  it('translates the lines already on screen once it is started', async () => {
    demarrage = 'manual';
    page(chat('kt_manuel'));
    await injecter('m');
    const lues = (): string[] => recues.filter((r) => r.startsWith('m:'));
    expect(lues(), 'nothing reads a chat that waits').toEqual([]);

    let reponse: unknown;
    ecoute({ type: 'start.set' }, {}, (r) => (reponse = r));
    await attendre(60);
    expect(reponse).toEqual({ waiting: false });
    expect(lues()).toEqual(['m:hola amigo que tal']);
  });
});

describe('going from a live that is on to a paused one', () => {
  it('leaves the paused chat unread until it is resumed', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('q');
    history.replaceState(null, '', chat('kt_pause'));
    recues.length = 0;
    // The new chat's first line comes before the address poll.
    liste().innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
    await attendre(60);
    const lues = (): string[] => recues.filter((x) => x.startsWith('q:'));
    expect(lues()).toEqual([]);

    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['q:buenas noches a todos', 'q:que buena partida']);
  });
});

describe('leaving a paused live for one that is on', () => {
  it('does not take the paused chat, still on screen, for the new one', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('r');
    await attendre(600); // one turn of the address poll
    aller('kt_actif');
    await attendre(60);
    const lues = (): string[] => recues.filter((x) => x.startsWith('r:'));
    expect(lues()).toEqual([]);
    liste().innerHTML = rangee('bonsoir tout le monde', 7);
    await attendre(60);
    expect(lues()).toEqual(['r:bonsoir tout le monde']);
  });

  it('gives the paused chat when the reader comes back and resumes it', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('t');
    await attendre(600);
    for (const v of ['kt_actif', 'kt_pause']) {
      aller(v);
      await attendre(60);
    }
    const lues = (): string[] => recues.filter((x) => x.startsWith('t:'));
    expect(lues()).toEqual([]);
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(lues()).toEqual(['t:hola amigo que tal']);
  });
});

describe('going from a translated live to a paused one that reuses the lines', () => {
  const traduire = (row: Element): void => {
    const t = document.createElement('div');
    t.className = 'kt-translation';
    t.textContent = 'hello friend how are you';
    row.querySelector('.message-text')!.append(t);
  };

  it('takes our translation and our mark off the lines on screen', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('u');
    const row = liste().querySelector('.chatting-list-item')!;
    traduire(row);
    aller('kt_pause');
    // The site writes the paused live's message into the same row.
    row.querySelector('.text-original')!.textContent = 'que buena partida';
    await attendre(60);
    expect(row.querySelector('.kt-translation')).toBeNull();
    expect(row.hasAttribute('data-kt-id')).toBe(false);
  });

  it('takes off an answer that lands after the change', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('v');
    aller('kt_pause');
    const row = liste().querySelector('.chatting-list-item')!;
    traduire(row);
    await attendre(60);
    expect(row.querySelector('.kt-translation')).toBeNull();
  });

  it('gives those lines again when the reader goes back before the site changed them', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('w');
    aller('kt_pause');
    await attendre(600);
    recues.length = 0;
    aller('kt_actif');
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('w:'))).toEqual(['w:hola amigo que tal']);
  });

  it('gives them again too when a late line of the old live was the first sign of the change', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('aa');
    history.replaceState(null, '', chat('kt_pause'));
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 8));
    await attendre(60);
    recues.length = 0;
    aller('kt_actif');
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('aa:'))).toEqual(['aa:hola amigo que tal', 'aa:que buena partida']);
  });

  it('gives the paused live, once resumed, what it wrote into those lines in a hidden tab', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('bb');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    history.replaceState(null, '', chat('kt_pause'));
    liste().querySelector('.text-original')!.textContent = 'que buena partida';
    await attendre(600);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('bb:'))).toEqual(['bb:que buena partida']);
  });
});

describe('a live paused while the page is already on the next one', () => {
  it('does not hold the lines of the next one back', async () => {
    page(chat('kt_pause'));
    await injecter('cc');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    history.replaceState(null, '', chat('kt_actif'));
    liste().innerHTML = rangee('bonsoir tout le monde', 9);
    enPause = ['kt_pause'];
    annoncer(reglages());
    cache.mockReturnValue(false);
    await attendre(600);
    expect(recues.filter((x) => x.startsWith('cc:'))).toContain('cc:bonsoir tout le monde');
  });
});

describe('a setting changed when the page is already on a paused live', () => {
  it('leaves the paused chat unread, and gives its lines once resumed', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('oo');
    history.replaceState(null, '', chat('kt_pause'));
    liste().innerHTML = rangee('buenas noches a todos', 5);
    // Before the observer and the address poll: the redraw is the first to meet the new line.
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    recues.length = 0;
    enPause = [];
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('oo:'))).toEqual(['oo:buenas noches a todos']);
  });

  it('still knows the lines of the live before, on screen, as its own', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('op');
    history.replaceState(null, '', chat('kt_pause'));
    // Unmarked by the redraw before the change of live is seen, they were taken for those of the paused one.
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    recues.length = 0;
    enPause = [];
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('op:'))).toEqual([]);
  });
});

describe('a setting changed before the address poll', () => {
  it.each<[string, string, Partial<Settings>]>([
    ['ou', 'a display setting', { displayStyle: 'inline' }],
    ['ov', 'a blocked word', { blockedKeywords: ['zzz'] }],
  ])('reads each line of the live just opened once (%s, %s)', async (copie, _quoi, over) => {
    page('/kt_actif');
    await injecter(copie);
    recues.length = 0;
    history.replaceState(null, '', '/kt_suite');
    liste().innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
    annoncer({ ...reglages(), ...over });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith(`${copie}:`))).toEqual([`${copie}:buenas noches a todos`, `${copie}:que buena partida`]);
  });

  it('leaves nothing reading a page that has no live', async () => {
    page('/kt_actif');
    await injecter('ow');
    recues.length = 0;
    history.replaceState(null, '', '/');
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(700);
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 6));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ow:'))).toEqual([]);
  });
});

describe('a live paused with its translations on screen', () => {
  it('is still known as itself under the next one when a setting draws the lines again', async () => {
    page(chat('kt_pause'));
    await injecter('dd');
    const t = document.createElement('div');
    t.className = 'kt-translation';
    t.textContent = 'hello friend how are you';
    liste().querySelector('.message-text')!.append(t);
    enPause = ['kt_pause'];
    annoncer(reglages());
    await attendre(20);
    aller('kt_actif');
    recues.length = 0;
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('dd:'))).toEqual([]);
  });
});

describe('a line that reached a paused live just before it was left', () => {
  const quitter = async (copie: string): Promise<string[]> => {
    liste().insertAdjacentHTML('beforeend', rangee('que buena partida', 8));
    await attendre(5);
    aller('kt_actif');
    // The new live's own line, drawn once the address has changed.
    liste().insertAdjacentHTML('beforeend', rangee('bonsoir tout le monde', 9));
    await attendre(60);
    return recues.filter((x) => x.startsWith(`${copie}:`));
  };

  it('is not taken for the new one, however late it came', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('x');
    await attendre(600);
    expect(await quitter('x')).toEqual(['x:bonsoir tout le monde']);
  });

  it('is not taken for the new one either when it came in a hidden tab', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('y');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await attendre(600);
    cache.mockReturnValue(false);
    expect(await quitter('y')).toEqual(['y:bonsoir tout le monde']);
  });

  it('does not hold back a line the new live drew before the address poll saw the change', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('z');
    history.replaceState(null, '', chat('kt_actif'));
    liste().innerHTML = rangee('bonsoir tout le monde', 9);
    await attendre(600);
    expect(recues.filter((x) => x.startsWith('z:'))).toEqual(['z:bonsoir tout le monde']);
  });
});

describe('a live whose tab was hidden when its last lines came', () => {
  it('does not give them to the paused one opened next', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('ee');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    // Every line the live had marked is gone: only the ones nobody read are left.
    liste().innerHTML = rangee('buenas noches a todos', 7);
    await attendre(20);
    aller('kt_pause');
    await attendre(20);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ee:'))).toEqual([]);
  });

  it('reads them once the tab is shown again on the same live', async () => {
    page(chat('kt_actif'));
    await injecter('ff');
    recues.length = 0;
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    document.dispatchEvent(new Event('visibilitychange'));
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await attendre(20);
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ff:'))).toContain('ff:buenas noches a todos');
  });
});

describe('a row that held a line of a paused live', () => {
  it('is read when the new live writes the same words in it later', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_pause'));
    await injecter('gg');
    aller('kt_actif');
    await attendre(60);
    const mots = liste().querySelector('.text-original')!;
    for (const texte of ['que buena partida', 'hola amigo que tal']) {
      mots.textContent = texte;
      await attendre(20);
    }
    expect(recues.filter((x) => x.startsWith('gg:'))).toEqual(['gg:que buena partida', 'gg:hola amigo que tal']);
  });
});

describe('a paused live drawn into the rows one at a time', () => {
  it('gives its first line once resumed, though the old chat was still around it', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    liste().insertAdjacentHTML('beforeend', rangee('buenas noches a todos', 7));
    await injecter('ll');
    history.replaceState(null, '', chat('kt_pause'));
    liste().querySelector('.text-original')!.textContent = 'que buena partida';
    await attendre(20);
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('ll:'))).toEqual(['ll:que buena partida']);
  });

  it('gives it too when the row that takes it held only an emote', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    liste().insertAdjacentHTML('afterbegin', rangee('', 7));
    await injecter('lm');
    history.replaceState(null, '', chat('kt_pause'));
    liste().querySelector('.text-original')!.textContent = 'que buena partida';
    await attendre(20);
    recues.length = 0;
    enPause = [];
    annoncer(reglages());
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('lm:'))).toContain('lm:que buena partida');
  });

  it('gives all of them when the old chat stays in the page as a hidden copy', async () => {
    enPause = ['kt_pause'];
    page(chat('kt_actif'));
    await injecter('ln');
    await attendre(600); // the list on screen is checked twice a second at most
    (Element.prototype as { checkVisibility?: () => boolean }).checkVisibility = function (this: Element) {
      return !this.closest('[hidden]');
    };
    try {
      const vieille = liste();
      const neuve = vieille.cloneNode() as Element;
      vieille.setAttribute('hidden', '');
      vieille.after(neuve);
      history.replaceState(null, '', chat('kt_pause'));
      neuve.innerHTML = rangee('buenas noches a todos', 5) + rangee('que buena partida', 6);
      await attendre(700);
      recues.length = 0;
      enPause = [];
      annoncer(reglages());
      await attendre(60);
      expect(recues.filter((x) => x.startsWith('ln:'))).toEqual(['ln:buenas noches a todos', 'ln:que buena partida']);
    } finally {
      delete (Element.prototype as { checkVisibility?: () => boolean }).checkVisibility;
    }
  });
});

describe('a tab hidden between the change of address and the poll', () => {
  it('still knows the lines of the live before as its own', async () => {
    page(chat('kt_actif'));
    await injecter('mm');
    const cache = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
    history.replaceState(null, '', chat('kt_actif2'));
    document.dispatchEvent(new Event('visibilitychange'));
    await attendre(600);
    aller('kt_actif');
    cache.mockReturnValue(false);
    document.dispatchEvent(new Event('visibilitychange'));
    recues.length = 0;
    annoncer({ ...reglages(), displayStyle: 'inline' });
    await attendre(60);
    expect(recues.filter((x) => x.startsWith('mm:'))).toContain('mm:hola amigo que tal');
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
