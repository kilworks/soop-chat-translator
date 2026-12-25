/**
 * SOOP's half of the emoji flood: its chat list and rows. `emojiFlood.test.ts` and the browser
 * harness `test/e2e/emoji-flood.mjs` are shared with the sister repositories, this file is not.
 * No syntax here that Node cannot strip, the harness imports this file.
 */
import { emoji, messageRow, soopChat } from '../content/soopFixtures.ts';
import type { FloodLine } from './emojiFlood.ts';

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

export const PAGE_URL = 'https://play.sooplive.com/ktflood/100000001';
/** The rows SOOP keeps in the page (platform/soop.ts). */
export const ROWS_IN_PAGE = 200;
export const LIST = '#chat_area';
export const ROW = 'div.chatting-list-item[user-type]';
/** The words of a line. */
export const BODY = '.text-original';

/** A real picture: a broken one is laid out a second time when it fails, which SOOP's never are. */
const PICTURE = ' src="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="';

const drawn = (line: FloodLine, picture: string): string =>
  line.parts.map((p) => ('text' in p ? esc(p.text) : emoji(`/${p.emote}/`).replace(' src="data:,"', picture))).join('');

/**
 * The message as the site draws it. SOOP draws its emoticons with the line, never over their names
 * a moment later as 7TV does elsewhere: a late line is drawn without its pictures, then again with them.
 */
export function bodyHtml(line: FloodLine): string {
  return drawn(line, line.late ? '' : PICTURE);
}

export function lateBodyHtml(line: FloodLine): string {
  return drawn(line, PICTURE);
}

/** `_index`: the list of the sister sites numbers its rows, SOOP's does not. */
export function rowHtml(line: FloodLine, _index: number): string {
  return messageRow('', line.user, bodyHtml(line));
}

/** The chat around `rows`, as nested on the live page. */
export function chatHtml(rows: string): string {
  return soopChat(rows);
}

export const CSS = `#chatbox{position:fixed;top:0;right:0;bottom:0;width:340px;display:flex;flex-direction:column}
.chatting-item-wrap{flex:1;min-height:0}#chat_area{height:100%;overflow:auto;padding:0 12px}
.chatting-list-item{display:inline-block;position:relative;width:100%;word-break:break-all}.message-container{margin:4px 0}
.username{display:inline-block;margin-right:8px}.message-text,.msg{display:inline}p{margin:0}.emoticon{width:28px;height:26px}
.chat_write{position:relative;height:50px}`;

/**
 * SOOP's list, run in the page: each message is appended as it comes, the oldest go past 200, and
 * the end stays in view as long as it is within 60 px (followBottom.ts).
 */
export function mountChat(list: HTMLElement): (html: string) => HTMLElement[] {
  list.replaceChildren();
  return (html) => {
    if (!html) return [];
    const nearEnd = list.scrollHeight - list.scrollTop - list.clientHeight <= 60;
    const box = document.createElement('div');
    box.innerHTML = html;
    const row = box.firstElementChild as HTMLElement;
    list.append(row);
    while (list.children.length > 200) list.firstElementChild!.remove();
    if (nearEnd) list.scrollTop = list.scrollHeight;
    return [row];
  };
}
