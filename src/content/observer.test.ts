import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatObserver } from './observer';
import { KeptLines } from './kept';
import { soopChat, messageRow, stickerRow } from './soopFixtures';

/** The list holding rows: the one the observer binds. */
const boundList = (): Element =>
  [...document.querySelectorAll('#chat_area')].find((l) => l.querySelector('div.chatting-list-item'))!;

interface Recorded {
  disconnected: boolean;
  target: unknown;
  targets: unknown[];
  options: unknown[];
  cb?: MutationCallback;
}

const created: Recorded[] = [];

class RecordingObserver {
  private rec: Recorded = { disconnected: false, target: undefined, targets: [], options: [] };
  // The callback used to be dropped on the floor, which meant no test could
  // deliver a mutation and the whole mutation-handling branch was unreachable
  // from here. A recycled row bug lived in it.
  constructor(cb: MutationCallback) {
    this.rec.cb = cb;
    created.push(this.rec);
  }
  observe(target: unknown, options?: unknown): void {
    // The first node observed stays the target: a list observer also watches rows.
    if (this.rec.target === undefined) this.rec.target = target;
    this.rec.targets.push(target);
    this.rec.options.push(options);
  }
  disconnect(): void {
    this.rec.disconnected = true;
  }
  takeRecords(): unknown[] {
    return [];
  }
}

beforeEach(() => {
  created.length = 0;
  vi.stubGlobal('MutationObserver', RecordingObserver);
  // An empty list first, as a chat column that has not received a line yet, then the list
  // holding the message: only the one with rows is bound.
  document.body.innerHTML = soopChat('') + soopChat(messageRow('hola amigos', 'bob'));
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
});

describe('a row whose contents change in place', () => {
  // A virtual list can fill a row node with another message where it stands. The row is then the mutation TARGET and never an added
  // node, so collecting candidates from added nodes alone walks straight past it.
  it('is delivered again', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    seen.length = 0;

    const liste = boundList();
    const row = liste.querySelector('div.chatting-list-item')!;
    const body = row.querySelector('.text-original')!;
    body.textContent = 'otro mensaje distinto';

    const rec = created.find((r) => r.target === liste);
    expect(rec?.cb).toBeTypeOf('function');
    rec!.cb!(
      [{ type: 'childList', target: body, addedNodes: [...body.childNodes] } as unknown as MutationRecord],
      {} as MutationObserver,
    );

    expect(seen).toContain('otro mensaje distinto');
    obs.stop();
  });
});

describe('a new line', () => {
  it('is delivered when SOOP appends it under its index wrapper', () => {
    document.body.innerHTML = soopChat(messageRow('premier'));
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    const liste = boundList();
    const holder = document.createElement('div');
    holder.innerHTML = messageRow('deuxieme', 'ana');
    const added = holder.firstElementChild!;
    liste.appendChild(added);
    created.find((r) => r.target === liste)!.cb!(
      [{ type: 'childList', target: liste, addedNodes: [added], removedNodes: [] } as unknown as MutationRecord],
      {} as MutationObserver,
    );
    obs.stop();
    expect(seen).toEqual(['premier', 'deuxieme']);
  });
});

// The virtual list unmounts rows that scroll away and mounts them again in new nodes: the
// line drawn again must get its translation back, not be skipped as already seen.
describe('a line drawn again in a new node', () => {
  it('is delivered again', () => {
    document.body.innerHTML = soopChat(messageRow('hola', 'ana'));
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    const liste = boundList();
    const holder = document.createElement('div');
    holder.innerHTML = messageRow('hola', 'ana');
    const again = holder.firstElementChild!;
    const old = liste.querySelector('div.chatting-list-item')!;
    old.parentElement!.replaceChild(again, old);
    created.find((r) => r.target === liste)!.cb!(
      [{ type: 'childList', target: liste, addedNodes: [again], removedNodes: [old] } as unknown as MutationRecord],
      {} as MutationObserver,
    );
    obs.stop();
    expect(seen).toEqual(['hola', 'hola']);
  });
});

