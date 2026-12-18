import { expect, it } from 'vitest';
import { channelLanguage } from './soopRoom';

it('says Korean for any channel', async () => {
  expect(await channelLanguage('streamer01')).toBe('ko');
});
