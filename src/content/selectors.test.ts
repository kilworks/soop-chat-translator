import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  buildSyntheticId,
  extractDisplayName,
  extractEmoteNames,
  extractMessageText,
  extractUsername,
  findAllRows,
  findChatContainer,
  findChatPanel,
  findComposer,
  isShown,
  matchesMessageRow,
  pickInjectionTarget,
} from './selectors';
import { arrivalRow, emoji, giftRow, messageRow, roomMessage, soopChat, stickerRow, whisperRow } from './soopFixtures';

/** Mount markup and return the first row it holds. */
function mount(html: string): Element {
  document.body.innerHTML = html;
  return findAllRows(document.body)[0]!;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('rows', () => {
  it('counts the viewer messages, and leaves notices, whispers and the preview button out', () => {
    document.body.innerHTML = soopChat(messageRow('안녕하세요') + roomMessage('공지입니다') + whisperRow('비밀이에요') + messageRow('반가워요'));
    expect(findAllRows(document.body).map(extractMessageText)).toEqual(['안녕하세요', '반가워요']);
    expect(matchesMessageRow(findAllRows(document.body)[0]!)).toBe(true);
    expect(matchesMessageRow(document.querySelector('#chat-bottom-preview')!)).toBe(false);
  });

  // Gifts and arrivals may carry a rank like a message does: nothing is read from them.
  it.each([
    ['a gift', giftRow()],
    ['an arrival', arrivalRow()],
    ['a sticker', stickerRow()],
  ])('reads no message text from %s', (_name, html) => {
    document.body.innerHTML = soopChat(html);
    for (const row of findAllRows(document.body)) expect(extractMessageText(row)).toBe('');
  });

  // The name and the body are inline runs (SOOP's own stylesheet): a translation put in the body
  // can stay on the line.
  it('injects in the body, after the words', () => {
    const target = pickInjectionTarget(mount(soopChat(messageRow('안녕하세요'))));
    expect(target.className).toBe('message-text');
  });
});

describe('extractMessageText', () => {
  it('reads the body without the badge or the name', () => {
    expect(extractMessageText(mount(soopChat(messageRow('구만원', '시청자1'))))).toBe('구만원');
  });

  // The image is followed by its code in a hidden span: `/샤방/` is not something said.
  it('keeps an emoticon and its hidden code out of a mixed message', () => {
    const row = mount(soopChat(messageRow('방송 잘 보고 있어요 ', '시청자1', `${emoji()} 최고`)));
    expect(extractMessageText(row)).toBe('방송 잘 보고 있어요 최고');
  });

  // Typed against the words around it, an emoticon glued them into one.
  it('keeps the words on both sides of an emoticon apart', () => {
    expect(extractMessageText(mount(soopChat(messageRow('안녕하세요', '시청자1', `${emoji()}반가워요`))))).toBe('안녕하세요 반가워요');
    expect(extractMessageText(mount(soopChat(messageRow('hola ', '시청자1', `${emoji()}${emoji('/하트/')} amigo`))))).toBe('hola amigo');
  });

  it('reads one run of text the page split in two as one', () => {
    const row = mount(soopChat(messageRow('')));
    row.querySelector('.text-original')!.append('안녕', document.createComment(''), '하세요');
    expect(extractMessageText(row)).toBe('안녕하세요');
  });

  it('reads nothing from a message made only of emoticons', () => {
    expect(extractMessageText(mount(soopChat(messageRow('', '시청자1', emoji() + emoji('/하트/')))))).toBe('');
  });

  // Drawn inside the words for a fan whose SOOP is set to another language.
  it("leaves out the label of SOOP's own translate button", () => {
    const row = mount(soopChat(messageRow('안녕하세요', '시청자1', '<button type="button" id="btn-translate" class="btn-basic">번역</button>')));
    expect(extractMessageText(row)).toBe('안녕하세요');
  });

  it("does not read SOOP's own translation beside the words", () => {
    const row = mount(soopChat(messageRow('안녕하세요')));
    row.querySelector('.text-translated')!.textContent = 'Hello';
    row.querySelector('.message-translation .msg')!.textContent = 'Hello';
    expect(extractMessageText(row)).toBe('안녕하세요');
  });

  it('puts a space where the message breaks its line', () => {
    expect(extractMessageText(mount(soopChat(messageRow('첫 줄', '시청자1', '<br>둘째 줄'))))).toBe('첫 줄 둘째 줄');
  });

  it('never reads our own translation back', () => {
    const row = mount(soopChat(messageRow('안녕하세요')));
    pickInjectionTarget(row).insertAdjacentHTML('beforeend', '<div class="kt-translation"><span class="text-original">hello</span></div>');
    expect(extractMessageText(row)).toBe('안녕하세요');
  });
});

describe('extractUsername', () => {
  it('reads the name without the badge, in lower case', () => {
    expect(extractUsername(mount(soopChat(messageRow('x', 'Miss Wu'))))).toBe('miss wu');
  });

  it('reads the name of a sticker too', () => {
    expect(extractUsername(mount(soopChat(stickerRow('시청자2'))))).toBe('시청자2');
  });

  it('names nobody on a row without an author', () => {
    expect(extractUsername(mount(soopChat(arrivalRow())))).toBeUndefined();
  });
});

describe('findChatContainer', () => {
  it('finds the list that scrolls, whether the rows sit in it or one level down', () => {
    document.body.innerHTML = soopChat(messageRow('a'));
    expect(findChatContainer(document)?.id).toBe('chat_area');
    const bander = document.createElement('div');
    bander.className = 'chatting-bander';
    const area = document.querySelector('#chat_area')!;
    bander.append(...area.childNodes);
    area.append(bander);
    expect(findChatContainer(document)?.id).toBe('chat_area');
  });

  // Chat not rendered yet: returning null keeps the caller polling instead of
  // binding to an element that will never receive a message.
  it('returns null while the list holds no message', () => {
    document.body.innerHTML = soopChat(roomMessage('공지입니다'));
    expect(findChatContainer(document)).toBeNull();
  });

  it('prefers the list on screen over a hidden one holding rows', () => {
    document.body.innerHTML = `<div style="display:none">${soopChat(messageRow('old'))}</div>${soopChat(messageRow('new'))}`;
    expect(findChatContainer(document)?.textContent).toContain('new');
  });

  it('finds neither list nor panel on a page without a live', () => {
    document.body.innerHTML = '<div class="live-list"><a href="/streamer01/299368221">live</a></div>';
    expect(findChatContainer(document)).toBeNull();
    expect(findChatPanel(document)).toBeNull();
  });
});

describe('findChatPanel', () => {
  it('takes the chat column holding the messages', () => {
    document.body.innerHTML = `<div style="display:none"><div id="chatbox" data-which="dead"></div></div>${soopChat(messageRow('hello'))}`;
    expect(findChatPanel(document)?.querySelector('#chat_area')).not.toBeNull();
  });

  it('still finds the only panel when the chat has no messages yet', () => {
    document.body.innerHTML = soopChat('');
    expect(findChatPanel(document)?.id).toBe('chatbox');
  });
});

describe('findComposer', () => {
  // The box is there signed out, editable, holding "로그인이 필요합니다." (sign in first).
  it('finds nothing for a signed-out viewer, although the box is drawn', () => {
    document.body.innerHTML = soopChat(messageRow('a'));
    expect(document.querySelector('#write_area')).not.toBeNull();
    expect(findComposer()).toBeNull();
  });

  it('finds the message box of a signed-in viewer', () => {
    document.body.innerHTML = soopChat(messageRow('a'), { composer: true });
    expect(findComposer()?.id).toBe('write_area');
  });

  it('takes no other editable block for the message box', () => {
    document.body.innerHTML = '<div id="chatbox"><input type="text"></div><textarea></textarea><div contenteditable="true"></div>';
    expect(findComposer()).toBeNull();
  });
});

describe('buildSyntheticId', () => {
  it('tells apart two rows with the same author and text', () => {
    document.body.innerHTML = soopChat(messageRow('ㅋㅋㅋ', '시청자1') + messageRow('ㅋㅋㅋ', '시청자1'));
    const [a, b] = findAllRows(document.body);
    expect(buildSyntheticId(a!, '', 'ㅋㅋㅋ')).not.toBe(buildSyntheticId(b!, '', 'ㅋㅋㅋ'));
    expect(buildSyntheticId(a!, '', 'ㅋㅋㅋ')).toBe(buildSyntheticId(a!, '', 'ㅋㅋㅋ'));
  });

  it('changes when the text of the same row changes', () => {
    const row = mount(soopChat(messageRow('a')));
    expect(buildSyntheticId(row, '', 'a')).not.toBe(buildSyntheticId(row, '', 'b'));
  });
});

// The two container watchers ask this twice a second while the chat runs.
// Asked through boxes, each question forced a layout of a page the chat keeps
// dirty; computed style answers it without one.
describe('isShown', () => {
  it('asks computed style, not geometry, where the browser can', () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const check = vi.fn(() => false);
    const rects = vi.spyOn(el, 'getClientRects');
    Object.assign(el, { checkVisibility: check });
    expect(isShown(el)).toBe(false);
    expect(check).toHaveBeenCalledTimes(1);
    expect(rects).not.toHaveBeenCalled();
    el.remove();
  });

  it('falls back on the box count elsewhere', () => {
    const el = document.createElement('div');
    // The DOM this suite runs on has checkVisibility; Firefox before 106 does not.
    Object.assign(el, { checkVisibility: undefined });
    const rects = vi.spyOn(el, 'getClientRects').mockReturnValue([{}] as unknown as DOMRectList);
    expect(isShown(el)).toBe(true);
    expect(rects).toHaveBeenCalledTimes(1);
  });
});

