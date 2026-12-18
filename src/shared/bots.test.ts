import { expect, it } from 'vitest';
import { COMMON_BOTS, SOOP_BOTS } from './bots';

// A Twitch or Kick bot name on SOOP is a viewer, who would be silenced for nothing.
it('ignores nobody by name: no chat bot was seen on SOOP', () => {
  expect(SOOP_BOTS).toHaveLength(0);
  expect(COMMON_BOTS.size).toBe(0);
});
