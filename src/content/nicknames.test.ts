import { describe, expect, it } from 'vitest';
import { withoutNicknames } from './nicknames';

describe('withoutNicknames', () => {
  it('takes out a name behind the wide comma of a site, where the link rule reads on', () => {
    expect(withoutNicknames('x.com，@moon#kim?b=1 ok')).toBe('x.com，@user?b=1 ok');
  });
  it('leaves the @ of an address to the report form, which takes the whole link out', () => {
    expect(withoutNicknames('https://example.com/@moon-light/a')).toBe('https://example.com/@moon-light/a');
  });
});
