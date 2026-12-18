/**
 * SOOP chat rows for the offline gates. Copied from src/content/soopFixtures.ts (captures of
 * 2026-12-18) so the harnesses can use them without importing TS.
 * src/content/soopFixtures.parity.test.ts fails when the row shapes drift apart.
 */

const esc = (s) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

let nextId = 0;

/** An emoticon inside a message: the image, then its code in a hidden span. */
export function emoji(code = '/샤방/') {
  return `<img class="emoticon" src="data:," data-default-img="data:," data-static-img="data:,"><span style="display:none;">${esc(code)}</span>`;
}

const author = (user, grade = 'fan') =>
  `<div class="username"><button user_id="kt${nextId}" user_nick="${esc(user)}" grade="${grade}" is_subscriber="false"><span class="grade-badge-fan" tip="팬클럽">F</span><span class="author random-color3" data-color="EB500D">${esc(user)}</span></button></div>`;

/** SOOP's own translation, hidden and empty until the viewer asks for one. */
const OWN_TRANSLATION =
  '<div class="message-translation" style="display:none;"><p class="msg"></p><button type="button" class="btn-border">원문 복사</button></div>';

/** A viewer's message: rank badge and name, then the words. `extra` is markup put after them. */
export function messageRow(text, user = '시청자1', extra = '') {
  return `<div class="chatting-list-item" user-type="fan"><div class="message-container">${author(user)}<div class="message-text" id="chat-kt${nextId++}"><p class="msg" id="message-original"><span class="text-original">${esc(text)}${extra}</span><span class="text-translated" style="display: none;"></span></p>${OWN_TRANSLATION}</div></div></div>`;
}

/** A gift: SOOP's own words around a viewer's name. */
export function giftRow(user = '시청자1') {
  return `<div class="chatting-list-item" user-type=""><div class="donation-container"><div class="donation-bubble"><div class="info-box"><button type="button" class="name" user_id="kt" user_nick="${esc(user)}">${esc(user)}</button><span class="money">별풍선 100개</span></div></div></div></div>`;
}

/** A notice of the site. */
export function roomMessage(text) {
  return `<div class="chatting-list-item"><div class="bubble-container notice"><strong class="title"><i class="ic-notice"></i>공지</strong><p class="msg">${esc(text)}</p></div></div>`;
}

/** The chat column around the rows. Without a composer it is what a signed-out viewer gets.
 * `data-kt-rows` is the harness's own mark on the element that holds the rows; the product ignores it. */
export function soopChat(rows, opts = {}) {
  const header = opts.composer ? '' : '<div class="serviceUtil"><button type="button" class="btn-login">로그인</button></div>';
  const said = opts.composer ? '' : '로그인이 필요합니다.';
  return `${header}<div id="chatting_area"><div id="chatbox" class="chatbox"><div class="chatting-item-wrap"><div id="chat_area" class="chatting-viewer" data-kt-rows>${rows}</div><div class="chat_scroll_down" style="display: none;"><button id="chat-bottom-preview" type="button" class="chatting-list-item" user-type="" style="display: none;"></button></div></div><div id="actionbox" class="actionbox"><div id="chat_write" class="chat_write"><div class="input_chat"><div id="write_area" class="write_area" contenteditable="true">${said}</div><span class="empty_chat" id="empty_chat">채팅 입력(c)</span></div><button type="button" id="btn_emo" class="btn_emoticon">이모티콘 레이어 열기</button><button type="button" id="btn_send" class="btn_send"><span>보내기</span></button></div></div></div></div>`;
}

// ---------------------------------------------------------------------------------------
// Page and network scaffolding shared by the offline gates. Nothing here touches the network:
// the page is served from a route on a play.sooplive.com address.
// ---------------------------------------------------------------------------------------

/** Made-up streamers. The site's path also carries a broadcast number, the same here for both. */
export const ROOM_ONE = 'ktstreamer1';
export const ROOM_TWO = 'ktstreamer2';

export const roomUrl = (room = ROOM_ONE) => `https://play.sooplive.com/${room}/100000001`;

/** The rules of SOOP's own chat.css that shape a line. */
export const ROW_CSS = `p{margin:0}button{font:inherit;color:inherit;background:none;border:0;padding:0}
.chatting-list-item{display:inline-block;position:relative;width:100%;word-break:break-all}.message-container{margin:4px 0}
.username{display:inline-block;margin-right:8px;vertical-align:middle}.author{color:#8ce7ff;font-size:13px;font-weight:600}
.message-text,.msg{display:inline}.emoticon{width:28px;height:26px}`;

/** A whole SOOP live page around a chat built from the fixtures above: dark, the chat on the right. */
export function soopPage(rows = '', { composer = false, style = '', head = '', after = '' } = {}) {
  return `<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>kt fixture</title>
<style>*{box-sizing:border-box}html,body{margin:0;background:#0c0d0e;color:#e2e4e9;font:14px/22px system-ui}
.serviceUtil{position:fixed;top:0;left:0}
/* The chat docked to the right edge, its foot at the bottom. */
#chatbox{position:fixed;top:0;right:0;bottom:0;width:340px;display:flex;flex-direction:column}
.chatting-item-wrap{flex:1;min-height:0}#chat_area{height:100%;overflow:auto;padding:0 12px}
${ROW_CSS}
.chat_write{display:flex;align-items:center;position:relative;background:#1c1e22;height:50px;margin:6px 11px;padding:0 12px;border-radius:12px}
.input_chat{flex:0 1 auto;position:relative;width:100%;height:100%}.empty_chat{display:none}
.write_area{position:absolute;top:50%;left:0;width:100%;max-height:100%;padding:5px 0;overflow:hidden scroll;transform:translate(0,-50%);word-break:break-all;outline:none;scrollbar-width:none}
.btn_emoticon,.btn_send{flex:0 0 auto;width:32px;height:32px;margin-left:8px;font-size:0;background:#464a53;border-radius:8px}${style}</style>${head}</head>
<body>${soopChat(rows, { composer })}${after}</body></html>`;
}

/**
 * Answer every SOOP request locally. Returns the list of sub-resource URLs that were answered
 * with an empty 204 (a harness that wants to fail on an escape reads it).
 *
 * @param opts.page () => HTML served for the document (called on each navigation)
 */
export async function routeSOOP(ctx, { page } = {}) {
  const sorties = [];
  await ctx.route(/^https?:\/\/([\w-]+\.)*sooplive\.com\//, async (route) => {
    const req = route.request();
    if (req.resourceType() === 'document') {
      await route.fulfill({ status: 200, contentType: 'text/html', body: page ? page() : soopPage() });
      return;
    }
    sorties.push(req.url());
    await route.fulfill({ status: 204, body: '' });
  });
  return sorties;
}
