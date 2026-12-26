import { describe, expect, it } from 'vitest';
import { linkMark } from '~/shared/links';
import { mentionsOf, parseChatContent } from './emoteParser';

describe('realText (what we actually translate)', () => {
  it('drops emote-only messages to empty realText', () => {
    expect(parseChatContent('[emote:1:KEKW] [emote:2:PepeLaugh]').realText).toBe('');
  });
  it('drops url-only messages to empty realText', () => {
    expect(parseChatContent('https://discord.gg/foo').realText).toBe('');
  });
  it('drops mention-only messages to empty realText', () => {
    expect(parseChatContent('@joao').realText).toBe('');
  });
  it('keeps the real words, removing emotes/mentions/urls', () => {
    const r = parseChatContent('@joao vamos [emote:1:KEKW] https://x.io agora');
    expect(r.realText).toBe('vamos  agora'.replace(/\s+/g, ' ').trim());
  });
});

describe('parseChatContent', () => {
  it('returns plain text untouched when there are no markers', () => {
    const r = parseChatContent('hello world');
    expect(r.plain).toBe('hello world');
    expect(r.realText).toBe('hello world');
    expect(r.tokens).toEqual([{ kind: 'text', value: 'hello world' }]);
  });

  it('extracts an emote token and replaces it with a readable placeholder', () => {
    const r = parseChatContent('hi [emote:123:Kappa] there');
    expect(r.tokens).toHaveLength(3);
    const emote = r.tokens[1];
    expect(emote).toEqual({ kind: 'emote', id: '123', name: 'Kappa' });
    expect(r.plain).toBe('hi :Kappa: there');
  });

  it('extracts mention with leading whitespace preserved', () => {
    const r = parseChatContent('yo @adin nice');
    const mention = r.tokens.find((t) => t.kind === 'mention');
    expect(mention).toEqual({ kind: 'mention', user: 'adin' });
    expect(r.plain).toContain('@adin');
  });

  it('extracts URLs without breaking adjacent text', () => {
    const r = parseChatContent('check https://kick.com/foo now');
    const url = r.tokens.find((t) => t.kind === 'url');
    expect(url).toEqual({ kind: 'url', href: 'https://kick.com/foo' });
    expect(r.plain).toBe('check [link] now');
  });

  it('does not double-match overlapping URLs and mentions', () => {
    const r = parseChatContent('see https://kick.com/@adin x');
    const url = r.tokens.find((t) => t.kind === 'url');
    expect(url?.kind).toBe('url');
    // the @adin inside the URL must not be extracted as a mention
    const mention = r.tokens.find((t) => t.kind === 'mention');
    expect(mention).toBeUndefined();
  });

  it('strips multiple emotes correctly', () => {
    const r = parseChatContent('[emote:1:A] [emote:2:B] text');
    const emotes = r.tokens.filter((t) => t.kind === 'emote');
    expect(emotes).toHaveLength(2);
    expect(r.plain).toBe(':A: :B: text');
  });
});

describe('ordinary words reach the engine whole', () => {
  // Measured over 11583 words of the store listings: the previous rules
  // destroyed 30 distinct ordinary words before anything was translated, and
  // the reader saw a translation of a sentence they had not written. Nothing
  // pinned those rules, so all ten tests above passed either way.
  const intacts = [
    // Turkish forms the negative aorist with -mez. An `ez` alternative in the
    // suffix list deleted a whole grammatical class, in the second most read of
    // the localised listings.
    'bu is gerekmez ama yine de deneyelim',
    'o gelmez ve bize haber göndermez',
    // Spanish and Czech pay the same price for `ez`.
    'no me lo puedo creer otra vez lo mismo',
    'bez problemu, uvidime se zitra',
    // A lowercase word of thirteen characters or more is ordinary in Spanish,
    // Portuguese, Turkish, German and Finnish. The rule that deleted those
    // caught exactly one emote name, which the suffix rule catches too.
    'que configuracion usas para el raton',
    'esto es completamente diferente amigo',
    'obrigado pelo armazenamento gratuito',
    // lul, kek, jam, hug, love, wave and dab end ordinary words. Measured on the
    // 30000 most frequent words of 37 languages, the open suffix rule deleted 309
    // of them, 23 in every 10000 words of Romanian text.
    'felul in care joaca copilul e incredibil',
    'erkek arkadasi geldi mi',
    'a gyerekek is nezik',
    'espero que vejam o jogo e sejam felizes',
    'jutri se ne strinjam s tabo',
    'mes ejam majas',
    'that thug stole the microwave and a glove',
    'Ta kardab oma isa',
  ];

  for (const phrase of intacts) {
    it(`keeps every word of ${JSON.stringify(phrase.slice(0, 28))}`, () => {
      expect(parseChatContent(phrase).realText).toBe(phrase);
    });
  }

  // SOOP emoji are images: a word shaped like an emote name is a product or a person here.
  it.each(['vivoX200好用吗', '用oppoFind拍的', '这个catJam好可爱'])('keeps the product named in %s', (text) => {
    expect(parseChatContent(text).realText).toBe(text);
  });
});