// Chat add-ons put a character nobody sees at the end of a message, so that the same words can be sent twice.
describe('characters nobody sees', () => {
  const read = (text: string): string => extractMessageText(mount(soopChat(messageRow(text))));

  it('are not part of the message', () => {
    for (const mark of ['\u{E0000}', '\u034F', '\u200B', '\u2060', '\u00AD']) {
      expect(read(`KEKW ${mark}`)).toBe('KEKW');
      expect(read(`ca${mark}sino`)).toBe('casino');
      expect(read(`방송${mark} 잘 보고 있어요`)).toBe('방송 잘 보고 있어요');
      expect(read(mark)).toBe('');
    }
  });

  it('stay where they make an emoji or a Persian word', () => {
    for (const text of ['🏳️‍🌈', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 'می‌خوام']) expect(read(text)).toBe(text);
  });
});

describe('the full-width at sign of the Korean keyboard', () => {
  it('is read as the plain one where it calls someone, and still ends an address', () => {
    const read = (text: string): string => extractMessageText(mount(soopChat(messageRow(text))));
    expect(read('\uFF20king99 안녕')).toBe('@king99 안녕');
    expect(read('고마워\uFF20king99')).toBe('고마워@king99');
    expect(read('example.com/page\uFF20king99 봐')).toBe('example.com/page\uFF20king99 봐');
    expect(read('https://example.com/\uFF20king99/live 봐')).toBe('https://example.com/\uFF20king99/live 봐');
    // A slash alone makes no address.
    expect(read('ㅋㅋ/\uFF20king99 hi')).toBe('ㅋㅋ/@king99 hi');
    expect(read('1/2\uFF20king99 hi')).toBe('1/2 @king99 hi');
    expect(read('123\uFF20example.com')).toBe('123@example.com');
    expect(read('example.com/page ㅋㅋ/\uFF20king99 hi')).toBe('example.com/page ㅋㅋ/@king99 hi');
  });
});

// SOOP's picture carries no name: the code a viewer types for it follows in a hidden span.
describe('extractEmoteNames', () => {
  it('names the emoticons of the message by the code beside each', () => {
    const row = mount(soopChat(messageRow('안녕하세요 ', '시청자1', `${emoji('/샤방/')} 최고 ${emoji('/하트/')}`)));
    expect(extractEmoteNames(row)).toEqual(['/샤방/', '/하트/']);
    expect(extractEmoteNames(mount(soopChat(messageRow('안녕하세요'))))).toEqual([]);
  });

  it('takes no name from a sticker, whose picture only says that it is one', () => {
    expect(extractEmoteNames(mount(soopChat(stickerRow())))).toEqual([]);
  });
});

describe('extractDisplayName', () => {
  it('reads the author with the capitals the username has lost', () => {
    const row = mount(soopChat(messageRow('안녕', 'BlueMoon')));
    expect(extractUsername(row)).toBe('bluemoon');
    expect(extractDisplayName(row)).toBe('BlueMoon');
    expect(extractDisplayName(mount(soopChat(arrivalRow())))).toBeUndefined();
  });
});
