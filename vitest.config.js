import { mergeConfig } from 'vitest/config';
import shared from './vite.config.ts';

// vite.config.ts is byte for byte the sister extensions'. This adds the one test setting that is SOOP's own.
export default (env) =>
  mergeConfig(shared(env), { test: { setupFiles: ['src/test/sisterSite.ts'] } });
