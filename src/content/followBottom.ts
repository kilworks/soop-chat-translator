/** Closer than this to the end counts as reading the newest message (a wheel notch is about 100 px). */
const SLACK_PX = 30;

export interface Follower {
  /** The site added or removed direct children of the list. */
  rowsChanged(added: ArrayLike<Node> & Iterable<Node>, removed: ArrayLike<Node> & Iterable<Node>): void;
  stop(): void;
}

/**
 * Keeps the chat on its newest message when translations change the height of the list.
 *
 * Seen live on 2026-12-18: SOOP stops scrolling once a scroll finds the end more than 60 px away
 * (its own script), so a few translations under the last lines left the chat stuck there.
 * Going up past the slack is the reader's move and wins, going down to the end takes it up again.
 * Reaching the end on the way up is the browser shortening the list, which decides nothing, and
 * so is a move down that comes with a new height: the browser keeping the visible lines in place
 * while the translations above come back before those below (gate, 4 runs in 8 under load).
 */
export function followBottom(list: HTMLElement): Follower {
  const atEnd = (): boolean => list.scrollHeight - list.scrollTop - list.clientHeight <= SLACK_PX;
  let following = atEnd();
  let top = list.scrollTop;
  let height = list.scrollHeight;
  const onScroll = (): void => {
    const before = top;
    const sameHeight = list.scrollHeight === height;
    top = list.scrollTop;
    height = list.scrollHeight;
    if (top > before && sameHeight && atEnd()) following = true;
    else if (top < before && !atEnd()) following = false;
  };
  // Records the browser's own move too when not following: the scroll it fires later decides nothing.
  const resize = new ResizeObserver(() => {
    if (following) list.scrollTop = list.scrollHeight;
    top = list.scrollTop;
    height = list.scrollHeight;
  });
  list.addEventListener('scroll', onScroll, { passive: true });
  const watch = (parts: Iterable<Node>): void => {
    for (const part of parts) if (part instanceof Element) resize.observe(part);
  };
  watch([list, ...list.children]);
  return {
    // SOOP puts each message straight into the list: the list keeps its size, only the new rows grow.
    rowsChanged(added, removed) {
      watch(added);
      if (!removed.length) return;
      for (const node of removed) if (node instanceof Element) resize.unobserve(node);
      // Old rows leaving move the list up without the reader: the scroll told later decides nothing.
      top = list.scrollTop;
      height = list.scrollHeight;
    },
    stop() {
      list.removeEventListener('scroll', onScroll);
      resize.disconnect();
    },
  };
}
