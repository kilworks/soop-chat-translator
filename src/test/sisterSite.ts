import { expect, vi } from 'vitest';
import type { KeepWords, ParsedContent } from '~/content/emoteParser';

/**
 * Two test files shared with the sister extensions rely on what only Kick and Twitch do. For those
 * files alone their site is put back, so that nothing made for a test ships in the code.
 */
const testPath = expect.getState().testPath ?? '';

// Draws the chat panel and the row they read. SOOP's own rows go through the same filters in
// pipeline.soop.test.ts.
if (testPath.endsWith('pipeline.filters.test.ts')) {
  vi.doMock('~/content/platform', async (original) => ({
    ...(await original<object>()),
    CHAT_PANEL_SELECTOR: '.chat-room__content',
    ROW_SELECTOR: '.chat-line__message',
    USERNAME_SELECTOR: 'button[title]',
    USERNAME_ATTR: 'title',
  }));
  // Their emotes are pictures named by their `alt`, SOOP's by the code beside them (selectors.test.ts).
  vi.doMock('~/content/selectors', async (original) => ({
    ...(await original<object>()),
    extractEmoteNames: (row: Element): string[] =>
      Array.from(row.querySelectorAll('[data-a-target="chat-line-message-body"] img[alt]'), (img) => img.getAttribute('alt') ?? ''),
  }));
}

// Has a line with an emote name in capitals, which they take out. SOOP draws its emoticons as
// images: a word of that shape is a word there, and stays (emoteParser.ts).
if (testPath.endsWith('pipeline.links.test.ts')) {
  // Its rows show the author the way theirs do. SOOP's nickname is read in keptWords.row.test.ts.
  vi.doMock('~/content/selectors', async (original) => ({
    ...(await original<object>()),
    extractDisplayName: (row: Element): string | undefined => row.querySelector('[data-a-target="chat-message-username"]')?.textContent?.trim(),
  }));
  vi.doMock('~/content/emoteParser', async (original) => {
    const parser = await original<{ parseChatContent: (content: string, keep?: KeepWords) => ParsedContent }>();
    const withoutEmotes = (text: string): string =>
      text.replace(/\b[A-Z]{2,}(?:LUL|KEK|JAM|HUG|LOVE|WAVE|DAB)\b/g, ' ').replace(/\s+/g, ' ').trim();
    return {
      ...parser,
      parseChatContent: (content: string, keep?: KeepWords): ParsedContent => {
        const read = parser.parseChatContent(content, keep);
        return { ...read, realText: withoutEmotes(read.realText), linked: withoutEmotes(read.linked) };
      },
    };
  });
}