// Toute la phrase tenait parfois dans le nom propre : "LeBron is the best player
// ever" arrivait au lecteur sans LeBron. Les deux listes sont celles des bancs du
// 2026-10-16 (scratchpad classify-mixedcase / classify-heldout).
describe('names and brands survive', () => {
  it('keeps brand and person names', () => {
    for (const w of ['iPhone', 'eBay', 'YouTube', 'TikTok', 'PlayStation', 'PayPal', 'LeBron', 'McDonald', 'iPad', 'DeVito', 'GitHub', 'ChatGPT']) {
      expect(parseChatContent(`I saw ${w} today`).realText).toBe(`I saw ${w} today`);
    }
  });
});

describe('mentionsOf', () => {
  it('returns each @mention that leads the line once, as typed', () => {
    expect(mentionsOf('@Bob @alice, merci @carl et @bob')).toEqual(['@Bob', '@alice']);
    expect(parseChatContent('@Bob @alice, merci @carl et @bob').links).toEqual(['@carl', '@bob']);
    expect(mentionsOf('mail me at a@b.com')).toEqual([]);
    expect(mentionsOf('hi @mysite.com/drop come')).toEqual([]);
    expect(mentionsOf('hi @mysite come')).toEqual([]);
    expect(mentionsOf('no mention here')).toEqual([]);
  });
  it('leaves the end of a site name with its @', () => {
    expect(parseChatContent('hola @stream.tv que tal').realText).toBe('hola que tal');
  });

  it('finds a name behind any sign, or a word of a script without spaces', () => {
    for (const [line, said] of [['yo @a1/@b1 come', 'yo / come'], ['thanks (@bob) for the raid', 'thanks ( ) for the raid'], ['"@bob" said hi', '" " said hi'], ['みんな@bobをフォローして', 'みんな をフォローして']] as const) {
      expect(parseChatContent(line).realText).toBe(said);
    }
    expect(parseChatContent('write to página@bob now').realText).toBe('write to página@bob now');
  });

  // Korean is written up to the sign. A site after it is no name, and stays whole.
  it('finds a nickname right after a Korean word, not the site of an address', () => {
    for (const at of ['@', '\uFF20']) {
      const r = parseChatContent(`고마워${at}별빛123 어서 와`);
      expect([r.realText, r.links, r.mentions]).toEqual(['고마워 어서 와', ['@별빛123'], []]);
    }
    expect(parseChatContent('여기@stream.tv 봐')).toMatchObject({ mentions: [], links: ['@stream.tv'], realText: '여기 봐' });
  });
});

// SOOP nicknames are often Korean, and the Korean keyboard types the full-width
// at sign (U+FF20). The old [a-z0-9_] rule read neither, so the nickname went to
// the engine and came back translated.
describe('Korean nicknames', () => {
  const namesIn = (line: string): string[] => { const { mentions, links } = parseChatContent(line); return [...mentions, ...links]; };
  it('reads a Korean nickname after an ASCII at sign as a mention', () => {
    const r = parseChatContent('@감자튀김 ㅋㅋ 진짜 웃기다');
    expect(r.tokens.find((t) => t.kind === 'mention')).toEqual({ kind: 'mention', user: '감자튀김' });
    expect(r.realText).toBe('ㅋㅋ 진짜 웃기다');
  });
  it('reads a nickname after a full-width at sign, written back with the ASCII sign', () => {
    const r = parseChatContent('안녕 \uFF20별빛123 반가워');
    expect(r.tokens.find((t) => t.kind === 'mention')).toEqual({ kind: 'mention', user: '별빛123' });
    expect(r.realText).toBe('안녕 반가워');
    expect(r.plain).toContain('@별빛123');
    expect(namesIn('\uFF20별빛123 고마워 @Bob')).toEqual(['@별빛123', '@Bob']);
    expect(parseChatContent('안녕 \uFF20별빛123 반가워').linked).toBe(`안녕 ${linkMark(0)} 반가워`);
  });
  it('still leaves an email address alone', () => {
    expect(mentionsOf('mail me at a\uFF20b.com or a@b.com')).toEqual([]);
  });
});

