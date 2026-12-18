import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { messageRow, roomMessage, soopChat } from './soopFixtures';

// The offline gates build their chat from test/e2e/soop-dom.mjs, the unit tests from
// soopFixtures.ts. Same classes, same nesting, or a gate proves something the tests never saw.
type Dom = {
  messageRow: (t: string, u?: string) => string;
  roomMessage: (t: string) => string;
  soopChat: (rows: string, opts?: { composer?: boolean }) => string;
};
const dom = (await import(/* @vite-ignore */ pathToFileURL(resolve(process.cwd(), 'test/e2e/soop-dom.mjs')).href)) as Dom;

const same = (s: string): string => s.replace(/(chat-|user_id=")kt\d+/g, '$1N');

describe('the two fake SOOP chats', () => {
  it('draw a viewer message the same way', () => {
    expect(same(dom.messageRow('hello', 'someone'))).toBe(same(messageRow('hello', 'someone')));
  });
  it('draw a room message the same way', () => {
    expect(same(dom.roomMessage('rules'))).toBe(same(roomMessage('rules')));
  });
  it('draw the column the same way, signed out and signed in', () => {
    for (const composer of [false, true]) expect(dom.soopChat('', { composer }).replace(' data-kt-rows', '')).toBe(soopChat('', { composer }));
  });
});
