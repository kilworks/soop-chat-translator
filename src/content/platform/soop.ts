/**
 * SOOP web live (`play.sooplive.com/<streamer id>/<broadcast number>`): every selector the
 * content script reads.
 *
 * Seen signed out on real lives on 2026-12-18, and checked against the script that draws the
 * chat (`LiveView.js` of that day) for what those lives did not show: stickers, whispers,
 * gifts. The chat is a plain list: rows are appended at the end, the oldest go past 200.
 */

export const PLATFORM_NAME = 'SOOP';

/** The chat list, the element that scrolls. Rows sit in it, or one level down in a "frozen" chat. */
export const LIST_SELECTORS = ['#chat_area'] as const;

/**
 * A viewer's message, `user-type` holding their rank (empty for none). Notices and whispers
 * carry no such attribute; gifts and arrivals may, but have no message text, so nothing is read
 * from them. The preview of the last message, drawn while the viewer scrolls up, is a `button`
 * of the same class and stays out.
 */
export const ROW_SELECTOR = 'div.chatting-list-item[user-type]';

/** The chat of a replay (`vod.sooplive.com`) is another page, not covered. */
export const REPLAY_ROW_SELECTOR = ':not(*)';

/**
 * The words as sent, beside SOOP's own translation (`.text-translated`), never read. The Twitch
 * marker is for the tests shared with the sister extensions; SOOP never draws it.
 */
export const TEXT_SELECTOR = '.message-text .text-original, [data-a-target="chat-message-text"]';

/**
 * Inside the words but not said by the viewer: SOOP's "translate" button, and the hidden code
 * (`/name/`) that follows each emoticon image.
 */
export const NOT_TEXT_SELECTOR = 'button, .emoticon + span';

/** The name of an emoticon: that same code. The picture carries no `alt` of its own, and a sticker says nothing more. */
export const EMOTE_NAME_SELECTOR = '.message-text .emoticon + span';

/** SOOP's notices have their own containers (above): no text needs telling apart. */
export const NOTICE_TEXT = /(?!)/;

/** No deletion mark was seen, and the script that draws the chat has none. */
export const DELETED_SELECTOR = ':not(*)';

/** The author's button. The name drawn on screen comes with badges and a subscriber card. */
export const USERNAME_SELECTOR = '.username > [user_nick]';
export const USERNAME_ATTR = 'user_nick';

/** The body is laid out inline after the name: the translation goes at its end. */
export const INJECTION_TARGETS = ['.message-text'] as const;

/** The chat column: header, the list above, the message box. */
export const CHAT_PANEL_SELECTOR = '#chatbox';

/** The message box, an editable block. Drawn signed out too, holding a sign-in notice. */
export const COMPOSE_SELECTORS = ['#write_area[contenteditable="true"]'];
/** The button that sends the box. Read on a real live, signed out, where the site draws it all the same. */
export const SEND_BUTTON = '#btn_send';

/** The sign-in button of the page header: nobody can write while it is there. */
export const SIGNED_OUT_SELECTOR = '.serviceUtil .btn-login';

/** The row of the message box, where the language chip sits. */
export const ACTION_BAR_SELECTOR = '#chat_write';

/**
 * The streamer of a live page: `/<streamer id>/<broadcast number>`, or `/<streamer id>` alone
 * (both seen). The broadcast number changes with every live, the streamer id does not.
 */
export function channelFromPath(pathname: string): string | undefined {
  const [streamer, broadcast, ...rest] = pathname.split('/').filter(Boolean);
  if (!streamer || rest.length > 0 || !/^\w+$/.test(streamer)) return undefined;
  return broadcast === undefined || /^\d+$/.test(broadcast) ? streamer : undefined;
}

/** The broadcast number of a live page, when the address holds one. */
export function broadcastFromPath(pathname: string): string | undefined {
  return channelFromPath(pathname) && pathname.split('/').filter(Boolean)[1];
}

/** The streamer in an entry of a channel list, often pasted as the address of a live. Anything else comes back as it is. */
export function channelFromAddress(entry: string): string {
  const path = /^(?:https?:\/\/)?play\.sooplive\.com(\/[^?#]*)/i.exec(entry)?.[1];
  return (path && channelFromPath(path)) || entry;
}
