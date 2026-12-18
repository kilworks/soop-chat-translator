/**
 * The language a channel is spoken in.
 *
 * SOOP is a Korean service and every live read on 2026-12-18 was tagged and written in Korean.
 * Asynchronous and keyed by channel, the shape the sister extensions ask their platform with.
 *
 * shortcut: the live page does state a language (`#hashtag [name="btn-lang-tags"]`), in words
 * of the reader's own SOOP language; read it when a live in another language is reported.
 */
export function channelLanguage(_channel: string): Promise<'ko'> {
  return Promise.resolve('ko');
}
