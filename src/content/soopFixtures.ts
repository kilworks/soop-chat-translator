/**
 * SOOP live chat rows for unit tests, cut from captures taken signed out on 2026-12-18:
 * attributes kept as drawn, ids made up, names replaced, images emptied. Stickers, whispers,
 * gifts and arrivals were not seen live: their shape is the one SOOP's own script writes
 * (`LiveView.js`, same day).
 */

const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

let nextId = 0;

/** An emoticon inside a message: the image, then its code in a hidden span. */
export function emoji(code = '/샤방/'): string {
  return `<img class="emoticon" src="data:," data-default-img="data:," data-static-img="data:,"><span style="display:none;">${esc(code)}</span>`;
}

const author = (user: string, grade = 'fan'): string =>
  `<div class="username"><button user_id="kt${nextId}" user_nick="${esc(user)}" grade="${grade}" is_subscriber="false"><span class="grade-badge-fan" tip="팬클럽">F</span><span class="author random-color3" data-color="EB500D">${esc(user)}</span></button></div>`;

/** SOOP's own translation, hidden and empty until the viewer asks for one. */
const OWN_TRANSLATION =
  '<div class="message-translation" style="display:none;"><p class="msg"></p><button type="button" class="btn-border">원문 복사</button></div>';

/** A viewer's message: rank badge and name, then the words. `extra` is markup put after them. */
export function messageRow(text: string, user = '시청자1', extra = ''): string {
  return `<div class="chatting-list-item" user-type="fan"><div class="message-container">${author(user)}<div class="message-text" id="chat-kt${nextId++}"><p class="msg" id="message-original"><span class="text-original">${esc(text)}${extra}</span><span class="text-translated" style="display: none;"></span></p>${OWN_TRANSLATION}</div></div></div>`;
}

/** A sticker sent alone: no words at all. */
export function stickerRow(user = '시청자1'): string {
  return `<div class="chatting-list-item" user-type="fan"><div class="message-container">${author(user)}<div class="message-text" id="chat-kt${nextId++}"><div class="emoticon-box "><button type="button" class="img-box"><img class="emoticon" src="data:," alt="OGQ 이모티콘 이미지"></button></div>${OWN_TRANSLATION}</div></div></div>`;
}

/** A gift: SOOP's own words around a viewer's name. */
export function giftRow(user = '시청자1'): string {
  return `<div class="chatting-list-item" user-type=""><div class="donation-container"><div class="donation-bubble"><div class="info-box"><button type="button" class="name" user_id="kt" user_nick="${esc(user)}">${esc(user)}</button><span class="money">별풍선 100개</span></div></div></div></div>`;
}

/** A viewer coming in, shown when the streamer or the viewer asked for it. */
export function arrivalRow(user = '시청자1'): string {
  return `<div class="chatting-list-item" user-type="fan"><div class="system-message"><p class="msg">&gt; 팬클럽 ${esc(user)}님이 대화방에 참여했습니다.</p></div></div>`;
}

/** A private message. */
export function whisperRow(text: string, user = '시청자1'): string {
  return `<div class="chatting-list-item"><div class="bubble-container whispering"><div class="username"><button user_id="kt" user_nick="${esc(user)}">${esc(user)}</button></div><div class="message-text"><p class="msg">${esc(text)}</p></div></div></div>`;
}

/** A notice of the site. */
export function roomMessage(text: string): string {
  return `<div class="chatting-list-item"><div class="bubble-container notice"><strong class="title"><i class="ic-notice"></i>공지</strong><p class="msg">${esc(text)}</p></div></div>`;
}

/** The chat column around the rows. Without a composer it is what a signed-out viewer gets. */
export function soopChat(rows: string, opts: { composer?: boolean } = {}): string {
  const header = opts.composer ? '' : '<div class="serviceUtil"><button type="button" class="btn-login">로그인</button></div>';
  const said = opts.composer ? '' : '로그인이 필요합니다.';
  return `${header}<div id="chatting_area"><div id="chatbox" class="chatbox"><div class="chatting-item-wrap"><div id="chat_area" class="chatting-viewer">${rows}</div><div class="chat_scroll_down" style="display: none;"><button id="chat-bottom-preview" type="button" class="chatting-list-item" user-type="" style="display: none;"></button></div></div><div id="actionbox" class="actionbox"><div id="chat_write" class="chat_write"><div class="input_chat"><div id="write_area" class="write_area" contenteditable="true">${said}</div><span class="empty_chat" id="empty_chat">채팅 입력(c)</span></div><button type="button" id="btn_emo" class="btn_emoticon">이모티콘 레이어 열기</button><button type="button" id="btn_send" class="btn_send"><span>보내기</span></button></div></div></div></div>`;
}
