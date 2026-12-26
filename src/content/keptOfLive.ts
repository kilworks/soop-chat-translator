import { KeptLines, type Gone } from './kept';
import { extractDisplayName, extractUsername } from './selectors';

/** The kept lines (kept.ts, shared with the sister sites) with what is particular to SOOP. */
export class KeptOfLive extends KeptLines {
  /** `isLeft`: the row was read on a live since left. The site taking it off the page is not a deletion, so it is never learned. */
  constructor(private readonly isLeft: (row: Element) => boolean) {
    // SOOP appends each new line at the bottom of its list.
    super(true);
  }

  override remember(row: Element, target: Element, text: string, user: string): void {
    if (this.enabled && !this.isLeft(row)) super.remember(row, target, text, user);
  }

  override rememberAgain(row: Element, text: string, user: string): void {
    if (this.enabled && !this.isLeft(row)) super.rememberAgain(row, text, user);
  }

  /** The author is remembered as the filters spell them. The reader sees the name the chat showed. */
  override keepGone(gone: Gone, ...rest: [(el: Element) => boolean, (row: Element) => Element, ReadonlySet<Element>?]): void {
    super.keepGone(gone, ...rest);
    if (!this.enabled) return;
    const shown = new Map([...gone.keys()].map((row) => [extractUsername(row), extractDisplayName(row)]));
    for (const el of document.querySelectorAll('.kt-kept-user')) {
      const name = shown.get(el.textContent);
      if (name) el.textContent = name;
    }
  }
}
