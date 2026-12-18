import { describe, expect, it } from 'vitest';
import { channelFromPath, PLATFORM_NAME } from './soop';
import { detectExtensions } from './detect';

describe('channelFromPath', () => {
  it('reads the streamer of a live page, with or without the broadcast number', () => {
    expect(channelFromPath('/streamer01/299368221')).toBe('streamer01');
    expect(channelFromPath('/streamer01/299368221/')).toBe('streamer01');
    expect(channelFromPath('/streamer01')).toBe('streamer01');
  });

  // The broadcast number changes with every live: two lives of one streamer are one channel.
  it('names the same channel for two lives of a streamer', () => {
    expect(channelFromPath('/streamer01/1')).toBe(channelFromPath('/streamer01/2'));
  });

  it('names no channel on the home page or under another path', () => {
    expect(channelFromPath('/')).toBeUndefined();
    expect(channelFromPath('')).toBeUndefined();
    expect(channelFromPath('/streamer01/embed')).toBeUndefined();
    expect(channelFromPath('/streamer01/299368221/extra')).toBeUndefined();
    expect(channelFromPath('/a.html')).toBeUndefined();
  });
});

describe('the SOOP platform', () => {
  it('names itself', () => {
    expect(PLATFORM_NAME).toBe('SOOP');
  });

  // SOOP has no third-party chat extensions: nothing on its page must read as one.
  it('sees no chat extension on a SOOP page, even one carrying look-alike classes', () => {
    document.body.innerHTML = '<div class="seventv-chat-list"><span class="ffz-badge bttv-x"></span></div>';
    expect(detectExtensions()).toEqual({ seventv: false, bttv: false, ffz: false });
  });
});