// YouTube handles take letters of every script, digits, `_`, `-`, `.` and `·`. The old
// pattern read a-z, 0-9 and _ only and cut them at the first other character.
describe('handles beyond a-z', () => {
  const inside = (line: string): string[] => parseChatContent(line).links;
  it.each([
    ['@viewer-one merci', '@viewer-one'],
    ['@el.toro merci', '@el.toro'],
    ['@josé_luis merci', '@josé_luis'],
    ['@たなか太郎 ありがとう', '@たなか太郎'],
    ['@राहुल धन्यवाद', '@राहुल'],
    ['@सोनू धन्यवाद', '@सोनू'],
    ['@a·b merci', '@a·b'],
  ])('reads %s whole', (line, handle) => {
    expect(mentionsOf(line)).toEqual([handle]);
    expect(parseChatContent(line).realText).not.toContain(handle.slice(1));
  });

  it('leaves the full stop that ends a sentence out of the handle', () => {
    expect(inside('merci @viewer-one.')).toEqual(['@viewer-one']);
    expect(inside('merci @el.toro. à demain')).toEqual(['@el.toro']);
    expect(inside('merci @viewer-one- ok')).toEqual(['@viewer-one']);
  });

  // The review of the first version: text glued to the handle, runs of separators, one character.
  it('translates the words glued after a Latin handle in a script without spaces', () => {
    const r = parseChatContent('@viewer1ありがとう');
    expect(mentionsOf('@viewer1ありがとう')).toEqual(['@viewer1']);
    expect(r.realText).toBe('ありがとう');
  });

  it('keeps the words after a run of separators', () => {
    expect(mentionsOf('@bob...merci beaucoup')).toEqual(['@bob']);
    expect(parseChatContent('@bob...merci beaucoup').realText).toBe('...merci beaucoup');
  });

  it('reads a Persian handle with a zero width non-joiner whole', () => {
    expect(mentionsOf('@علی\u200Cرضا سلام')).toEqual(['@علی\u200Cرضا']);
  });

  it('reads no handle of one character', () => {
    expect(mentionsOf('@5 et @a ok')).toEqual([]);
  });

  it('still leaves an email address and a link alone', () => {
    expect(mentionsOf('mail me at josé@exemple.com')).toEqual([]);
    expect(parseChatContent('see https://youtube.com/@José-Luis x').tokens.find((t) => t.kind === 'mention')).toBeUndefined();
  });
});

// The same rule after the full-width at sign of the Korean keyboard.
describe('the handle rule after the full-width at sign', () => {
  it('stops a Latin handle where Hangul or Han starts', () => {
    expect(mentionsOf('\uFF20user안녕하세요')).toEqual(['@user']);
    expect(parseChatContent('\uFF20user안녕하세요').realText).toBe('안녕하세요');
    expect(mentionsOf('\uFF20Bob你好吗')).toEqual(['@Bob']);
  });
  it('keeps the words after a run of separators', () => {
    expect(mentionsOf('\uFF20Bob...안녕')).toEqual(['@Bob']);
    expect(parseChatContent('\uFF20Bob...안녕').realText).toBe('...안녕');
  });
  it('reads no handle of one character', () => {
    expect(mentionsOf('\uFF205 \uFF20가 ok')).toEqual([]);
  });
});

// Korean glues its particles on a link, and the full-width at sign may stand beside one.
describe('a link in a Korean line', () => {
  it.each([
    ['play.sooplive.com/streamer/123에서 봐요', 'play.sooplive.com/streamer/123', '에서 봐요', []],
    ['\uFF20별빛123 vod.sooplive.com/player/123 이거 봐', 'vod.sooplive.com/player/123', '이거 봐', ['@별빛123']],
  ])('keeps its place in %s', (line, link, words, mentions) => {
    const r = parseChatContent(line);
    expect(r.links).toEqual([link]);
    expect(r.realText).toBe(words);
    expect(r.linked.replace(linkMark(0), link)).toBe(line.replace(/^\uFF20\S+ /, ''));
    expect(r.mentions).toEqual(mentions);
  });
});