describe('ChatObserver lifecycle', () => {
  it('observes once attached', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    expect(created.length).toBeGreaterThan(0);
    obs.stop();
  });

  // The failure this guards against is silent and total: binding to a container
  // that matches the selector but holds no messages means nothing is ever
  // translated, with no error anywhere.
  it('delivers the messages already on screen when it attaches', () => {
    const seen: string[] = [];
    const obs = new ChatObserver((m) => seen.push(m.text));
    obs.start();
    obs.stop();
    expect(seen).toEqual(['hola amigos']);
  });

  // Anything left observing document.body with subtree:true keeps running for the
  // life of the page and fires on every mutation anywhere in it.
  it('disconnects everything it started when stopped', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.stop();

    expect(created.length).toBeGreaterThan(0);
    expect(created.filter((o) => !o.disconnected)).toEqual([]);
  });

  // reset() + start() runs on every channel switch, so anything not cleaned up
  // here accumulates one more observer per navigation.
  it('does not accumulate observers across channel switches', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    for (let i = 0; i < 5; i++) {
      obs.reset();
      obs.start();
    }
    const live = created.filter((o) => !o.disconnected);
    obs.stop();

    // At most the two an attached observer legitimately holds.
    expect(live.length).toBeLessThanOrEqual(2);
  });
});

describe('a reader scrolled up in the list', () => {
  it('is not taken back to the end when the rows are read again', () => {
    let resized: () => void = () => {};
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resized = cb;
        }
        observe(): void {}
        disconnect(): void {}
      },
    );
    const list = boundList() as HTMLElement;
    let height = 1000;
    let top = 200;
    Object.defineProperties(list, {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => 500 },
      scrollTop: { get: () => Math.min(top, height - 500), set: (v: number) => (top = Math.min(v, height - 500)) },
    });
    const obs = new ChatObserver(() => {});
    obs.start();

    // A language change: the translations go, the list is short enough to end where the reader is.
    height = 660;
    obs.reset();
    height = 1000;
    resized();
    obs.stop();

    expect(list.scrollTop).toBe(200);
  });
});

describe('a reader on the newest message', () => {
  it('stays there when a translation lands while the tab is hidden', () => {
    let resized: () => void = () => {};
    let live = 0;
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resized = cb;
          live++;
        }
        observe(): void {}
        disconnect(): void {
          live--;
          resized = () => {};
        }
      },
    );
    const list = boundList() as HTMLElement;
    let height = 1000;
    let top = 500;
    Object.defineProperties(list, {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => 500 },
      scrollTop: { get: () => top, set: (v: number) => (top = Math.min(v, height - 500)) },
    });
    const obs = new ChatObserver(() => {});
    obs.start();
    obs.pause();
    height = 1100;
    obs.start();
    resized();
    expect(live).toBe(1);
    expect(list.scrollTop).toBe(600);

    obs.stop();
    expect(live).toBe(0);
  });

  it('stays there when every line was replaced while the tab was hidden', () => {
    let resized: () => void = () => {};
    const watched = new Set<Element>();
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(cb: () => void) {
          resized = cb;
        }
        observe(el: Element): void {
          watched.add(el);
        }
        unobserve(el: Element): void {
          watched.delete(el);
        }
        disconnect(): void {}
      },
    );
    const list = boundList() as HTMLElement;
    let height = 1200;
    let top = 700;
    Object.defineProperties(list, {
      scrollHeight: { get: () => height },
      clientHeight: { get: () => 500 },
      scrollTop: { get: () => top, set: (v: number) => (top = Math.min(v, height - 500)) },
    });
    const obs = new ChatObserver(() => {});
    obs.start();
    obs.pause();
    // Hidden: the translated lines leave, new ones come, and the site takes its list back to the end.
    list.innerHTML = messageRow('buenas tardes', 'ana');
    height = 660;
    list.scrollTop = height;
    obs.start();
    // Shown: translations already known land at once, then the browser tells the old scroll, then the sizes.
    height = 1200;
    list.dispatchEvent(new Event('scroll'));
    resized();
    expect(list.scrollTop).toBe(700);
    // The lines that left are let go, the new one is watched.
    expect([...watched].every((el) => el === list || el.parentNode === list)).toBe(true);
    expect(watched.has(list.firstElementChild!)).toBe(true);
    obs.stop();
  });
});

describe('waiting for the list', () => {
  const LISTE = soopChat(messageRow('hola amigos', 'bob'));
  const vivants = () => created.filter((o) => o.target && !o.disconnected);

  beforeEach(() => {
    vi.useFakeTimers();
    // A channel switch: the list is there, its rows are not yet (findChatContainer binds only a list with rows).
    document.body.innerHTML = soopChat('');
  });
  afterEach(() => vi.useRealTimers());

  // The route poll and the container guard both call reset(). Each reset used
  // to start its own poll without stopping the pending one, and every chain
  // ended in attach(): the later attach overwrote the fields of the earlier one
  // and left its two observers connected for the life of the page.
  it('attaches once however many resets arrive meanwhile', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.reset();
    obs.reset();
    document.body.innerHTML = LISTE;
    vi.advanceTimersByTime(2000);
    expect(vivants()).toHaveLength(2);
    obs.stop();
  });

  it('attaches nothing once stopped, even with an older poll pending', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    obs.reset();
    obs.stop();
    document.body.innerHTML = LISTE;
    vi.advanceTimersByTime(2000);
    expect(vivants()).toHaveLength(0);
  });
});

