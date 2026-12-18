/**
 * The platform layer: every coupling to the site the extension runs on goes through here.
 * Selectors, the channel a path names, the chat extensions on the page and the brand.
 * The room language lives in `../soopRoom.ts`, the bot list in `~/shared/bots.ts`, the
 * message box write in `~/background/soopWrite.ts`.
 */
export * from './soop';
export * from './detect';
