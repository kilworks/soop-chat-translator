import { expect, vi } from 'vitest';

/**
 * pipeline.filters.test.ts is shared with the sister extensions and draws the chat panel and the row
 * Kick and Twitch read. For that file alone the platform's selectors point at them, so that nothing
 * made for a test ships in platform/soop.ts. SOOP's own rows go through the same filters in
 * pipeline.soop.test.ts.
 */
if (expect.getState().testPath?.endsWith('pipeline.filters.test.ts')) {
  vi.doMock('~/content/platform', async (original) => ({
    ...(await original<object>()),
    CHAT_PANEL_SELECTOR: '.chat-room__content',
    ROW_SELECTOR: '.chat-line__message',
    USERNAME_SELECTOR: 'button[title]',
    USERNAME_ATTR: 'title',
  }));
}