// P07: the list observer took every class change in the subtree, and a fast chat changes
// classes on hover, focus and animation all the time.
describe('class changes', () => {
  it('are watched on the row only, not across the list', () => {
    document.body.innerHTML = soopChat(messageRow('palabras', 'bob'));
    const obs = new ChatObserver(() => undefined);
    obs.start();
    const liste = boundList();
    const rec = created.find((r) => r.target === liste)!;
    expect(rec.options[0]).toEqual({ childList: true, characterData: true, subtree: true });
    const row = liste.querySelector('div.chatting-list-item')!;
    expect(rec.targets).toEqual([liste, row]);
    expect(rec.options.slice(1).every((o) => (o as { subtree?: boolean }).subtree !== true)).toBe(true);
    obs.stop();
  });
});

// P13: with no rows the attach poll scanned the document twice a second for the life of the tab.
describe('the wait for a chat with no rows', () => {
  afterEach(() => vi.useRealTimers());

  it('backs off, and does not scan at all while the tab is hidden', async () => {
    vi.useFakeTimers();
    document.body.innerHTML = '';
    const delays: number[] = [];
    const real = globalThis.setTimeout;
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number) => {
      delays.push(ms ?? 0);
      return real(fn, ms);
    }) as typeof setTimeout);
    const obs = new ChatObserver(() => undefined);
    obs.start();
    await vi.advanceTimersByTimeAsync(5 * 60_000);
    obs.stop();
    expect(delays[0]).toBe(500);
    expect(delays).toContain(1000);
    expect(delays).toContain(5000);
    // Two minutes of 500 ms polls would have been 600 scans in five minutes.
    expect(delays.length).toBeLessThan(120);

    delays.length = 0;
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    const scan = vi.spyOn(document, 'querySelectorAll');
    const hiddenObs = new ChatObserver(() => undefined);
    hiddenObs.start();
    await vi.advanceTimersByTimeAsync(10_000);
    hiddenObs.stop();
    expect(scan).not.toHaveBeenCalled();
    Reflect.deleteProperty(document, 'hidden');
  });

  // R-05: a chat opened in a background tab never attached while pausing was off.
  it('attaches in a hidden tab when "pause when hidden" is off, and waits when it is on', async () => {
    vi.useFakeTimers();
    document.body.innerHTML = soopChat(messageRow('hola amigos', 'bob'));
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
    const waiting = new ChatObserver(() => undefined, () => false);
    waiting.start();
    expect(created.filter((r) => !r.disconnected)).toHaveLength(0);
    waiting.stop();
    const live = new ChatObserver(() => undefined, () => true);
    live.start();
    expect(created.filter((r) => !r.disconnected).length).toBeGreaterThan(0);
    live.stop();
    Reflect.deleteProperty(document, 'hidden');
  });
});

// The hide rule keys off a stamp. If the site drops our translation node but keeps
// the host element, the stamp stayed and the original stayed at font-size 0.
describe('a translation removed by the site', () => {
  it('takes the stamp off the line, and leaves it while a translation is still there', () => {
    const obs = new ChatObserver(() => undefined);
    obs.start();
    const cb = created.find((c) => c.cb)?.cb;
    const host = boundList().querySelector('.message-text')!;
    host.setAttribute('data-kt-tr', 'block');
    host.insertAdjacentHTML('beforeend', '<div class="kt-translation">x</div>');
    const gone = document.createElement('div');
    cb?.([{ target: host, removedNodes: [gone], addedNodes: [] } as unknown as MutationRecord], {} as MutationObserver);
    expect(host.getAttribute('data-kt-tr')).toBe('block');
    host.querySelector('.kt-translation')!.remove();
    cb?.([{ target: host, removedNodes: [gone], addedNodes: [] } as unknown as MutationRecord], {} as MutationObserver);
    expect(host.hasAttribute('data-kt-tr')).toBe(false);
    obs.stop();
  });
});

