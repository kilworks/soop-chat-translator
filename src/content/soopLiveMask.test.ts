import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { arrivalRow, giftRow, messageRow, soopChat, whisperRow } from './soopFixtures';

// The capture tool (test/e2e/soop_live.py) screenshots a real live: this runs its masking on an
// invented chat, offline. NAMES are made up; none may survive.
const mask = (0, eval)(`(${readFileSync(resolve(process.cwd(), 'test/e2e/soop-mask.js'), 'utf8')})`) as () => void;

const NAMES = ['가나다라', '마바사아', '자차카타', '파하거너'] as const;

const shown = (): string => document.body.innerHTML;

describe('soop_live masking', () => {
  beforeEach(() => {
    document.body.innerHTML = soopChat(
      messageRow(`@${NAMES[3]} hello`, NAMES[0]) + giftRow(NAMES[1]) + arrivalRow(NAMES[2]) + whisperRow('hi', NAMES[0]),
    );
  });

  it('starts from a chat that shows every name (control)', () => {
    for (const n of NAMES) expect(shown()).toContain(n);
  });

  it('leaves no name, in the text or in an attribute, and keeps the words of the message', () => {
    mask();
    for (const n of NAMES) expect(shown()).not.toContain(n);
    expect(document.body.textContent).toContain('hello');
  });

  it("hides the month's top givers above the chat", () => {
    document.querySelector('#chatbox')!.insertAdjacentHTML(
      'afterbegin',
      `<div class="chat_rank"><span class="rank_name"><em class="current">${NAMES[3]}a</em></span><span class="rank_name">${NAMES[2]}b</span></div>`,
    );
    mask();
    expect([...document.querySelectorAll('.rank_name')].map((e) => e.textContent)).toEqual(['***', '***']);
  });
});