// Off by default. SOOP keeps the lines of a viewer whose voice is cut, but takes them off the page
// when the viewer is kicked out: on, each one is kept, with the author, under the line before it.
describe('keeping a deleted message', () => {
  const list = () => boundList();
  const watcher = () => created.find((r) => r.target === list())!;
  const translate = (m: { injectionTarget: Element; text: string }) => {
    const tr = document.createElement('div');
    tr.className = 'kt-translation';
    const words = tr.appendChild(document.createElement('span'));
    words.dir = 'auto';
    words.textContent = `EN ${m.text}`;
    m.injectionTarget.appendChild(tr);
  };
  const start = (on: boolean, rows = [['ana', 'uno'], ['bob', 'hola amigos'], ['eve', 'tres']]) => {
    document.body.innerHTML = soopChat(rows.map(([u, t]) => messageRow(t!, u)).join(''));
    const kept = new KeptLines(true);
    kept.setEnabled(on);
    const obs = new ChatObserver(translate, () => false, kept);
    obs.start();
    return { obs, rows: [...list().querySelectorAll('div.chatting-list-item[user-type]')] };
  };
  /** Each row leaves in its own record, read as it goes, all in one batch. */
  const takeOff = (...rows: Element[]) => {
    const w = watcher();
    const target = list();
    const recs = rows.map((row) => {
      const rec = { type: 'childList', target, addedNodes: [], removedNodes: [row], previousSibling: row.previousSibling, nextSibling: row.nextSibling };
      row.remove();
      return rec;
    });
    w.cb!(recs as unknown as MutationRecord[], {} as MutationObserver);
  };
  const blocks = () => [...document.querySelectorAll<HTMLElement>('.kt-kept')];

  it('keeps a kicked viewer\'s line under the one before, with its author and translation', () => {
    const { obs, rows } = start(true);
    takeOff(rows[1]!);
    obs.stop();
    const [b] = blocks();
    expect(b?.closest('div.chatting-list-item')).toBe(rows[0]);
    expect(b?.querySelector('.kt-kept-mark')?.textContent).toBe('Deleted');
    expect(b?.querySelector('.kt-kept-user')?.textContent).toBe('bob');
    expect(b?.querySelector('.kt-kept-text')?.textContent).toBe('hola amigos');
    expect(b?.querySelector('.kt-kept-tr')?.textContent).toBe('EN hola amigos');
  });

  it('keeps every line of a kicked viewer, each under the line before it', () => {
    const { obs, rows } = start(true, [['ana', 'uno'], ['bob', 'dos'], ['eve', 'tres'], ['bob', 'cuatro'], ['leo', 'cinco']]);
    takeOff(rows[1]!, rows[3]!);
    obs.stop();
    expect(blocks().map((b) => [b.closest('div.chatting-list-item'), b.querySelector('.kt-kept-text')?.textContent])).toEqual([
      [rows[0], 'dos'],
      [rows[2], 'cuatro'],
    ]);
  });

  it('keeps nothing when the oldest line leaves the top, or the chat is cleared', () => {
    const { obs, rows } = start(true);
    takeOff(rows[0]!);
    expect(blocks()).toHaveLength(0);
    takeOff(rows[1]!, rows[2]!);
    obs.stop();
    expect(blocks()).toHaveLength(0);
  });

  it('keeps what hangs under a line when that line loses its words', () => {
    const { obs, rows } = start(true);
    takeOff(rows[1]!);
    const words = rows[0]!.querySelector('.text-original')!;
    words.remove();
    watcher().cb!([{ type: 'childList', target: rows[0]!.querySelector('.msg'), addedNodes: [], removedNodes: [words] }] as unknown as MutationRecord[], {} as MutationObserver);
    obs.stop();
    expect(blocks().map((b) => b.querySelector('.kt-kept-text')?.textContent)).toEqual(['hola amigos']);
  });

  it('off, changes nothing', () => {
    const { obs, rows } = start(false);
    takeOff(rows[1]!);
    obs.stop();
    expect(blocks()).toHaveLength(0);
  });
});

describe('a row with nothing to translate', () => {
  it('is told, with whether the line was deleted', () => {
    document.body.innerHTML = soopChat(messageRow('hola amigos', 'bob') + stickerRow('bob'));
    const told: [Element, boolean][] = [];
    const obs = new ChatObserver(() => {}, () => false, undefined, (row, deleted) => void told.push([row, deleted]));
    obs.start();
    expect(told).toEqual([[boundList().lastElementChild, false]]);
    obs.stop();
  });

  // `reused` says that the row held another message, which is how a line of the live before is told from one of the next.
  it('comes back as the message it already was when it is read again unchanged', () => {
    document.body.innerHTML = soopChat(messageRow('hola amigos', 'bob'));
    const got: [string, boolean][] = [];
    const obs = new ChatObserver((m) => void got.push([m.text, m.reused]), () => false, undefined, () => true);
    obs.start();
    obs.reset();
    expect(got).toEqual([['hola amigos', false], ['hola amigos', false]]);
    obs.stop();
  });
});
